import React, { useState, useEffect, useRef } from 'react';
import { X, Heart, CheckCircle2, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, RotateCcw, MessageSquare } from 'lucide-react';
import { Photo } from '../types';

interface FullScreenPhotoViewerProps {
  isOpen: boolean;
  onClose: () => void;
  photos: Photo[];
  initialIndex: number;
  onUpdatePhotoStatus: (photoId: string, status: 'selected' | 'rejected' | 'pending', comment?: string) => void;
}

export default function FullScreenPhotoViewer({
  isOpen,
  onClose,
  photos,
  initialIndex,
  onUpdatePhotoStatus,
}: FullScreenPhotoViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [commentText, setCommentText] = useState('');
  const [showCommentBox, setShowCommentBox] = useState(false);
  const [localPhotos, setLocalPhotos] = useState<Photo[]>([]);

  // Swipe gesture variables for 1-finger swipe (navigation)
  const swipeStartX = useRef(0);
  const swipeStartY = useRef(0);
  const swipeThreshold = 50;

  // Pinch-to-zoom gesture variables for 2-finger pinch
  const pinchStartDist = useRef(0);
  const pinchStartScale = useRef(1);

  const containerRef = useRef<HTMLDivElement>(null);

  const resetZoom = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  const handleNext = () => {
    if (currentIndex < localPhotos.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      resetZoom();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      resetZoom();
    }
  };

  const handleZoomIn = () => {
    setScale((prev) => Math.min(prev + 0.5, 4));
  };

  const handleZoomOut = () => {
    setScale((prev) => {
      const nextScale = Math.max(prev - 0.5, 1);
      if (nextScale === 1) {
        setPosition({ x: 0, y: 0 });
      }
      return nextScale;
    });
  };

  // Update index and freeze photos when modal opens
  useEffect(() => {
    if (isOpen) {
      setLocalPhotos(photos);
      setCurrentIndex(initialIndex);
      resetZoom();
      setShowCommentBox(false);
    }
  }, [initialIndex, isOpen]);

  const activePhoto = localPhotos[currentIndex];

  useEffect(() => {
    if (activePhoto) {
      setCommentText(activePhoto.comment || '');
    }
  }, [currentIndex, activePhoto]);

  // Handle keyboard events (Left/Right arrow, Escape)
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentIndex, localPhotos]);

  if (!isOpen || !activePhoto) return null;

  const handleDoubleTap = (e: React.MouseEvent) => {
    if (scale > 1) {
      resetZoom();
    } else {
      setScale(2.5);
      // Center zoom around click if possible
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const clickX = e.clientX - rect.left - rect.width / 2;
        const clickY = e.clientY - rect.top - rect.height / 2;
        // Move opposite to click offset to pan into clicked area
        setPosition({ x: -clickX * 1.5, y: -clickY * 1.5 });
      }
    }
  };

  // Pointer/Touch panning & zooming/swiping
  const handlePointerDown = (e: React.PointerEvent) => {
    // If double touch/pinch
    const target = e.currentTarget as HTMLDivElement;
    target.setPointerCapture(e.pointerId);

    if (e.pointerType === 'touch') {
      const touches = (e as any).targetTouches || [];
      if (touches.length === 2) {
        const t1 = touches[0];
        const t2 = touches[1];
        pinchStartDist.current = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
        pinchStartScale.current = scale;
        return;
      }
    }

    if (scale > 1) {
      // Pan mode
      setIsPanning(true);
      setPanStart({ x: e.clientX - position.x, y: e.clientY - position.y });
    } else {
      // Navigation swipe start
      swipeStartX.current = e.clientX;
      swipeStartY.current = e.clientY;
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch') {
      const touches = (e as any).targetTouches || [];
      if (touches.length === 2) {
        const t1 = touches[0];
        const t2 = touches[1];
        const dist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
        if (pinchStartDist.current > 0) {
          const ratio = dist / pinchStartDist.current;
          const newScale = Math.min(Math.max(pinchStartScale.current * ratio, 1), 4);
          setScale(newScale);
          if (newScale === 1) setPosition({ x: 0, y: 0 });
        }
        return;
      }
    }

    if (isPanning && scale > 1) {
      const newX = e.clientX - panStart.x;
      const newY = e.clientY - panStart.y;
      
      // Calculate boundaries based on scale
      const maxDragX = (scale - 1) * 200;
      const maxDragY = (scale - 1) * 300;
      
      setPosition({
        x: Math.min(Math.max(newX, -maxDragX), maxDragX),
        y: Math.min(Math.max(newY, -maxDragY), maxDragY),
      });
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    const target = e.currentTarget as HTMLDivElement;
    try {
      target.releasePointerCapture(e.pointerId);
    } catch {}

    if (isPanning) {
      setIsPanning(false);
    } else if (scale === 1 && swipeStartX.current !== 0) {
      const diffX = e.clientX - swipeStartX.current;
      const diffY = e.clientY - swipeStartY.current;
      
      // Horizontal swipe must be larger than vertical movement
      if (Math.abs(diffX) > swipeThreshold && Math.abs(diffY) < Math.abs(diffX)) {
        if (diffX < 0) {
          handleNext();
        } else {
          handlePrev();
        }
      }
      swipeStartX.current = 0;
      swipeStartY.current = 0;
    }
    pinchStartDist.current = 0;
  };

  const handleStatusChange = (status: 'selected' | 'rejected') => {
    if (!activePhoto) return;
    onUpdatePhotoStatus(activePhoto.id, status, commentText);
    setLocalPhotos((prev) =>
      prev.map((p) => (p.id === activePhoto.id ? { ...p, status, comment: commentText } : p))
    );
  };

  const handleSaveComment = () => {
    if (!activePhoto) return;
    const nextStatus = activePhoto.status === 'pending' ? 'selected' : activePhoto.status;
    onUpdatePhotoStatus(activePhoto.id, nextStatus, commentText);
    setLocalPhotos((prev) =>
      prev.map((p) => (p.id === activePhoto.id ? { ...p, comment: commentText, status: nextStatus } : p))
    );
    setShowCommentBox(false);
  };

  return (
    <div 
      className="fixed inset-0 z-[120] bg-black/95 backdrop-blur-md flex flex-col items-center justify-between select-none"
      style={{ touchAction: 'none' }}
    >
      {/* Top Header Controls */}
      <div className="w-full px-6 py-4 bg-gradient-to-b from-black/80 to-transparent flex items-center justify-between z-50">
        <div className="text-white">
          <p className="text-sm font-mono truncate max-w-[200px] sm:max-w-xs">{activePhoto.name}</p>
          <p className="text-[10px] text-gray-400 uppercase tracking-widest mt-0.5">
            {currentIndex + 1} of {localPhotos.length} • {activePhoto.category}
          </p>
        </div>

        {/* Toolbar Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleZoomOut}
            disabled={scale === 1}
            className="p-2 text-gray-400 hover:text-white disabled:opacity-30 transition-colors"
            title="Zoom Out"
          >
            <ZoomOut className="w-5 h-5" />
          </button>
          
          <button
            onClick={handleZoomIn}
            disabled={scale === 4}
            className="p-2 text-gray-400 hover:text-white disabled:opacity-30 transition-colors"
            title="Zoom In"
          >
            <ZoomIn className="w-5 h-5" />
          </button>

          {scale > 1 && (
            <button
              onClick={resetZoom}
              className="p-2 text-gray-400 hover:text-white transition-colors"
              title="Reset Zoom"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}

          <div className="h-4 w-[1px] bg-gray-800 mx-1 hidden sm:block"></div>

          <button
            onClick={onClose}
            className="p-2 bg-gray-900 hover:bg-red-900 hover:text-red-200 text-gray-200 rounded-full transition-all border border-gray-800"
            title="Close viewer (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div 
        ref={containerRef}
        className="flex-1 w-full relative overflow-hidden flex items-center justify-center cursor-grab active:cursor-grabbing"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={handleDoubleTap}
      >
        {/* Navigation Buttons for Desktop */}
        {currentIndex > 0 && (
          <button
            onClick={(e) => { e.stopPropagation(); handlePrev(); }}
            className="absolute left-6 top-1/2 -translate-y-1/2 w-12 h-12 bg-black/40 hover:bg-black/70 border border-gray-800 text-white rounded-full flex items-center justify-center z-50 transition-all shadow-md"
            title="Previous Photo (Left Arrow)"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        {currentIndex < photos.length - 1 && (
          <button
            onClick={(e) => { e.stopPropagation(); handleNext(); }}
            className="absolute right-6 top-1/2 -translate-y-1/2 w-12 h-12 bg-black/40 hover:bg-black/70 border border-gray-800 text-white rounded-full flex items-center justify-center z-50 transition-all shadow-md"
            title="Next Photo (Right Arrow)"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}

        {/* Zoomable Image */}
        <div
          style={{
            transform: `translate3d(${position.x}px, ${position.y}px, 0) scale(${scale})`,
            transition: isPanning ? 'none' : 'transform 0.25s cubic-bezier(0.1, 0.25, 0.1, 1)',
          }}
          className="w-full max-w-4xl max-h-[70vh] flex items-center justify-center p-4 select-none pointer-events-none"
        >
          <img
            src={activePhoto.url}
            alt={activePhoto.name}
            className="max-w-full max-h-[70vh] object-contain rounded-lg shadow-2xl pointer-events-none"
            referrerPolicy="no-referrer"
          />
        </div>

        {/* Status indicator Overlay */}
        <div className="absolute top-24 left-6 z-40 flex flex-col gap-2 pointer-events-none">
          <span className={`text-[10px] px-3 py-1 rounded-full font-bold uppercase tracking-widest shadow-md backdrop-blur-md ${
            activePhoto.status === 'selected'
              ? 'bg-amber-500 text-black'
              : activePhoto.status === 'rejected'
                ? 'bg-red-600 text-white'
                : 'bg-gray-800 text-gray-300'
          }`}>
            {activePhoto.status === 'selected' ? 'KEPT' : activePhoto.status === 'rejected' ? 'SKIPPED' : 'PENDING DECISION'}
          </span>
          {activePhoto.comment && (
            <div className="max-w-xs bg-black/60 border border-gray-800 backdrop-blur-md text-white text-[10px] p-2.5 rounded-lg font-sans font-medium">
              💬 Note: {activePhoto.comment}
            </div>
          )}
        </div>

        {/* Mobile Instructions */}
        <div className="sm:hidden absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 text-white/70 px-4 py-1.5 rounded-full text-[10px] font-mono tracking-wider pointer-events-none z-40">
          Pinch to zoom • Swipe to browse
        </div>
      </div>

      {/* Floating Comment Box */}
      {showCommentBox && (
        <div className="absolute bottom-32 left-1/2 -translate-x-1/2 w-full max-w-sm px-4 z-50">
          <div className="bg-gray-950 border border-gray-800 rounded-2xl p-4 shadow-2xl space-y-3">
            <div className="flex justify-between items-center">
              <h4 className="text-white text-xs font-semibold">Add instruction/comment for photo</h4>
              <button 
                onClick={() => setShowCommentBox(false)} 
                className="text-gray-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="e.g., 'Crop tight on the dress details', 'Black & White please'"
              className="w-full h-20 bg-gray-900 border border-gray-800 text-white rounded-xl p-2 resize-none text-xs focus:outline-none focus:border-amber-500 placeholder:text-gray-600 font-sans"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowCommentBox(false)}
                className="px-3 py-1.5 border border-gray-800 text-gray-400 hover:text-white rounded-full text-[10px] font-bold uppercase tracking-wider transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveComment}
                className="px-4 py-1.5 bg-amber-500 hover:bg-amber-600 text-black rounded-full text-[10px] font-bold uppercase tracking-wider transition-colors"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Selection Toolbar */}
      <div className="w-full bg-gradient-to-t from-black to-black/80 border-t border-gray-900 py-6 px-6 flex flex-col sm:flex-row items-center justify-between gap-4 z-50">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowCommentBox(!showCommentBox)}
            className={`flex items-center gap-2 px-4 py-2 border rounded-full text-xs font-semibold transition-colors ${
              activePhoto.comment 
                ? 'border-amber-500/30 bg-amber-500/10 text-amber-500 hover:bg-amber-500/20' 
                : 'border-gray-800 bg-gray-950 text-gray-300 hover:text-white hover:bg-gray-900'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>{activePhoto.comment ? 'Edit Note' : 'Add Note'}</span>
          </button>
        </div>

        {/* Action Decision Buttons */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => handleStatusChange('rejected')}
            className={`flex items-center gap-2 px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-all shadow-md active:scale-95 border ${
              activePhoto.status === 'rejected'
                ? 'bg-red-600 text-white border-red-600 hover:bg-red-700'
                : 'bg-gray-950 text-red-500 border-gray-800 hover:bg-red-950/20 hover:border-red-500/30'
            }`}
          >
            <X className="w-4 h-4" />
            <span>Skip Photo</span>
          </button>

          <button
            onClick={() => handleStatusChange('selected')}
            className={`flex items-center gap-2 px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-all shadow-md active:scale-95 border ${
              activePhoto.status === 'selected'
                ? 'bg-amber-500 text-black border-amber-500 hover:bg-amber-600'
                : 'bg-gray-950 text-amber-500 border-gray-800 hover:bg-amber-500/10 hover:border-amber-500/30'
            }`}
          >
            <Heart className="w-4 h-4" />
            <span>Keep Photo</span>
          </button>
        </div>
      </div>
    </div>
  );
}
