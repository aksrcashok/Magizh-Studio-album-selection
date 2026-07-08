import { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import Header from './components/Header';
import LandingView from './components/LandingView';
import SwipeView from './components/SwipeView';
import ReviewView from './components/ReviewView';
import DashboardView from './components/DashboardView';
import { INITIAL_CLIENTS, ALL_PHOTOS } from './data/photos';
import { Client, Photo } from './types';
import { initAuth, googleSignIn, logout as firebaseLogout } from './firebase';
import { 
  createDriveFolder, 
  createGoogleSheet, 
  syncClientSelectionToSheet, 
  createCalendarEvent, 
  sendGmailMessage,
  fetchPhotosFromDrive,
  moveFileToFolder,
  uploadFileToDrive
} from './googleApis';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [googleToken, setGoogleToken] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<string>('landing');
  
  // Clients state with persistence
  const [clients, setClients] = useState<Client[]>(() => {
    const cached = localStorage.getItem('magizh_clients');
    return cached ? JSON.parse(cached) : INITIAL_CLIENTS;
  });

  const [activeClient, setActiveClient] = useState<Client | null>(() => {
    const cached = localStorage.getItem('magizh_active_client');
    return cached ? JSON.parse(cached) : null;
  });

  const [showSubmissionSuccess, setShowSubmissionSuccess] = useState(false);

  // Sync clients with LocalStorage
  useEffect(() => {
    localStorage.setItem('magizh_clients', JSON.stringify(clients));
  }, [clients]);

  // Sync active client with LocalStorage
  useEffect(() => {
    if (activeClient) {
      localStorage.setItem('magizh_active_client', JSON.stringify(activeClient));
    } else {
      localStorage.removeItem('magizh_active_client');
    }
  }, [activeClient]);

  // Sync Google auth tokens
  useEffect(() => {
    const unsubscribe = initAuth(
      (authUser, token) => {
        setUser(authUser);
        setGoogleToken(token);
      },
      () => {
        setUser(null);
        setGoogleToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setGoogleToken(result.accessToken);
      }
    } catch (err) {
      console.error('Login error:', err);
    }
  };

  const handleLogout = async () => {
    try {
      await firebaseLogout();
      setUser(null);
      setGoogleToken(null);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const handleEnterCode = (code: string) => {
    const found = clients.find((c) => c.albumCode.toUpperCase() === code.toUpperCase());
    if (found) {
      setActiveClient(found);
      setCurrentView('swipe');
    }
  };

  const handleUpdatePhotoStatus = (
    photoId: string,
    status: 'selected' | 'rejected' | 'pending',
    comment?: string
  ) => {
    if (!activeClient) return;

    // Update active client photos
    const updatedPhotos = activeClient.photos.map((p) => {
      if (p.id === photoId) {
        return {
          ...p,
          status,
          comment: comment !== undefined ? comment : p.comment,
        };
      }
      return p;
    });

    const updatedClient = {
      ...activeClient,
      photos: updatedPhotos,
    };

    setActiveClient(updatedClient);

    // Sync back to main clients array
    setClients((prev) =>
      prev.map((c) => (c.id === activeClient.id ? updatedClient : c))
    );
  };

  const handleSubmitSelection = async () => {
    if (!activeClient) return;

    // Mark active client status as Submitted
    const updatedClient: Client = {
      ...activeClient,
      status: 'Submitted',
    };

    setActiveClient(updatedClient);
    setClients((prev) =>
      prev.map((c) => (c.id === activeClient.id ? updatedClient : c))
    );

    // Show beautiful custom submission success notification
    setShowSubmissionSuccess(true);

    // Trigger standard automated synchronization to Sheet, Drive, and Gmail if Google is authorized
    if (googleToken) {
      let mainFolderId = activeClient.driveFolderId;
      let finalSubmitFolderId = '';
      let spreadsheetId = activeClient.spreadsheetId;
      let driveSyncSuccess = false;
      let sheetSyncSuccess = false;
      let emailSendSuccess = false;
      const uploadedFileIds: Record<string, string> = {};

      // 1. Ensure primary Drive folder exists and get/create parent folder
      try {
        if (!mainFolderId) {
          const folderName = `Magizh Studio — ${activeClient.name} (${activeClient.type})`;
          mainFolderId = await createDriveFolder(googleToken, folderName);
          updatedClient.driveFolderId = mainFolderId;
        }
      } catch (err: any) {
        console.error('Failed to ensure main Google Drive folder:', err);
        alert(`Could not create main Google Drive folder: ${err.message || err}`);
      }

      // 2. Create "final submit" subfolder under the primary folder
      if (mainFolderId) {
        try {
          finalSubmitFolderId = await createDriveFolder(googleToken, 'final submit', mainFolderId);
        } catch (err: any) {
          console.error('Failed to create "final submit" subfolder inside main folder:', err);
          // Fallback: try creating "final submit" under root if parent folder write fails
          try {
            finalSubmitFolderId = await createDriveFolder(googleToken, `final submit - ${activeClient.name}`);
            console.log('Created fallback "final submit" folder under root.');
          } catch (rootErr: any) {
            console.error('Failed to create fallback subfolder:', rootErr);
            alert(`Could not create "final submit" subfolder: ${err.message || err}`);
          }
        }
      }

      // 3. Relocate or upload selected photos to the "final submit" subfolder
      const selectedPhotos = activeClient.photos.filter((p) => p.status === 'selected');
      if (finalSubmitFolderId) {
        let movedCount = 0;
        let failedCount = 0;
        for (const photo of selectedPhotos) {
          try {
            if (photo.driveFileId && mainFolderId) {
              await moveFileToFolder(googleToken, photo.driveFileId, finalSubmitFolderId, mainFolderId);
              movedCount++;
            } else if (photo.url) {
              // Safe fetch of mock or external image and upload directly to drive subfolder
              const res = await fetch(photo.url);
              if (res.ok) {
                const blob = await res.blob();
                const newFileId = await uploadFileToDrive(googleToken, finalSubmitFolderId, photo.name, blob);
                uploadedFileIds[photo.id] = newFileId;
                movedCount++;
              } else {
                failedCount++;
              }
            } else {
              failedCount++;
            }
          } catch (moveErr) {
            console.error(`Failed to relocate/upload photo ${photo.name}:`, moveErr);
            failedCount++;
          }
        }
        driveSyncSuccess = true;
        console.log(`Successfully relocated/uploaded ${movedCount} photos to "final submit" folder. Failed: ${failedCount}`);
      }

      // Merge uploaded file IDs back to updatedClient
      if (Object.keys(uploadedFileIds).length > 0) {
        updatedClient.photos = updatedClient.photos.map((p) => {
          if (uploadedFileIds[p.id]) {
            return {
              ...p,
              driveFileId: uploadedFileIds[p.id],
            };
          }
          return p;
        });
      }

      // 4. Ensure spreadsheet exists
      try {
        if (!spreadsheetId) {
          spreadsheetId = await createGoogleSheet(googleToken, `Magizh Studio - ${activeClient.name} Selection`);
          updatedClient.spreadsheetId = spreadsheetId;
        }
      } catch (err: any) {
        console.error('Failed to create/get Google Sheet:', err);
        alert(`Could not create Google Sheet: ${err.message || err}`);
      }

      // 5. Synchronize all selection states to Sheet rows
      if (spreadsheetId) {
        try {
          await syncClientSelectionToSheet(googleToken, spreadsheetId, activeClient.name, updatedClient.photos);
          sheetSyncSuccess = true;
        } catch (err: any) {
          console.error('Failed to sync to Google Sheet:', err);
          alert(`Could not sync selections to Google Sheet: ${err.message || err}`);
        }
      }

      // 6. Send automated confirmation email using users Gmail proxy
      try {
        const selectedCount = selectedPhotos.length;
        const bodyText = `
          <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #f0ea99; border-radius: 12px; background-color: #fafcf4;">
            <h2 style="color: #735c00;">✨ Magizh Studio Selection Complete!</h2>
            <p>Hi ${activeClient.name},</p>
            <p>Thank you for submitting your wedding photography album selection with us! We have registered your favorite photos:</p>
            <ul>
              <li><strong>Client Name:</strong> ${activeClient.name}</li>
              <li><strong>Photos Reviewed:</strong> ${activeClient.photos.length}</li>
              <li><strong>Favorites Kept:</strong> ${selectedCount} photos</li>
              <li><strong>Drive Subfolder:</strong> "final submit" created in your shared folder containing selected pictures.</li>
            </ul>
            <p>We are now proceeding with high-end layout and print design optimization.</p>
            <hr style="border: 0; border-top: 1px solid #ddd;" />
            <p style="font-size: 11px; color: #888;">This is an automated confirmation sent directly via Magizh Studio integrated Workspace client portal.</p>
          </div>
        `;
        await sendGmailMessage(
          googleToken,
          activeClient.clientEmail || 'client@example.com',
          `Selection Received — ${activeClient.name} Portfolio`,
          bodyText
        );
        emailSendSuccess = true;
      } catch (err: any) {
        console.error('Failed to send confirmation email via Gmail:', err);
        alert(`Could not send confirmation email: ${err.message || err}`);
      }

      // Sync main client record changes
      setClients((prev) =>
        prev.map((c) => (c.id === activeClient.id ? updatedClient : c))
      );
      setActiveClient(updatedClient);

      // Show summary sync notification results
      alert(
        `Selection Submitted & Synced Successfully!\n\n` +
        `• Google Drive Subfolder "final submit": ${driveSyncSuccess ? '✅ Created & Synced' : '❌ Failed'}\n` +
        `• Google Sheet Selection Log: ${sheetSyncSuccess ? '✅ Synced' : '❌ Failed'}\n` +
        `• Client Confirmation Email: ${emailSendSuccess ? '✅ Sent' : '❌ Failed'}`
      );
    }
  };

  // Sidebar Triggers (Admin Actions)
  const handleSyncDrive = async (client: Client) => {
    if (!googleToken) return;
    try {
      let folderId = client.driveFolderId;
      let createdNew = false;

      if (!folderId) {
        const folderName = `Magizh Studio — ${client.name} (${client.type})`;
        folderId = await createDriveFolder(googleToken, folderName);
        createdNew = true;
      }

      // Fetch photos from Google Drive folder
      const drivePhotos = await fetchPhotosFromDrive(googleToken, folderId);

      let finalPhotos = client.photos;
      if (drivePhotos.length > 0) {
        // If client currently only has default mock files (which don't have driveFileId), replace completely!
        const hasOnlyDefaults = client.photos.every((p) => !p.driveFileId);
        if (hasOnlyDefaults) {
          finalPhotos = drivePhotos;
        } else {
          // Merge drivePhotos with existing client's photo selection states
          finalPhotos = drivePhotos.map((dp) => {
            const existing = client.photos.find((p) => p.driveFileId === dp.id);
            if (existing) {
              return {
                ...dp,
                status: existing.status,
                comment: existing.comment,
              };
            }
            return dp;
          });
        }
      }

      const updatedClient: Client = {
        ...client,
        driveFolderId: folderId,
        photos: finalPhotos,
      };

      setClients((prev) => prev.map((c) => (c.id === client.id ? updatedClient : c)));
      if (activeClient?.id === client.id) {
        setActiveClient(updatedClient);
      }

      if (createdNew) {
        alert(`Google Drive folder created and synced successfully!\nFolder ID: ${folderId}\n\nSince this is a new folder, please upload JPEG/PNG image files into this folder in Google Drive, then click the Google Drive Sync button again in the dashboard to fetch and view them in the selection menus!`);
      } else {
        if (drivePhotos.length === 0) {
          alert(`Google Drive folder connected, but no images were found inside.\n\nPlease upload JPEG or PNG images into the folder, then click Sync again!`);
        } else {
          alert(`Successfully synced and imported ${drivePhotos.length} photos from your Google Drive folder!`);
        }
      }
    } catch (err: any) {
      console.error(err);
      alert(`Google Drive Sync failed: ${err.message || err}`);
      throw err;
    }
  };

  const handleSyncSheet = async (client: Client) => {
    if (!googleToken) return;
    try {
      const sheetTitle = `Selection Overview — ${client.name}`;
      const spreadsheetId = await createGoogleSheet(googleToken, sheetTitle);
      
      await syncClientSelectionToSheet(googleToken, spreadsheetId, client.name, client.photos);

      const updatedClient: Client = {
        ...client,
        spreadsheetId,
      };

      setClients((prev) => prev.map((c) => (c.id === client.id ? updatedClient : c)));
      if (activeClient?.id === client.id) {
        setActiveClient(updatedClient);
      }
      alert(`Google Spreadsheet created and synced successfully!`);
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const handleScheduleCalendar = async (client: Client, dateTime: string) => {
    if (!googleToken) return;
    try {
      const summary = `Photoshoot Shoot Session — ${client.name} (${client.type})`;
      const desc = `Scheduled professional photoshoot session in ${client.location}. Sync code: ${client.albumCode}`;
      const eventId = await createCalendarEvent(googleToken, summary, desc, dateTime);

      const updatedClient: Client = {
        ...client,
        calendarEventId: eventId,
      };

      setClients((prev) => prev.map((c) => (c.id === client.id ? updatedClient : c)));
      if (activeClient?.id === client.id) {
        setActiveClient(updatedClient);
      }
      alert(`Google Calendar event booked and synchronized successfully!`);
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const handleSendEmail = async (client: Client, subject: string, message: string) => {
    if (!googleToken) return;
    try {
      const bodyHtml = `
        <div style="font-family: sans-serif; line-height: 1.6; max-width: 550px; padding: 20px; border: 1px solid #ebd0a0; border-radius: 8px;">
          <h2 style="color: #735c00;">Magizh Studio Wedding Updates</h2>
          <p style="white-space: pre-wrap;">${message}</p>
          <hr style="border:0; border-top:1px solid #ddd; margin: 20px 0;" />
          <p style="font-size:10px; color:#888;">Sent directly via Magizh Studio integrated dashboard.</p>
        </div>
      `;
      await sendGmailMessage(googleToken, client.clientEmail || 'client@example.com', subject, bodyHtml);
      alert(`Gmail notification successfully dispatched to ${client.clientEmail}!`);
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const handleAddClient = (newClientData: Omit<Client, 'id' | 'photos'>) => {
    const newClient: Client = {
      ...newClientData,
      id: `c_${Date.now()}`,
      photos: ALL_PHOTOS.map((p) => ({
        ...p,
        id: `p_${p.id}_${Date.now()}`,
        status: 'pending',
      })),
    };

    setClients((prev) => [newClient, ...prev]);
  };

  const handleDeleteClient = (clientId: string) => {
    setClients((prev) => prev.filter((c) => c.id !== clientId));
    if (activeClient?.id === clientId) {
      setActiveClient(null);
      setCurrentView('landing');
    }
  };

  const handleEditClient = (clientId: string, updatedFields: Partial<Client>) => {
    setClients((prev) =>
      prev.map((c) => (c.id === clientId ? { ...c, ...updatedFields } : c))
    );
    if (activeClient?.id === clientId) {
      setActiveClient((prev) => (prev ? { ...prev, ...updatedFields } : null));
    }
  };

  return (
    <div className="min-h-screen bg-[#faf9f6] flex flex-col font-sans">
      <Header
        user={user}
        onLogin={handleLogin}
        onLogout={handleLogout}
        currentView={currentView}
        onViewChange={(view) => {
          setCurrentView(view);
          setShowSubmissionSuccess(false);
        }}
        isClientActive={activeClient !== null}
      />

      <div className="flex-1">
        {currentView === 'landing' && (
          <LandingView
            onEnterCode={handleEnterCode}
            availableCodes={clients.map((c) => c.albumCode)}
          />
        )}

        {currentView === 'swipe' && activeClient && (
          <SwipeView
            client={activeClient}
            onUpdatePhotoStatus={handleUpdatePhotoStatus}
            onSubmitSelection={handleSubmitSelection}
            onGoToReview={() => setCurrentView('review')}
          />
        )}

        {currentView === 'review' && activeClient && (
          <ReviewView
            client={activeClient}
            onUpdatePhotoStatus={handleUpdatePhotoStatus}
            onSubmitSelection={handleSubmitSelection}
            onBackToSwipe={() => setCurrentView('swipe')}
          />
        )}

        {currentView === 'dashboard' && (
          <DashboardView
            clients={clients}
            onAddClient={handleAddClient}
            onDeleteClient={handleDeleteClient}
            onEditClient={handleEditClient}
            googleToken={googleToken}
            onSignIn={handleLogin}
            onSelectClient={(client) => {
              setActiveClient(client);
              setCurrentView('swipe');
            }}
            onSyncDrive={handleSyncDrive}
            onSyncSheet={handleSyncSheet}
            onScheduleCalendar={handleScheduleCalendar}
            onSendEmail={handleSendEmail}
          />
        )}
      </div>

      {/* POPUP: Selection Submission Success Overlay */}
      {showSubmissionSuccess && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white max-w-md w-full rounded-2xl p-8 text-center space-y-6 shadow-2xl border border-amber-100 animate-scale-up">
            <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto text-amber-600">
              ✨
            </div>
            <h3 className="font-serif text-2xl font-bold text-gray-900">Selection Submitted Successfully!</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              We have locked in your album selections for <strong>"{activeClient?.name}"</strong>. 
              {googleToken ? (
                <span> It has been automatically backed up to your Google Sheet and an email confirmation sent via Gmail!</span>
              ) : (
                <span> We will now begin designing your high-end print mockup and layouts.</span>
              )}
            </p>
            <button
              onClick={() => {
                setShowSubmissionSuccess(false);
                setCurrentView('landing');
                setActiveClient(null);
              }}
              className="w-full bg-amber-600 text-white font-semibold py-3 rounded-full text-xs font-sans tracking-widest uppercase hover:bg-amber-700 shadow-md active:scale-95"
            >
              Back to Home
            </button>
          </div>
        </div>
      )}

      {/* Aesthetic Footer */}
      <footer className="w-full py-8 text-center text-xs text-gray-400 bg-white border-t border-gray-100">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <p>© 2026 Magizh Studio. All Rights Reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-amber-700 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-amber-700 transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
