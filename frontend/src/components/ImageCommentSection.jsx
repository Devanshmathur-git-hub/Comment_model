import { useState } from 'react';
import { getRelativeTime } from '../utils/relativeTime';
import { currentUser } from '../data/currentUser';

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

function CommentCard({
  comment,
  depth = 0,
  onLike,
  onReplySubmit,
  replyOpenId,
  setReplyOpenId,
}) {
  const [replyText, setReplyText] = useState('');
  const isReplyOpen = replyOpenId === comment.id;
  const isNested = depth > 0;

  const handleSubmitReply = (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    onReplySubmit(comment.id, replyText.trim());
    setReplyText('');
    setReplyOpenId(null);
  };

  return (
    <div
      className={`
        flex gap-3 ${isNested ? 'ml-4 sm:ml-6 pl-4 sm:pl-5 border-l-2 border-neutral-200' : ''}
      `}
      data-comment-id={comment.id}
    >
      <Avatar user={comment.author} size={isNested ? 'sm' : 'md'} />
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="font-medium text-neutral-900">{comment.author.name}</span>
          <span className="text-neutral-500 text-sm" aria-label={`Posted ${getRelativeTime(comment.createdAt)}`}>
            {getRelativeTime(comment.createdAt)}
          </span>
        </div>
        <p className="mt-1 text-neutral-700 leading-relaxed break-words">{comment.text}</p>

        <div className="mt-2 flex items-center gap-4">
          <button
            type="button"
            onClick={() => onLike(comment.id)}
            className={`
              inline-flex items-center gap-1.5 text-sm font-medium rounded-md px-2 py-1 -ml-1
              transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-neutral-400
              ${comment.likedByCurrentUser ? 'text-red-600 hover:text-red-700' : 'text-neutral-500 hover:text-neutral-700'}
            `}
            aria-pressed={comment.likedByCurrentUser}
            aria-label={`Like (${comment.likeCount})`}
          >
            <svg
              className="w-4 h-4"
              fill={comment.likedByCurrentUser ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
              aria-hidden
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            <span>{comment.likeCount}</span>
          </button>
          <button
            type="button"
            onClick={() => setReplyOpenId(isReplyOpen ? null : comment.id)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-500 hover:text-neutral-700 rounded-md px-2 py-1 -ml-1 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-neutral-400"
            aria-expanded={isReplyOpen}
            aria-controls={isReplyOpen ? `reply-form-${comment.id}` : undefined}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
            </svg>
            Reply
          </button>
        </div>

        {isReplyOpen && (
          <form
            id={`reply-form-${comment.id}`}
            onSubmit={handleSubmitReply}
            className="mt-3 flex gap-2 items-start"
          >
            <Avatar user={currentUser} size="sm" />
            <div className="flex-1 flex gap-2 flex-col sm:flex-row sm:items-end flex-wrap">
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a reply..."
                rows={2}
                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-neutral-400 focus:border-transparent resize-y min-h-[72px]"
                aria-label="Reply text"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={!replyText.trim()}
                  className="px-4 py-2 text-sm font-medium rounded-lg bg-neutral-900 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-neutral-600 transition-colors"
                >
                  Reply
                </button>
                <button
                  type="button"
                  onClick={() => { setReplyText(''); setReplyOpenId(null); }}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-neutral-300 text-neutral-700 hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-neutral-400 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
        )}

        {comment.replies?.length > 0 && (
          <div className="mt-4 space-y-4">
            {comment.replies.map((reply) => (
              <CommentCard
                key={reply.id}
                comment={reply}
                depth={depth + 1}
                onLike={onLike}
                onReplySubmit={onReplySubmit}
                replyOpenId={replyOpenId}
                setReplyOpenId={setReplyOpenId}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ImageCommentSection({ image, onCommentSubmit, onLike, onReplySubmit }) {
  const [commentText, setCommentText] = useState('');
  const [replyOpenId, setReplyOpenId] = useState(null);

  const handleSubmitComment = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onCommentSubmit(image.id, commentText.trim());
    setCommentText('');
  };

  const handleLike = (commentId) => {
    onLike(image.id, commentId);
  };

  const handleReplySubmit = (commentId, text) => {
    onReplySubmit(image.id, commentId, text);
  };

  return (
    <div className="bg-white rounded-lg p-4 sm:p-6">
      <h3 className="text-lg font-semibold text-neutral-900 mb-4">Comments ({image.comments?.length || 0})</h3>

      <form onSubmit={handleSubmitComment} className="mb-6">
        <div className="flex gap-3">
          <Avatar user={currentUser} />
          <div className="flex-1 min-w-0">
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment..."
              rows={3}
              className="w-full rounded-xl border border-neutral-300 px-4 py-3 text-neutral-900 placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-neutral-400 focus:border-transparent shadow-sm resize-y min-h-[80px]"
              aria-label="Comment text"
            />
            <div className="mt-2 flex justify-end">
              <button
                type="submit"
                disabled={!commentText.trim()}
                className="px-4 py-2 text-sm font-medium rounded-lg bg-neutral-900 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-neutral-600 transition-colors"
              >
                Post comment
              </button>
            </div>
          </div>
        </div>
      </form>

      {image.comments && image.comments.length > 0 ? (
        <ul className="space-y-6 list-none p-0 m-0">
          {image.comments.map((comment) => (
            <li key={comment.id} className="rounded-xl bg-neutral-50 border border-neutral-200 shadow-sm p-4">
              <CommentCard
                comment={comment}
                depth={0}
                onLike={handleLike}
                onReplySubmit={handleReplySubmit}
                replyOpenId={replyOpenId}
                setReplyOpenId={setReplyOpenId}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-neutral-500 text-center py-8">No comments yet. Be the first to comment!</p>
      )}
    </div>
  );
}



