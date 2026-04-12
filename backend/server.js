import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;

// In-memory store (replace with DB in production)
const images = [
  {
    id: '1',
    url: 'https://insightfultechnologies.com/wp-content/uploads/2025/03/1-1.png',
    title: 'CEO',
    uploader: { id: 'u1', name: 'Vikas Pandey', avatarUrl: null },
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    comments: [],
  },
  {
    id: '2',
    url: 'https://insightfultechnologies.com/wp-content/uploads/2025/03/2-1.png',
    title: 'Co-founder & COO',
    uploader: { id: 'u2', name: 'Amit Gautam', avatarUrl: null },
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    comments: [],
  },
  {
    id: '3',
    url: 'https://insightfultechnologies.com/wp-content/uploads/2025/03/3.png',
    title: 'VP - Solutions Architect',
    uploader: { id: 'u3', name: 'Amrit Kalash', avatarUrl: null },
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    comments: [],
  },
  {
    id: '4',
    url: 'https://insightfultechnologies.com/wp-content/uploads/2025/03/6-1.png',
    title: 'Technical Head',
    uploader: { id: 'u4', name: 'Prakhar Agrawal', avatarUrl: null },
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    comments: [],
  },
  {
    id: '5',
    url: 'https://insightfultechnologies.com/wp-content/uploads/2025/03/4-1.png',
    title: 'VP - Customer Success',
    uploader: { id: 'u5', name: 'Harsh Saini', avatarUrl: null },
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    comments: [],
  },
  
  {
    
    id: '6',
    url: 'https://insightfultechnologies.com/wp-content/uploads/2025/03/5-1.png',
    title: 'Manager',
    uploader: { id: 'u6', name: 'Pankaj Pandey', avatarUrl: null },
    createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    comments: [],
  },
];

const defaultAuthor = { id: 'current', name: 'You', avatarUrl: null };

function findCommentNodeById(list, id) {
  for (const c of list) {
    if (c.id === id) return c;
    if (c.replies?.length) {
      const found = findCommentNodeById(c.replies, id);
      if (found) return found;
    }
  }
  return null;
}

function getImageOr404(res, imageId) {
  const image = images.find((img) => img.id === imageId);
  if (!image) {
    res.status(404).json({ error: 'Image not found' });
    return null;
  }
  if (!image.comments) image.comments = [];
  return image;
}

app.get('/health', (req, res) => {
  res.json({ ok: true });
});

// GET /api/images – list images (without heavy comment trees)
app.get('/api/images', (req, res) => {
  res.json(
    images.map((img) => ({
      id: img.id,
      url: img.url,
      title: img.title,
      uploader: img.uploader,
      createdAt: img.createdAt,
      commentCount: img.comments?.length || 0,
    })),
  );
});

// GET /api/images/:id – fetch one image including comments
app.get('/api/images/:id', (req, res) => {
  const image = getImageOr404(res, req.params.id);
  if (!image) return;
  res.json(image);
});

// POST /api/images/:id/comments – add top-level comment
app.post('/api/images/:id/comments', (req, res) => {
  const image = getImageOr404(res, req.params.id);
  if (!image) return;

  const { author, text } = req.body || {};
  if (!text?.trim()) return res.status(400).json({ error: 'Comment text is required' });

  const newComment = {
    id: `c-${Date.now()}`,
    author: author || defaultAuthor,
    text: text.trim(),
    createdAt: new Date().toISOString(),
    likeCount: 0,
    likedByCurrentUser: false,
    replies: [],
  };

  image.comments.unshift(newComment);
  res.status(201).json(newComment);
});

// POST /api/images/:id/comments/:commentId/replies – reply to any comment (nested)
app.post('/api/images/:id/comments/:commentId/replies', (req, res) => {
  const image = getImageOr404(res, req.params.id);
  if (!image) return;

  const { author, text } = req.body || {};
  if (!text?.trim()) return res.status(400).json({ error: 'Reply text is required' });

  const parent = findCommentNodeById(image.comments, req.params.commentId);
  if (!parent) return res.status(404).json({ error: 'Comment not found' });
  if (!parent.replies) parent.replies = [];

  const newReply = {
    id: `r-${Date.now()}`,
    author: author || defaultAuthor,
    text: text.trim(),
    createdAt: new Date().toISOString(),
    likeCount: 0,
    likedByCurrentUser: false,
    replies: [],
  };

  parent.replies.push(newReply);
  res.status(201).json(newReply);
});

// PATCH /api/images/:id/comments/:commentId/like – toggle like on any nested comment id
app.patch('/api/images/:id/comments/:commentId/like', (req, res) => {
  const image = getImageOr404(res, req.params.id);
  if (!image) return;

  const target = findCommentNodeById(image.comments, req.params.commentId);
  if (!target) return res.status(404).json({ error: 'Comment not found' });

  target.likedByCurrentUser = !target.likedByCurrentUser;
  target.likeCount += target.likedByCurrentUser ? 1 : -1;
  res.json(target);
});

// Back-compat: previous demo endpoints (operate on first image)
const comments = images[0].comments;

// GET /api/comments – list all comments
app.get('/api/comments', (req, res) => {
  res.json(comments);
});

// POST /api/comments – add top-level comment
app.post('/api/comments', (req, res) => {
  const { author, text } = req.body;
  if (!text?.trim()) {
    return res.status(400).json({ error: 'Comment text is required' });
  }
  const newComment = {
    id: `c-${Date.now()}`,
    author: author || defaultAuthor,
    text: text.trim(),
    createdAt: new Date().toISOString(),
    likeCount: 0,
    likedByCurrentUser: false,
    replies: [],
  };
  comments.unshift(newComment);
  res.status(201).json(newComment);
});

// POST /api/comments/:id/replies – add reply to a comment (by top-level or nested id)
function findCommentById(list, id) {
  for (const c of list) {
    if (c.id === id) return { comment: c, parentList: list };
    if (c.replies?.length) {
      const found = findCommentById(c.replies, id);
      if (found) return found;
    }
  }
  return null;
}

app.post('/api/comments/:id/replies', (req, res) => {
  const { id } = req.params;
  const { author, text } = req.body;
  if (!text?.trim()) {
    return res.status(400).json({ error: 'Reply text is required' });
  }
  const found = findCommentById(comments, id);
  if (!found) {
    return res.status(404).json({ error: 'Comment not found' });
  }
  const { comment, parentList } = found;
  if (!comment.replies) comment.replies = [];
  const newReply = {
    id: `r-${Date.now()}`,
    author: author || defaultAuthor,
    text: text.trim(),
    createdAt: new Date().toISOString(),
    likeCount: 0,
    likedByCurrentUser: false,
    replies: [],
  };
  comment.replies.push(newReply);
  res.status(201).json(newReply);
});

// PATCH /api/comments/:id/like – toggle like
app.patch('/api/comments/:id/like', (req, res) => {
  const { id } = req.params;
  const found = findCommentById(comments, id);
  if (!found) {
    return res.status(404).json({ error: 'Comment not found' });
  }
  const { comment } = found;
  comment.likedByCurrentUser = !comment.likedByCurrentUser;
  comment.likeCount += comment.likedByCurrentUser ? 1 : -1;
  res.json(comment);
});

app.listen(PORT, () => {
  console.log(`API running at http://localhost:${PORT}`);
});










