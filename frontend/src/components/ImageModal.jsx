import { useState, useEffect } from 'react';
import ImageCommentSection from './ImageCommentSection';
import { getRelativeTime } from '../utils/relativeTime';

function Avatar({ user, size = 'md' }) {
  const sizeClasses = size === 'sm' ? 'w-8 h-8 text-xs' : 'w-10 h-10 text-sm';
  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  return (
    <div
      className={`flex-shrink-0 rounded-full bg-neutral-200 text-neutral-600 flex items-center justify-center font-medium ${sizeClasses}`}
      aria-hidden
    >
      {user.avatarUrl ? (
        <img src={user.avatarUrl} alt="" className="w-full h-full rounded-full object-cover" />
      ) : (
        initials
      )}
    </div>
  );
}

export default function ImageModal({ image, allImages, onClose, onImageSelect, onCommentSubmit, onLike, onReplySubmit }) {
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    // Prevent body scroll when modal is open
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, []);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      onClose();
    }, 200);
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  };

  const otherImages = allImages.filter((img) => img.id !== image.id);

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm transition-opacity duration-200 ${
        isClosing ? 'opacity-0' : 'opacity-100'
      }`}
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="image-modal-title"
    >
      <div
        className={`relative w-full h-full max-w-7xl max-h-[95vh] mx-4 my-4 bg-white rounded-xl shadow-2xl flex flex-col transition-transform duration-200 ${
          isClosing ? 'scale-95' : 'scale-100'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-neutral-200">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <Avatar user={image.uploader} />
            <div className="flex-1 min-w-0">
              <h2 id="image-modal-title" className="text-lg font-semibold text-neutral-900 truncate">
                {image.title}
              </h2>
              <div className="flex items-center gap-2 text-sm text-neutral-500">
                <span>by {image.uploader.name}</span>
                <span>•</span>
                <span>{getRelativeTime(image.createdAt)}</span>
              </div>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="ml-4 p-2 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors focus:outline-none focus:ring-2 focus:ring-neutral-400"
            aria-label="Close modal"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto flex flex-col lg:flex-row">
          {/* Image Section */}
          <div className="flex-1 flex items-center justify-center bg-neutral-100 p-4 lg:p-8">
            <img
              src={image.url}
              alt={image.title}
              className="max-w-full max-h-[60vh] lg:max-h-[calc(95vh-200px)] object-contain rounded-lg shadow-lg"
            />
          </div>

          {/* Comments Section */}
          <div className="w-full lg:w-96 border-t lg:border-t-0 lg:border-l border-neutral-200 overflow-y-auto">
            <ImageCommentSection
              image={image}
              onCommentSubmit={onCommentSubmit}
              onLike={onLike}
              onReplySubmit={onReplySubmit}
            />
          </div>
        </div>

        {/* Bottom Images Thumbnail Strip */}
        {otherImages.length > 0 && (
          <div className="border-t border-neutral-200 p-4 bg-neutral-50">
            <h3 className="text-sm font-medium text-neutral-700 mb-3">Other Images</h3>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {otherImages.map((img) => (
                <button
                  key={img.id}
                  onClick={() => onImageSelect(img.id)}
                  className="flex-shrink-0 group relative"
                  aria-label={`View ${img.title}`}
                >
                  <div className="w-24 h-24 rounded-lg overflow-hidden border-2 border-transparent group-hover:border-neutral-400 transition-colors">
                    <img
                      src={img.url}
                      alt={img.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-200"
                    />
                  </div>
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors rounded-lg flex items-center justify-center">
                    <span className="text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity px-2 text-center truncate w-full">
                      {img.title}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
