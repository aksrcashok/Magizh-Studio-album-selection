import React, { useState, useRef, useEffect } from 'react';
import { Heart, X, MessageSquare, CheckCircle, ArrowRight, ArrowLeft, Maximize2 } from 'lucide-react';
import { Client, Photo } from '../types';
import FullScreenPhotoViewer from './FullScreenPhotoViewer';

interface SwipeViewProps {
  client: Client;
  onUpdatePhotoStatus: (photoId: string, status: 'selected' | 'rejected', comment?: string) => void;
  onSubmitSelection: () => void;
  onGoToReview: () => void;
}

export default function SwipeView({
  client,
  onUpdatePhotoStatus,
  onSubmitSelection,
  onGoToReview,
}: SwipeViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [comment, setComment] = useState('');
  const [showCommentModal, setShowCommentModal] = useState(false);
  const [swipeDirection, setSwipeDirection] = useState<'left' | 'right' | null>(null);
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);

  // Filter photos by category
  const filteredPhotos = client.photos.filter(
    (p) => selectedCategory === 'All' || p.category === selectedCategory
  );

  // Get only photos that are currently pending in this category
  const pendingPhotos = filteredPhotos.filter((p) => p.status === 'pending');
  const activePhoto = pendingPhotos[0];

  // Drag state for gesture simulation
  const cardRef = useRef<HTMLDivElement>(null);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  // Dynamically compute categories based on the client's actual photos
  const categories = React.useMemo(() => {
    const uniqueCats = Array.from(new Set(client.photos.map((p) => p.category))).filter(Boolean);
    uniqueCats.sort();
    return ['All', ...uniqueCats];
  }, [client.photos]);

  const selectedCount = client.photos.filter((p) => p.status === 'selected').length;

  const handleAction = (status: 'selected' | 'rejected', commentText?: string) => {
    if (!activePhoto) return;
    setSwipeDirection(status === 'selected' ? 'right' : 'left');

    setTimeout(() => {
      onUpdatePhotoStatus(activePhoto.id, status, commentText || comment);
      setComment('');
      setSwipeDirection(null);
      setDragOffset({ x: 0, y: 0 });
    }, 300);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    setDragStart({ x: e.clientX, y: e.clientY });
    setIsDragging(true);
    if (cardRef.current) {
      cardRef.current.style.transition = 'none';
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const offsetX = e.clientX - dragStart.x;
    const offsetY = e.clientY - dragStart.y;
    setDragOffset({ x: offsetX, y: offsetY });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDragging) return;
    setIsDragging(false);

    const threshold = 120;
    const diffX = e.clientX - dragStart.x;
    const diffY = e.clientY - dragStart.y;
    const distance = Math.hypot(diffX, diffY);

    if (dragOffset.x > threshold) {
      // Select (Swipe Right)
      handleAction('selected');
    } else if (dragOffset.x < -threshold) {
      // Reject (Swipe Left)
      handleAction('rejected');
    } else {
      // If the displacement is very small, treat as click/tap to view full screen
      if (distance < 8 && activePhoto) {
        const idx = filteredPhotos.findIndex((p) => p.id === activePhoto.id);
        if (idx !== -1) {
          setViewerIndex(idx);
          setIsViewerOpen(true);
        }
      }
      // Reset
      if (cardRef.current) {
        cardRef.current.style.transition = 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
      }
      setDragOffset({ x: 0, y: 0 });
    }
  };

  const currentRotation = dragOffset.x / 15;
  const opacitySelect = Math.min(Math.max(dragOffset.x / 100, 0), 1);
  const opacityReject = Math.min(Math.max(-dragOffset.x / 100, 0), 1);

  return (
    <div className="flex-1 relative flex flex-col items-center justify-center pt-20 pb-24 overflow-hidden min-h-[calc(100vh-4rem)] bg-gray-50 select-none">
      
      {/* Category selector */}
      <div className="w-full max-w-md px-4 mb-4 z-20 flex gap-2 overflow-x-auto py-2 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider transition-all whitespace-nowrap border ${
              selectedCategory === cat
                ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Main selection card container */}
      <div className="relative w-full max-w-[420px] h-[550px] md:h-[580px] px-4 flex items-center justify-center">
        {activePhoto ? (
          <>
            {/* Bottom Card Preview */}
            {pendingPhotos[1] && (
              <div className="absolute inset-x-6 top-4 bottom-0 bg-white border border-gray-100 rounded-2xl shadow-sm scale-95 translate-y-3 -z-10 overflow-hidden opacity-60">
                <img
                  src={pendingPhotos[1].url}
                  className="w-full h-full object-cover blur-sm"
                  alt="Next Photo Preview"
                  referrerPolicy="no-referrer"
                />
              </div>
            )}

            {/* Active Card */}
            <div
              ref={cardRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="absolute inset-x-4 top-0 bottom-4 bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col cursor-grab active:cursor-grabbing border border-gray-100 z-10"
              style={{
                transform: swipeDirection === 'right'
                  ? 'translateX(600px) rotate(30deg)'
                  : swipeDirection === 'left'
                    ? 'translateX(-600px) rotate(-30deg)'
                    : `translateX(${dragOffset.x}px) translateY(${dragOffset.y}px) rotate(${currentRotation}deg)`,
                transition: isDragging ? 'none' : 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275), opacity 0.4s ease',
                touchAction: 'none',
              }}
            >
              <div className="relative flex-1 overflow-hidden bg-gray-50">
                <img
                  src={activePhoto.url}
                  className="w-full h-full object-cover pointer-events-none"
                  alt={activePhoto.name}
                  referrerPolicy="no-referrer"
                />

                {/* Explicit Expand Button */}
                <button
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    const idx = filteredPhotos.findIndex((p) => p.id === activePhoto.id);
                    if (idx !== -1) {
                      setViewerIndex(idx);
                      setIsViewerOpen(true);
                    }
                  }}
                  className="absolute top-4 right-4 z-20 bg-black/40 hover:bg-black/60 active:scale-95 text-white p-2.5 rounded-full transition-all border border-white/10 shadow-lg"
                  title="View Full Screen"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>

                {/* Left/Right Overlays (Reject/Select Indicators) */}
                <div
                  style={{ opacity: opacitySelect || (swipeDirection === 'right' ? 1 : 0) }}
                  className="absolute top-10 left-10 -rotate-12 border-4 border-amber-600 text-amber-600 px-6 py-2 rounded-lg font-serif text-2xl font-bold bg-amber-50/90 backdrop-blur-sm pointer-events-none uppercase tracking-widest transition-opacity duration-150"
                >
                  Keep
                </div>
                <div
                  style={{ opacity: opacityReject || (swipeDirection === 'left' ? 1 : 0) }}
                  className="absolute top-10 right-10 rotate-12 border-4 border-red-600 text-red-600 px-6 py-2 rounded-lg font-serif text-2xl font-bold bg-red-50/90 backdrop-blur-sm pointer-events-none uppercase tracking-widest transition-opacity duration-150"
                >
                  Skip
                </div>

                {/* Bottom Floating Info */}
                <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center bg-black/30 backdrop-blur-md rounded-xl p-3 text-white">
                  <div>
                    <p className="text-xs font-mono font-medium truncate w-48">{activePhoto.name}</p>
                    <p className="text-[10px] opacity-80 uppercase tracking-wider">{activePhoto.category} • {activePhoto.size}</p>
                  </div>
                  <span className="px-3 py-1 bg-amber-500 rounded-full text-[10px] font-bold text-black uppercase tracking-wider">
                    New Photo
                  </span>
                </div>
              </div>

              {/* Action Buttons inside Card */}
              <div className="h-16 px-6 bg-white border-t border-gray-50 flex justify-between items-center">
                <button
                  onClick={() => handleAction('rejected')}
                  className="w-10 h-10 rounded-full bg-red-50 hover:bg-red-100 text-red-600 transition-colors flex items-center justify-center shadow-sm"
                  title="Skip (Swipe Left)"
                >
                  <X className="w-5 h-5" />
                </button>

                <button
                  onClick={() => setShowCommentModal(true)}
                  className="flex items-center gap-2 text-gray-500 hover:text-amber-700 transition-colors"
                >
                  <MessageSquare className="w-5 h-5" />
                  <span className="text-xs font-semibold">Add note</span>
                </button>

                <button
                  onClick={() => handleAction('selected')}
                  className="w-10 h-10 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-700 transition-colors flex items-center justify-center shadow-sm"
                  title="Keep (Swipe Right)"
                >
                  <Heart className="w-5 h-5" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="bg-white rounded-2xl shadow-xl p-10 text-center space-y-6 max-w-md mx-auto border border-gray-100 flex flex-col items-center">
            <CheckCircle className="w-16 h-16 text-amber-600" />
            <h3 className="font-serif text-2xl font-bold text-gray-900">Category Selection Complete!</h3>
            <p className="text-sm text-gray-600">
              You have reviewed all photos in <span className="font-semibold">{selectedCategory}</span> folder.
            </p>
            <div className="flex gap-4 w-full">
              <button
                onClick={() => setSelectedCategory('All')}
                className="flex-1 py-3 border border-gray-200 text-gray-600 rounded-full text-xs font-bold uppercase tracking-wider hover:bg-gray-50 transition-colors"
              >
                Reset Filter
              </button>
              <button
                onClick={onGoToReview}
                className="flex-1 py-3 bg-amber-600 text-white rounded-full text-xs font-bold uppercase tracking-wider hover:bg-amber-700 transition-colors"
              >
                Review Selections
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Persistent footer with selection progress and submission action */}
      <footer className="fixed bottom-0 left-0 w-full z-30 bg-white/90 backdrop-blur-xl border-t border-gray-200/60 shadow-[0_-4px_20px_rgba(0,0,0,0.02)] h-20 px-6 flex items-center justify-between">
        <div className="flex flex-col items-start">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Progress</span>
          <div className="flex items-baseline gap-1">
            <span className="font-serif text-2xl font-bold text-amber-700">{selectedCount}</span>
            <span className="text-xs text-gray-500">/ {client.photos.length} selected</span>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onGoToReview}
            className="hidden md:flex items-center gap-1 text-gray-600 hover:text-amber-700 transition-colors text-sm font-semibold pr-2"
          >
            <span>Review List</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={onSubmitSelection}
            disabled={selectedCount < 1}
            className="bg-amber-600 text-white h-11 px-6 rounded-full flex items-center gap-2 text-xs font-bold uppercase tracking-wider hover:bg-amber-700 disabled:opacity-40 transition-all shadow-md active:scale-95"
          >
            <CheckCircle className="w-4 h-4" />
            <span>Submit Selection</span>
          </button>
        </div>
      </footer>

      {/* Floating help hint (Mobile only) */}
      {activePhoto && (
        <div className="md:hidden fixed bottom-24 left-1/2 -translate-x-1/2 bg-gray-900/80 backdrop-blur-md text-white px-5 py-2.5 rounded-full text-xs font-medium flex items-center gap-2 shadow-lg pointer-events-none animate-bounce">
          <span className="text-sm">✨</span>
          <span>Swipe right to Keep, left to Skip</span>
        </div>
      )}

      {/* Comment / Note Modal */}
      {showCommentModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/40 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4 animate-scale-up border border-gray-100">
            <div className="flex justify-between items-center">
              <h3 className="font-serif text-lg font-bold text-gray-800">Add a Note for Photography Studio</h3>
              <button
                onClick={() => setShowCommentModal(false)}
                className="text-gray-400 hover:text-red-500 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <p className="text-xs text-amber-600 font-semibold mb-2">Note for: {activePhoto?.name}</p>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="e.g., 'Retouch the skin reflection' or 'Make this black & white'"
                className="w-full h-32 border border-gray-200 rounded-xl p-3 resize-none text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/25 placeholder:text-gray-400 font-sans"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => {
                  setComment('');
                  setShowCommentModal(false);
                }}
                className="px-5 py-2 rounded-full border border-gray-200 text-xs font-bold uppercase tracking-wider text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (comment.trim()) {
                    handleAction('selected', comment);
                  }
                  setShowCommentModal(false);
                }}
                className="px-5 py-2 rounded-full bg-amber-600 text-white text-xs font-bold uppercase tracking-wider hover:bg-amber-700 shadow-md transition-shadow"
              >
                Save & Select
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full-Screen Photo Viewer */}
      <FullScreenPhotoViewer
        isOpen={isViewerOpen}
        onClose={() => setIsViewerOpen(false)}
        photos={filteredPhotos}
        initialIndex={viewerIndex}
        onUpdatePhotoStatus={onUpdatePhotoStatus}
      />
    </div>
  );
}
