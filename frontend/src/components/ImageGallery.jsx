import { useState } from 'react';
import ImageModal from './ImageModal';
import { mockImages } from '../data/mockImages';
import { currentUser } from '../data/currentUser';

function Avatar({ user, size = 'sm' }) {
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

export default function ImageGallery() {
  const [images, setImages] = useState(mockImages);
  const [selectedImageId, setSelectedImageId] = useState(null);

  const selectedImage = images.find((img) => img.id === selectedImageId);

  const handleImageClick = (imageId) => {
    setSelectedImageId(imageId);
  };

  const handleCloseModal = () => {
    setSelectedImageId(null);
  };

  const handleImageSelect = (imageId) => {
    setSelectedImageId(imageId);
    // Scroll to top of modal
    setTimeout(() => {
      const modal = document.querySelector('[role="dialog"]');
      if (modal) {
        modal.scrollTop = 0;
      }
    }, 100);
  };

  const handleCommentSubmit = (imageId, commentText) => {
    const newComment = {
      id: `comment-${Date.now()}`,
      author: currentUser,
      text: commentText,
      createdAt: new Date(),
      likeCount: 0,
      likedByCurrentUser: false,
      replies: [],
    };

    setImages((prevImages) =>
      prevImages.map((img) =>
        img.id === imageId
          ? { ...img, comments: [...(img.comments || []), newComment] }
          : img
      )
    );
  };

  const handleLike = (imageId, commentId) => {
    const toggleLike = (list, targetId) =>
      list.map((c) => {
        if (c.id === targetId) {
          return {
            ...c,
            likeCount: c.likedByCurrentUser ? c.likeCount - 1 : c.likeCount + 1,
            likedByCurrentUser: !c.likedByCurrentUser,
          };
        }
        if (c.replies?.length) {
          return { ...c, replies: toggleLike(c.replies, targetId) };
        }
        return c;
      });

    setImages((prevImages) =>
      prevImages.map((img) =>
        img.id === imageId
          ? { ...img, comments: toggleLike(img.comments || [], commentId) }
          : img
      )
    );
  };

  const handleReplySubmit = (imageId, commentId, replyText) => {
    const newReply = {
      id: `reply-${Date.now()}`,
      author: currentUser,
      text: replyText,
      createdAt: new Date(),
      likeCount: 0,
      likedByCurrentUser: false,
      replies: [],
    };

    const addReplyToList = (list, targetId, reply) =>
      list.map((c) => {
        if (c.id === targetId) {
          return { ...c, replies: [...(c.replies || []), reply] };
        }
        if (c.replies?.length) {
          return { ...c, replies: addReplyToList(c.replies, targetId, reply) };
        }
        return c;
      });

    setImages((prevImages) =>
      prevImages.map((img) =>
        img.id === imageId
          ? { ...img, comments: addReplyToList(img.comments || [], commentId, newReply) }
          : img
      )
    );
  };

  return (
    <div className="min-h-screen bg-neutral-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-neutral-900 mb-8">Image Gallery</h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {images.map((image) => (
            <div
              key={image.id}
              className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-200 cursor-pointer group"
              onClick={() => handleImageClick(image.id)}
            >
              {/* Image */}
              <div className="relative aspect-video bg-neutral-200 overflow-hidden">
                <img
                  src={image.url}
                  alt={image.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity text-white font-medium">
                    Click to view & comment
                  </div>
                </div>
              </div>

              {/* Image Info */}
              <div className="p-4">
                <div className="flex items-start gap-3">
                  <Avatar user={image.uploader} />
                  <div className="flex-1 min-w-0">
                    <h2 className="font-semibold text-neutral-900 truncate">{image.title}</h2>
                    <p className="text-sm text-neutral-500">by {image.uploader.name}</p>
                  </div>
                </div>

                {/* Comment Count */}
                <div className="mt-3 flex items-center gap-2 text-sm text-neutral-600">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                    />
                  </svg>
                  <span>{image.comments?.length || 0} comment{(image.comments?.length || 0) !== 1 ? 's' : ''}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal */}
      {selectedImage && (
        <ImageModal
          image={selectedImage}
          allImages={images}
          onClose={handleCloseModal}
          onImageSelect={handleImageSelect}
          onCommentSubmit={handleCommentSubmit}
          onLike={handleLike}
          onReplySubmit={handleReplySubmit}
        />
      )}
    </div>
  );
}





