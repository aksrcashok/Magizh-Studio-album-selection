import { useState } from 'react';
import { Heart, X, MessageSquare, CheckCircle, RotateCcw, AlertCircle, Maximize2 } from 'lucide-react';
import { Client, Photo } from '../types';
import FullScreenPhotoViewer from './FullScreenPhotoViewer';

interface ReviewViewProps {
  client: Client;
  onUpdatePhotoStatus: (photoId: string, status: 'selected' | 'rejected' | 'pending', comment?: string) => void;
  onSubmitSelection: () => void;
  onBackToSwipe: () => void;
}

export default function ReviewView({
  client,
  onUpdatePhotoStatus,
  onSubmitSelection,
  onBackToSwipe,
}: ReviewViewProps) {
  const [activeTab, setActiveTab] = useState<'selected' | 'pending' | 'rejected'>('selected');
  const [notePhotoId, setNotePhotoId] = useState<string | null>(null);
  const [tempNote, setTempNote] = useState('');
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);

  // Filter photos based on the selected tab status
  const displayedPhotos = client.photos.filter((p) => p.status === activeTab);

  const selectedCount = client.photos.filter((p) => p.status === 'selected').length;
  const pendingCount = client.photos.filter((p) => p.status === 'pending').length;
  const rejectedCount = client.photos.filter((p) => p.status === 'rejected').length;

  const handleStatusChange = (photoId: string, status: 'selected' | 'rejected' | 'pending') => {
    onUpdatePhotoStatus(photoId, status);
  };

  const handleSaveNote = () => {
    if (notePhotoId) {
      onUpdatePhotoStatus(notePhotoId, 'selected', tempNote);
      setNotePhotoId(null);
      setTempNote('');
    }
  };

  return (
    <div className="pt-20 pb-44 px-4 md:px-16 max-w-6xl mx-auto min-h-[calc(100vh-4rem)] bg-white">
      {/* Header & Instructions */}
      <section className="mt-8 mb-6 text-center space-y-2">
        <h2 className="font-serif text-3xl md:text-4xl font-bold text-gray-900">Review Selection</h2>
        <p className="text-gray-500 text-sm max-w-md mx-auto leading-relaxed">
          Finalize your choice for the "{client.name}" Wedding Album. Ensure your favorite moments are selected.
        </p>
      </section>

      {/* Tab Control */}
      <div className="sticky top-16 z-40 bg-white py-4 mb-6 border-b border-gray-100 flex justify-center">
        <div className="flex gap-4 sm:gap-8 w-full md:w-auto">
          {(['selected', 'pending', 'rejected'] as const).map((tab) => {
            const count = tab === 'selected' ? selectedCount : tab === 'pending' ? pendingCount : rejectedCount;
            const label = tab.charAt(0).toUpperCase() + tab.slice(1);
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 md:flex-none text-center pb-3 text-sm font-semibold tracking-wider transition-all border-b-2 whitespace-nowrap ${
                  activeTab === tab
                    ? 'border-amber-600 text-amber-700'
                    : 'border-transparent text-gray-400 hover:text-gray-600'
                }`}
              >
                {label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Photo Grid */}
      {displayedPhotos.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {displayedPhotos.map((photo) => (
            <div
              key={photo.id}
              className="group relative bg-gray-50 aspect-[3/4] rounded-xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300"
            >
              <img
                src={photo.url}
                alt={photo.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 cursor-pointer"
                referrerPolicy="no-referrer"
                onClick={() => {
                  const idx = displayedPhotos.findIndex((p) => p.id === photo.id);
                  if (idx !== -1) {
                    setViewerIndex(idx);
                    setIsViewerOpen(true);
                  }
                }}
              />
              <div 
                onClick={() => {
                  const idx = displayedPhotos.findIndex((p) => p.id === photo.id);
                  if (idx !== -1) {
                    setViewerIndex(idx);
                    setIsViewerOpen(true);
                  }
                }}
                className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
              >
                <div className="bg-white/90 text-gray-900 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-md transform scale-90 group-hover:scale-100 transition-all">
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>View Full Screen</span>
                </div>
              </div>

              {/* Top Actions */}
              <div className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all transform translate-y-1 group-hover:translate-y-0 z-10">
                {activeTab !== 'selected' && (
                  <button
                    onClick={() => handleStatusChange(photo.id, 'selected')}
                    className="w-8 h-8 rounded-full bg-white/90 hover:bg-amber-100 text-amber-700 shadow-sm flex items-center justify-center transition-all active:scale-95"
                    title="Move to Keep"
                  >
                    <Heart className="w-4 h-4" />
                  </button>
                )}
                {activeTab !== 'rejected' && (
                  <button
                    onClick={() => handleStatusChange(photo.id, 'rejected')}
                    className="w-8 h-8 rounded-full bg-white/90 hover:bg-red-50 text-red-600 shadow-sm flex items-center justify-center transition-all active:scale-95"
                    title="Move to Skip"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                {activeTab !== 'pending' && (
                  <button
                    onClick={() => handleStatusChange(photo.id, 'pending')}
                    className="w-8 h-8 rounded-full bg-white/90 hover:bg-gray-100 text-gray-600 shadow-sm flex items-center justify-center transition-all active:scale-95"
                    title="Reset Status"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => {
                    setNotePhotoId(photo.id);
                    setTempNote(photo.comment || '');
                  }}
                  className="w-8 h-8 rounded-full bg-white/90 hover:bg-blue-50 text-blue-600 shadow-sm flex items-center justify-center transition-all active:scale-95"
                  title="Add / Edit Note"
                >
                  <MessageSquare className="w-4 h-4" />
                </button>
              </div>

              {/* Status and Note Badge */}
              <div className="absolute bottom-3 left-3 right-3 flex flex-col gap-1.5 items-start">
                <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider backdrop-blur-md ${
                  photo.status === 'selected'
                    ? 'bg-amber-500/90 text-black'
                    : photo.status === 'rejected'
                      ? 'bg-red-500/95 text-white'
                      : 'bg-gray-500/90 text-white'
                }`}>
                  {photo.status === 'selected' ? 'KEPT' : photo.status === 'rejected' ? 'SKIPPED' : 'PENDING'}
                </span>
                {photo.comment && (
                  <div className="bg-black/40 backdrop-blur-md text-white text-[10px] p-2 rounded-lg max-h-16 overflow-y-auto w-full font-sans font-medium line-clamp-2">
                    💬 {photo.comment}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="h-64 flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-2xl text-center p-6 space-y-4">
          <AlertCircle className="w-10 h-10 text-gray-300" />
          <p className="text-sm text-gray-500">No photos in {activeTab} tab.</p>
          {activeTab !== 'selected' && (
            <button
              onClick={onBackToSwipe}
              className="text-amber-600 hover:text-amber-700 text-xs font-semibold uppercase tracking-wider"
            >
              Go to Swiper Portal
            </button>
          )}
        </div>
      )}

      {/* Sticky Bottom Actions & Summary */}
      <footer className="fixed bottom-0 left-0 w-full z-40 bg-white/95 backdrop-blur-md border-t border-gray-200 shadow-xl px-4 md:px-16 pt-4 pb-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
          {/* Counters */}
          <div className="flex gap-6 sm:gap-12 overflow-x-auto pb-1 scrollbar-none">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Kept</span>
              <span className="font-serif text-2xl font-bold text-amber-700">{selectedCount}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Pending</span>
              <span className="font-serif text-2xl font-bold text-gray-800">{pendingCount}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Skipped</span>
              <span className="font-serif text-2xl font-bold text-red-600">{rejectedCount}</span>
            </div>
          </div>

          {/* Guidelines info */}
          <div className="hidden lg:flex items-center gap-2 text-xs text-gray-500 font-medium">
            <AlertCircle className="w-4 h-4 text-amber-500" />
            <span>Recommended selection: At least 10 photos of each category for design balance.</span>
          </div>

          {/* Action button */}
          <button
            onClick={onSubmitSelection}
            disabled={selectedCount === 0}
            className="bg-amber-600 text-white font-sans text-xs font-bold uppercase tracking-wider py-4 px-8 rounded-full flex items-center justify-center gap-2 hover:bg-amber-700 disabled:opacity-40 transition-all shadow-md active:scale-95"
          >
            <span>Submit Selection</span>
            <CheckCircle className="w-4 h-4" />
          </button>
        </div>
      </footer>

      {/* Note Modal */}
      {notePhotoId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/40 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4 border border-gray-100 animate-scale-up">
            <h3 className="font-serif text-lg font-bold text-gray-800">Edit Photo Comment</h3>
            <textarea
              value={tempNote}
              onChange={(e) => setTempNote(e.target.value)}
              placeholder="Provide photo editing or print instructions..."
              className="w-full h-32 border border-gray-200 rounded-xl p-3 resize-none text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 placeholder:text-gray-400 font-sans"
            />
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setNotePhotoId(null)}
                className="px-5 py-2 rounded-full border border-gray-200 text-xs font-bold uppercase tracking-wider text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveNote}
                className="px-5 py-2 rounded-full bg-amber-600 text-white text-xs font-bold uppercase tracking-wider hover:bg-amber-700 shadow-md"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full-Screen Photo Viewer */}
      <FullScreenPhotoViewer
        isOpen={isViewerOpen}
        onClose={() => setIsViewerOpen(false)}
        photos={displayedPhotos}
        initialIndex={viewerIndex}
        onUpdatePhotoStatus={onUpdatePhotoStatus}
      />
    </div>
  );
}
