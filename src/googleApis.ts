import { Client, Photo } from './types';

// Google Drive API Helpers
export async function createDriveFolder(token: string, folderName: string, parentId?: string): Promise<string> {
  try {
    const body: any = {
      name: folderName,
      mimeType: 'application/vnd.google-apps.folder',
    };
    if (parentId) {
      body.parents = [parentId];
    }
    const response = await fetch(`/api/google-proxy?url=${encodeURIComponent('https://www.googleapis.com/drive/v3/files')}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errText = await response.text();
      let detail = errText;
      try {
        const errJson = JSON.parse(errText);
        detail = errJson.error?.message || JSON.stringify(errJson);
      } catch {}
      throw new Error(`Drive folder creation failed: [Status ${response.status}] ${detail || response.statusText}`);
    }

    const data = await response.json();
    return data.id;
  } catch (error) {
    console.error('Error creating Drive folder:', error);
    throw error;
  }
}

export async function moveFileToFolder(
  token: string,
  fileId: string,
  addParents: string,
  removeParents: string
): Promise<void> {
  try {
    const url = `https://www.googleapis.com/drive/v3/files/${fileId}?addParents=${addParents}&removeParents=${removeParents}`;
    const response = await fetch(`/api/google-proxy?url=${encodeURIComponent(url)}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({}),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error(`Failed to move file ${fileId} from ${removeParents} to ${addParents}:`, errText);
      throw new Error(errText);
    }
  } catch (error) {
    console.error(`Error in moveFileToFolder for file ${fileId}:`, error);
    throw error;
  }
}

export async function uploadFileToDrive(
  token: string,
  parentFolderId: string,
  filename: string,
  blob: Blob
): Promise<string> {
  try {
    // We use multipart upload or simple upload
    const metadata = {
      name: filename,
      parents: [parentFolderId],
    };

    const formData = new FormData();
    formData.append(
      'metadata',
      new Blob([JSON.stringify(metadata)], { type: 'application/json' })
    );
    formData.append('file', blob);

    const response = await fetch(
      `/api/google-proxy?url=${encodeURIComponent('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart')}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      let detail = errText;
      try {
        const errJson = JSON.parse(errText);
        detail = errJson.error?.message || JSON.stringify(errJson);
      } catch {}
      throw new Error(`Drive file upload failed: [Status ${response.status}] ${detail || response.statusText}`);
    }

    const data = await response.json();
    return data.id;
  } catch (error) {
    console.error('Error uploading file to Drive:', error);
    throw error;
  }
}

export async function fetchPhotosFromDrive(token: string, folderId: string): Promise<Photo[]> {
  try {
    // 1. Fetch subfolders
    const folderQuery = `'${folderId}' in parents and trashed = false and mimeType = 'application/vnd.google-apps.folder'`;
    const folderUrl = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(folderQuery)}&fields=${encodeURIComponent('files(id, name)')}`;
    
    let subfolders: { id: string; name: string }[] = [];
    try {
      const folderRes = await fetch(`/api/google-proxy?url=${encodeURIComponent(folderUrl)}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (folderRes.ok) {
        const folderData = await folderRes.json();
        subfolders = folderData.files || [];
      }
    } catch (folderErr) {
      console.error('Error listing subfolders (continuing with root only):', folderErr);
    }

    const allPhotos: Photo[] = [];

    // Helper to format file sizes
    const formatSize = (size?: string): string => {
      if (!size) return 'Unknown';
      const sizeInKb = Math.round(parseInt(size) / 1024);
      return sizeInKb > 1024 
        ? `${(sizeInKb / 1024).toFixed(1)}mb` 
        : `${sizeInKb}kb`;
    };

    // Helper to determine category from filename (fallback)
    const determineCategory = (filename: string, defaultCat: string = 'Wedding'): string => {
      const upperName = filename.toUpperCase();
      if (upperName.includes('ENGAGEMENT') || upperName.includes('ENG')) {
        return 'Engagement';
      } else if (upperName.includes('RECEPTION') || upperName.includes('REC')) {
        return 'Reception';
      } else if (upperName.includes('SEER') || upperName.includes('SER')) {
        return 'Seer';
      }
      return defaultCat;
    };

    // Helper to fetch files from a specific folder ID
    const fetchFilesFromFolder = async (fId: string, categoryName: string | null): Promise<Photo[]> => {
      const query = `'${fId}' in parents and trashed = false and mimeType contains 'image/'`;
      const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=${encodeURIComponent('files(id, name, mimeType, size)')}`;
      
      const response = await fetch(`/api/google-proxy?url=${encodeURIComponent(url)}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        return [];
      }

      const data = await response.json();
      const files = data.files || [];

      return files.map((file: any) => ({
        id: file.id,
        name: file.name,
        url: `/api/drive-image?fileId=${file.id}&token=${token}`,
        size: formatSize(file.size),
        category: categoryName || determineCategory(file.name),
        status: 'pending',
        driveFileId: file.id,
      }));
    };

    // 2. Fetch images directly under the root folder
    const rootPhotos = await fetchFilesFromFolder(folderId, null);
    allPhotos.push(...rootPhotos);

    // 3. Fetch images from each subfolder (excluding "final submit")
    for (const sub of subfolders) {
      if (sub.name.toLowerCase() === 'final submit') {
        continue;
      }
      const subPhotos = await fetchFilesFromFolder(sub.id, sub.name);
      allPhotos.push(...subPhotos);
    }

    return allPhotos;
  } catch (error) {
    console.error('Error fetching photos from Drive with subfolders:', error);
    throw error;
  }
}

