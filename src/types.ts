export interface Photo {
  id: string;
  url: string;
  name: string;
  size: string;
  category: string; // 'Engagement' | 'Wedding' | 'Reception' | 'Seer'
  status: 'pending' | 'selected' | 'rejected';
  comment?: string;
  driveFileId?: string;
}

export interface Client {
  id: string;
  name: string;
  type: 'Wedding' | 'Engagement' | 'Pre-Wedding';
  location: string;
  date: string;
  albumCode: string;
  status: 'Selection Pending' | 'Submitted' | 'Delayed';
  photos: Photo[];
  driveFolderId?: string;
  spreadsheetId?: string;
  calendarEventId?: string;
  clientEmail?: string;
}

export interface GoogleCalendarEvent {
  id: string;
  summary: string;
  description: string;
  start: { dateTime: string };
  end: { dateTime: string };
}
