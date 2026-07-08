import React, { useState } from 'react';
import { 
  Users, Plus, HardDrive, FileSpreadsheet, Calendar, Mail, 
  Trash2, Eye, Loader2, CheckCircle2, ExternalLink, X, AlertCircle, Pencil
} from 'lucide-react';
import { Client, Photo } from '../types';

interface DashboardViewProps {
  clients: Client[];
  onAddClient: (newClient: Omit<Client, 'id' | 'photos'>) => void;
  onDeleteClient: (clientId: string) => void;
  onEditClient: (clientId: string, updatedFields: Partial<Client>) => void;
  googleToken: string | null;
  onSignIn: () => void;
  onSelectClient: (client: Client) => void;
  onSyncDrive: (client: Client) => Promise<void>;
  onSyncSheet: (client: Client) => Promise<void>;
  onScheduleCalendar: (client: Client, dateTime: string) => Promise<void>;
  onSendEmail: (client: Client, subject: string, message: string) => Promise<void>;
}

export default function DashboardView({
  clients,
  onAddClient,
  onDeleteClient,
  onEditClient,
  googleToken,
  onSignIn,
  onSelectClient,
  onSyncDrive,
  onSyncSheet,
  onScheduleCalendar,
  onSendEmail,
}: DashboardViewProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showCalendarModal, setShowCalendarModal] = useState<Client | null>(null);
  const [showEmailModal, setShowEmailModal] = useState<Client | null>(null);
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  // Form State - Add Client
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newType, setNewType] = useState<'Wedding' | 'Engagement' | 'Pre-Wedding'>('Wedding');
  const [newLocation, setNewLocation] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newCode, setNewCode] = useState('');

  // Form State - Edit Client
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editType, setEditType] = useState<'Wedding' | 'Engagement' | 'Pre-Wedding'>('Wedding');
  const [editLocation, setEditLocation] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editCode, setEditCode] = useState('');
  const [editStatus, setEditStatus] = useState<'Selection Pending' | 'Submitted' | 'Delayed'>('Selection Pending');

  // Form State - Calendar Event
  const [eventDate, setEventDate] = useState('');

  // Form State - Send Email
  const [emailSubject, setEmailSubject] = useState('');
  const [emailMessage, setEmailMessage] = useState('');

  // Local Action Loading Flags
  const [loadingDriveId, setLoadingDriveId] = useState<string | null>(null);
  const [loadingSheetId, setLoadingSheetId] = useState<string | null>(null);
  const [loadingCalendarId, setLoadingCalendarId] = useState<string | null>(null);
  const [loadingEmailId, setLoadingEmailId] = useState<string | null>(null);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newCode) return;
    onAddClient({
      name: newName,
      clientEmail: newEmail || 'client@example.com',
      type: newType,
      location: newLocation || 'Studio Session',
      date: newDate || new Date().toLocaleDateString(),
      albumCode: newCode.toUpperCase().trim(),
      status: 'Selection Pending',
    });
    // Reset Form
    setNewName('');
    setNewEmail('');
    setNewType('Wedding');
    setNewLocation('');
    setNewDate('');
    setNewCode('');
    setShowAddModal(false);
  };

  const openEditModal = (client: Client) => {
    setEditingClient(client);
    setEditName(client.name);
    setEditEmail(client.clientEmail || '');
    setEditType(client.type);
    setEditLocation(client.location);
    setEditDate(client.date);
    setEditCode(client.albumCode);
    setEditStatus(client.status);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingClient || !editName || !editCode) return;
    onEditClient(editingClient.id, {
      name: editName,
      clientEmail: editEmail,
      type: editType,
      location: editLocation,
      date: editDate,
      albumCode: editCode.toUpperCase().trim(),
      status: editStatus,
    });
    setEditingClient(null);
  };

  const triggerSyncDrive = async (client: Client) => {
    if (!googleToken) {
      onSignIn();
      return;
    }
    setLoadingDriveId(client.id);
    try {
      await onSyncDrive(client);
    } catch (err) {
      alert('Error connecting with Drive. Make sure scopes are authorized.');
    } finally {
      setLoadingDriveId(null);
    }
  };

  const triggerSyncSheet = async (client: Client) => {
    if (!googleToken) {
      onSignIn();
      return;
    }
    setLoadingSheetId(client.id);
    try {
      await onSyncSheet(client);
    } catch (err) {
      alert('Error creating / writing to Google Sheet.');
    } finally {
      setLoadingSheetId(null);
    }
  };

  const triggerScheduleCalendar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showCalendarModal || !eventDate || !googleToken) return;
    const client = showCalendarModal;
    setLoadingCalendarId(client.id);
    try {
      await onScheduleCalendar(client, eventDate);
      setShowCalendarModal(null);
      setEventDate('');
    } catch (err) {
      alert('Error scheduling calendar photoshoot event.');
    } finally {
      setLoadingCalendarId(null);
    }
  };

  const triggerSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showEmailModal || !emailSubject || !emailMessage || !googleToken) return;
    const client = showEmailModal;
    setLoadingEmailId(client.id);
    try {
      await onSendEmail(client, emailSubject, emailMessage);
      setShowEmailModal(null);
      setEmailSubject('');
      setEmailMessage('');
    } catch (err) {
      alert('Error sending Gmail notification message.');
    } finally {
      setLoadingEmailId(null);
    }
  };

  // Open Gmail pre-populated composer helper
  const openEmailComposer = (client: Client) => {
    const selected = client.photos.filter((p) => p.status === 'selected').length;
    setEmailSubject(`Magizh Studio — Reviewing Selection for "${client.name}"`);
    setEmailMessage(
      `Hi ${client.name},\n\nWe have received your photoshoot selection! Out of ${client.photos.length} photos, you have approved ${selected} favorites for your custom high-end album design.\n\nOur design studio is now preparing the album layouts.\n\nWarmly,\nMagizh Studio Team`
    );
    setShowEmailModal(client);
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] pt-16 bg-gray-50">
      
      {/* Navigation Drawer (Sidebar) */}
      <aside className="hidden md:flex h-full w-72 bg-white flex-col py-8 gap-6 sticky top-16 border-r border-gray-100 shadow-sm">
        <div className="px-8 pb-2">
          <h2 className="font-serif text-lg font-bold text-amber-800">Studio Dashboard</h2>
        </div>
        <nav className="flex flex-col gap-1">
          <a className="flex items-center gap-4 px-8 py-3.5 text-amber-800 font-semibold border-l-4 border-amber-600 bg-amber-50" href="#">
            <Users className="w-5 h-5 text-amber-600" />
            <span className="text-sm font-sans">Client Management</span>
          </a>
        </nav>

        {/* Google Connection Card */}
        <div className="mt-auto px-6 mb-8">
          <div className="bg-[#faf9f6] border border-amber-200/50 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <img 
                alt="GDrive" 
                className="w-5 h-5 object-contain" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuClb9aGPIUZfHe3tTMQZt25asebOXsomUTVjwDq-RvbzMib4SZdSoxTmgMRxP8EWehXiXurcYip40myzMR7Z111aTL6QqmEPsI7vJTuoY7LvSwESLGsZXEzI49BhuSS8z7AwlUHxG9Ej0wbJ3Spii1xXTg0EVhESbPtJVmdHPdIQfWmefnxs81d6BVgHywengcFMFNq2GCURdmMrqCegl5dUTbkgO9I9Sm7JPlEDe3LXvphBdApL0j6A" 
              />
              <span className="text-xs font-bold text-gray-700 font-sans">Storage Sync Status</span>
            </div>
            
            <div className="bg-white rounded-lg p-3 border border-gray-100 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Workspace Sync</p>
                <p className="text-xs text-amber-800 font-semibold flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  {googleToken ? 'Connected' : 'Offline'}
                </p>
              </div>
            </div>

            {!googleToken ? (
              <button 
                onClick={onSignIn}
                className="w-full py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold uppercase tracking-widest transition-colors shadow-sm"
              >
                Connect Workspace
              </button>
            ) : (
              <div className="text-[10px] text-gray-400 text-center">
                All Google Workspace integrations active
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Panel */}
      <main className="flex-1 px-4 md:px-12 py-12 max-w-6xl mx-auto w-full">
        
        {/* Title Block */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-10">
          <div className="space-y-1">
            <p className="text-amber-700 font-sans text-xs font-bold tracking-widest uppercase">Admin Overview</p>
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-gray-900">Client Management</h2>
          </div>
          <button 
            onClick={() => setShowAddModal(true)}
            className="bg-amber-600 hover:bg-amber-700 text-white px-6 py-3 rounded-full flex items-center gap-2 text-xs font-bold tracking-wider uppercase transition-all shadow-md active:scale-95 group"
          >
            <Plus className="w-4 h-4 transition-transform group-hover:rotate-90" />
            <span>Add New Client</span>
          </button>
        </div>

        {/* Bento Stats Panel */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
            <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">Total Portfolios</p>
            <p className="text-3xl font-serif font-bold text-gray-800">{clients.length}</p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
            <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">Active Selections</p>
            <p className="text-3xl font-serif font-bold text-amber-700">
              {clients.filter(c => c.status === 'Selection Pending').length}
            </p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">Pending Approval</p>
              <p className="text-3xl font-serif font-bold text-gray-800">
                {clients.filter(c => c.status === 'Submitted').length}
              </p>
            </div>
            <div className="flex -space-x-2">
              <div className="w-8 h-8 rounded-full border-2 border-white bg-amber-100 flex items-center justify-center text-[10px] font-bold text-amber-800">
                A
              </div>
              <div className="w-8 h-8 rounded-full border-2 border-white bg-amber-500 flex items-center justify-center text-[10px] font-bold text-white">
                M
              </div>
              <div className="w-8 h-8 rounded-full border-2 border-white bg-amber-800 flex items-center justify-center text-[10px] font-bold text-white">
                P
              </div>
            </div>
          </div>
        </div>

        {/* Clients Table */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/50">
                  <th className="px-6 py-4 text-xs font-bold uppercase text-gray-400 tracking-wider">Client & Album</th>
                  <th className="px-6 py-4 text-xs font-bold uppercase text-gray-400 tracking-wider">Shoot Date</th>
                  <th className="px-6 py-4 text-xs font-bold uppercase text-gray-400 tracking-wider">Access Code</th>
                  <th className="px-6 py-4 text-xs font-bold uppercase text-gray-400 tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-bold uppercase text-gray-400 tracking-wider text-right">Integrations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {clients.map((client) => (
                  <tr key={client.id} className="hover:bg-gray-50/40 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden cursor-pointer"
                          onClick={() => onSelectClient(client)}
                        >
                          <img 
                            src={client.photos[0]?.url || 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=100'} 
                            className="w-full h-full object-cover" 
                            alt="Cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div>
                          <p 
                            className="font-serif font-bold text-sm text-gray-800 hover:text-amber-700 cursor-pointer"
                            onClick={() => onSelectClient(client)}
                          >
                            {client.name}
                          </p>
                          <p className="text-[10px] text-gray-400 font-medium">{client.type} • {client.location}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-600 font-medium">{client.date}</td>
                    <td className="px-6 py-4">
                      <span className="font-mono bg-gray-100 text-gray-700 text-xs px-2.5 py-1 rounded-full font-bold">
                        {client.albumCode}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        client.status === 'Submitted'
                          ? 'bg-emerald-50 text-emerald-700'
                          : client.status === 'Delayed'
                            ? 'bg-red-50 text-red-600'
                            : 'bg-amber-50 text-amber-700'
                      }`}>
                        {client.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end items-center gap-2">
                        {/* Google Drive Integration Action */}
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => triggerSyncDrive(client)}
                            disabled={loadingDriveId !== null}
                            className={`p-1.5 rounded-full border transition-colors ${
                              client.driveFolderId 
                                ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                                : 'bg-white text-gray-500 border-gray-200 hover:bg-amber-50 hover:text-amber-700'
                            }`}
                            title={client.driveFolderId ? "Sync photos from this Google Drive folder" : "Create Google Drive Folder & Sync Photos"}
                          >
                            {loadingDriveId === client.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : client.driveFolderId ? (
                              <CheckCircle2 className="w-4 h-4" />
                            ) : (
                              <HardDrive className="w-4 h-4" />
                            )}
                          </button>

                          {client.driveFolderId && (
                            <a
                              href={`https://drive.google.com/drive/folders/${client.driveFolderId}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded-full border bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100 hover:text-emerald-700 transition-colors"
                              title="Open Google Drive folder to upload new photos"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          )}
                        </div>

                        {/* Google Sheets Integration Action */}
                        <button
                          onClick={() => triggerSyncSheet(client)}
                          disabled={loadingSheetId !== null}
                          className={`p-1.5 rounded-full border transition-colors ${
                            client.spreadsheetId 
                              ? 'bg-blue-50 text-blue-600 border-blue-100' 
                              : 'bg-white text-gray-500 border-gray-200 hover:bg-amber-50 hover:text-amber-700'
                          }`}
                          title={client.spreadsheetId ? "Exported to Google Sheets!" : "Sync client selection to Google Sheets"}
                        >
                          {loadingSheetId === client.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : client.spreadsheetId ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            <FileSpreadsheet className="w-4 h-4" />
                          )}
                        </button>

                        {/* Google Calendar Action */}
                        <button
                          onClick={() => setShowCalendarModal(client)}
                          disabled={loadingCalendarId !== null}
                          className={`p-1.5 rounded-full border transition-colors ${
                            client.calendarEventId 
                              ? 'bg-purple-50 text-purple-600 border-purple-100' 
                              : 'bg-white text-gray-500 border-gray-200 hover:bg-amber-50 hover:text-amber-700'
                          }`}
                          title={client.calendarEventId ? "photoshoot event set!" : "Schedule shooting shoot to Google Calendar"}
                        >
                          <Calendar className="w-4 h-4" />
                        </button>

                        {/* Gmail Action */}
                        <button
                          onClick={() => openEmailComposer(client)}
                          className="p-1.5 bg-white border border-gray-200 hover:bg-amber-50 hover:text-amber-700 text-gray-500 rounded-full transition-colors"
                          title="Send Email Updates via Gmail"
                        >
                          <Mail className="w-4 h-4" />
                        </button>

                        {/* Edit Action */}
                        <button
                          onClick={() => openEditModal(client)}
                          className="p-1.5 bg-white border border-gray-200 hover:bg-amber-50 hover:text-amber-700 text-gray-500 rounded-full transition-colors ml-2"
                          title="Edit Portfolio Details"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>

                        {/* Delete Action */}
                        <button
                          onClick={() => {
                            if (confirm(`Delete portfolio "${client.name}"?`)) {
                              onDeleteClient(client.id);
                            }
                          }}
                          className="p-1.5 bg-white border border-gray-200 hover:bg-red-50 hover:text-red-600 text-gray-400 rounded-full transition-colors ml-2"
                          title="Delete Portfolio"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* MODAL: Add New Client */}
      {showAddModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/40 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 border border-gray-100 animate-scale-up space-y-4">
            <div className="flex justify-between items-center border-b border-gray-50 pb-3">
              <h3 className="font-serif text-lg font-bold text-gray-900">Add New Portfolio Client</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-red-500 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4 text-xs font-semibold">
              <div className="space-y-1">
                <label className="block text-gray-500 uppercase">Client Names (e.g., Anand & Priya)</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Anand & Priya"
                  className="w-full border border-gray-200 rounded-lg p-2.5 focus:outline-none focus:border-amber-500 text-sm font-sans"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-gray-500 uppercase">Client Email Address</label>
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="client@example.com"
                  className="w-full border border-gray-200 rounded-lg p-2.5 focus:outline-none focus:border-amber-500 text-sm font-sans"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-gray-500 uppercase">Portfolio Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as any)}
                    className="w-full border border-gray-200 rounded-lg p-2.5 focus:outline-none focus:border-amber-500 text-sm font-sans font-medium"
                  >
                    <option value="Wedding">Wedding</option>
                    <option value="Engagement">Engagement</option>
                    <option value="Pre-Wedding">Pre-Wedding</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-gray-500 uppercase">Access Code</label>
                  <input
                    type="text"
                    required
                    maxLength={10}
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    placeholder="ANP123"
                    className="w-full border border-gray-200 rounded-lg p-2.5 focus:outline-none focus:border-amber-500 text-sm font-sans uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-gray-500 uppercase">Location</label>
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="Jaipur, Rajasthan"
                    className="w-full border border-gray-200 rounded-lg p-2.5 focus:outline-none focus:border-amber-500 text-sm font-sans"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-gray-500 uppercase">Event Date</label>
                  <input
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg p-2.5 focus:outline-none focus:border-amber-500 text-sm font-sans"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-5 py-2.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white shadow-md shadow-amber-600/20"
                >
                  Add Client
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Edit Client */}
      {editingClient && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/40 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 border border-gray-100 animate-scale-up space-y-4">
            <div className="flex justify-between items-center border-b border-gray-50 pb-3">
              <h3 className="font-serif text-lg font-bold text-gray-900">Edit Portfolio Client</h3>
              <button onClick={() => setEditingClient(null)} className="text-gray-400 hover:text-red-500 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4 text-xs font-semibold">
              <div className="space-y-1">
                <label className="block text-gray-500 uppercase">Client Names (e.g., Anand & Priya)</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Anand & Priya"
                  className="w-full border border-gray-200 rounded-lg p-2.5 focus:outline-none focus:border-amber-500 text-sm font-sans"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-gray-500 uppercase">Client Email Address</label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  placeholder="client@example.com"
                  className="w-full border border-gray-200 rounded-lg p-2.5 focus:outline-none focus:border-amber-500 text-sm font-sans"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-gray-500 uppercase">Portfolio Type</label>
                  <select
                    value={editType}
                    onChange={(e) => setEditType(e.target.value as any)}
                    className="w-full border border-gray-200 rounded-lg p-2.5 focus:outline-none focus:border-amber-500 text-sm font-sans font-medium"
                  >
                    <option value="Wedding">Wedding</option>
                    <option value="Engagement">Engagement</option>
                    <option value="Pre-Wedding">Pre-Wedding</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-gray-500 uppercase">Access Code</label>
                  <input
                    type="text"
                    required
                    maxLength={10}
                    value={editCode}
                    onChange={(e) => setEditCode(e.target.value)}
                    placeholder="ANP123"
                    className="w-full border border-gray-200 rounded-lg p-2.5 focus:outline-none focus:border-amber-500 text-sm font-sans uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-gray-500 uppercase">Location</label>
                  <input
                    type="text"
                    value={editLocation}
                    onChange={(e) => setEditLocation(e.target.value)}
                    placeholder="Jaipur, Rajasthan"
                    className="w-full border border-gray-200 rounded-lg p-2.5 focus:outline-none focus:border-amber-500 text-sm font-sans"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-gray-500 uppercase">Event Date</label>
                  <input
                    type="date"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg p-2.5 focus:outline-none focus:border-amber-500 text-sm font-sans"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-gray-500 uppercase">Selection Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as any)}
                  className="w-full border border-gray-200 rounded-lg p-2.5 focus:outline-none focus:border-amber-500 text-sm font-sans font-medium"
                >
                  <option value="Selection Pending">Selection Pending</option>
                  <option value="Submitted">Submitted</option>
                  <option value="Delayed">Delayed</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setEditingClient(null)}
                  className="px-5 py-2.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white shadow-md shadow-amber-600/20"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Calendar shoot Scheduling */}
      {showCalendarModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/40 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl p-6 border border-gray-100 animate-scale-up space-y-4">
            <div className="flex justify-between items-center border-b border-gray-50 pb-3">
              <h3 className="font-serif text-lg font-bold text-gray-900">Schedule Shoot Session</h3>
              <button onClick={() => setShowCalendarModal(null)} className="text-gray-400 hover:text-red-500 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={triggerScheduleCalendar} className="space-y-4 text-xs font-semibold">
              <p className="text-gray-500 text-xs font-normal">
                This will automatically schedule a 2-hour wedding photoshoot shoot slot for <strong>{showCalendarModal.name}</strong> on your primary Google Calendar.
              </p>

              <div className="space-y-1">
                <label className="block text-gray-500 uppercase">Photoshoot Date & Time</label>
                <input
                  type="datetime-local"
                  required
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg p-2.5 focus:outline-none focus:border-amber-500 text-sm font-sans"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCalendarModal(null)}
                  className="px-4 py-2 border border-gray-200 text-gray-600 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loadingCalendarId !== null}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg flex items-center gap-1.5 shadow-md"
                >
                  {loadingCalendarId ? <Loader2 className="w-4 h-4 animate-spin" /> : <Calendar className="w-4 h-4" />}
                  <span>Book in Calendar</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Gmail Composer */}
      {showEmailModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/40 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 border border-gray-100 animate-scale-up space-y-4">
            <div className="flex justify-between items-center border-b border-gray-50 pb-3">
              <h3 className="font-serif text-lg font-bold text-gray-900">Send Gmail Notification</h3>
              <button onClick={() => setShowEmailModal(null)} className="text-gray-400 hover:text-red-500 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={triggerSendEmail} className="space-y-4 text-xs font-semibold">
              <div className="space-y-1">
                <label className="block text-gray-500 uppercase">To: Client Email</label>
                <input
                  type="email"
                  required
                  readOnly
                  value={showEmailModal.clientEmail || 'client@example.com'}
                  className="w-full border border-gray-100 bg-gray-50 rounded-lg p-2.5 focus:outline-none text-sm text-gray-500"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-gray-500 uppercase">Subject</label>
                <input
                  type="text"
                  required
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg p-2.5 focus:outline-none focus:border-amber-500 text-sm font-sans"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-gray-500 uppercase">Email Content (HTML supported)</label>
                <textarea
                  required
                  value={emailMessage}
                  onChange={(e) => setEmailMessage(e.target.value)}
                  className="w-full h-36 border border-gray-200 rounded-lg p-2.5 focus:outline-none focus:border-amber-500 text-sm font-sans font-normal resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEmailModal(null)}
                  className="px-4 py-2 border border-gray-200 text-gray-600 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loadingEmailId !== null}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg flex items-center gap-1.5 shadow-md"
                >
                  {loadingEmailId ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                  <span>Send via Gmail</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