// Google Sheets API Helpers
export async function createGoogleSheet(token: string, sheetTitle: string): Promise<string> {
  try {
    const response = await fetch(`/api/google-proxy?url=${encodeURIComponent('https://sheets.googleapis.com/v4/spreadsheets')}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        properties: {
          title: sheetTitle,
        },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      let detail = errText;
      try {
        const errJson = JSON.parse(errText);
        detail = errJson.error?.message || JSON.stringify(errJson);
      } catch {}
      throw new Error(`Google Sheet creation failed: [Status ${response.status}] ${detail || response.statusText}`);
    }

    const data = await response.json();
    return data.spreadsheetId;
  } catch (error) {
    console.error('Error creating Google Sheet:', error);
    throw error;
  }
}

export async function syncClientSelectionToSheet(
  token: string,
  spreadsheetId: string,
  clientName: string,
  photos: Photo[]
): Promise<void> {
  try {
    // 1. First write header row
    const headers = [['Photo Name', 'Category', 'Status', 'Notes / Comments', 'Sync Time']];
    const rows = photos.map((p) => [
      p.name,
      p.category,
      p.status.toUpperCase(),
      p.comment || '',
      new Date().toLocaleString(),
    ]);

    const values = [...headers, ...rows];

    // Clear existing sheet contents first or write starting from range Sheet1!A1
    const range = 'Sheet1!A1:E' + (values.length + 1);
    const response = await fetch(
      `/api/google-proxy?url=${encodeURIComponent(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}?valueInputOption=USER_ENTERED`)}`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          range: range,
          majorDimension: 'ROWS',
          values: values,
        }),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      let detail = errText;
      try {
        const errJson = JSON.parse(errText);
        detail = errJson.error?.message || JSON.stringify(errJson);
      } catch {}
      throw new Error(`Failed to write values to sheet: [Status ${response.status}] ${detail || response.statusText}`);
    }
  } catch (error) {
    console.error('Error syncing selection to sheet:', error);
    throw error;
  }
}

// Google Calendar API Helpers
export async function createCalendarEvent(
  token: string,
  summary: string,
  description: string,
  dateTimeStr: string
): Promise<string> {
  try {
    const startDateTime = new Date(dateTimeStr);
    const endDateTime = new Date(startDateTime.getTime() + 2 * 60 * 60 * 1000); // 2 hours duration

    const response = await fetch(
      `/api/google-proxy?url=${encodeURIComponent('https://www.googleapis.com/calendar/v3/calendars/primary/events')}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          summary: summary,
          description: description,
          start: {
            dateTime: startDateTime.toISOString(),
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          },
          end: {
            dateTime: endDateTime.toISOString(),
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          },
        }),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      let detail = errText;
      try {
        const errJson = JSON.parse(errText);
        detail = errJson.error?.message || JSON.stringify(errJson);
      } catch {}
      throw new Error(`Calendar event creation failed: [Status ${response.status}] ${detail || response.statusText}`);
    }

    const data = await response.json();
    return data.id;
  } catch (error) {
    console.error('Error creating Calendar event:', error);
    throw error;
  }
}

// Gmail API Helpers
export async function sendGmailMessage(
  token: string,
  toEmail: string,
  subject: string,
  bodyHtml: string
): Promise<void> {
  try {
    const emailContent = [
      `To: ${toEmail}`,
      'Content-Type: text/html; charset=utf-8',
      'MIME-Version: 1.0',
      `Subject: ${subject}`,
      '',
      bodyHtml,
    ].join('\r\n');

    // Base64URL encode the raw MIME email
    const encodedEmail = btoa(unescape(encodeURIComponent(emailContent)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');

    const response = await fetch(`/api/google-proxy?url=${encodeURIComponent('https://www.googleapis.com/gmail/v1/users/me/messages/send')}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        raw: encodedEmail,
      }),
    });

    if (!response.ok) {
      const errorMsg = await response.text();
      throw new Error(`Gmail sending failed: ${response.statusText} - ${errorMsg}`);
    }
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
}
