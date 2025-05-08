const express = require('express');
const Post = require('../models/posts');
const Community = require('../models/communities');

const router = express.Router();

// GET /api/posts - fetch all posts
router.get('/', async (req, res) => {
  try {
    const posts = await Post.find();
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch posts' });
  }
});

// POST /api/posts - create a new post
router.post('/', async (req, res) => {
  try {
    const {
      title,
      content,
      postedBy,
      communityID,
      linkFlairID
    } = req.body;

    if (!title || !content || !postedBy || !communityID) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const newPost = await Post.create({
      title,
      content,
      postedBy,
      communityID,
      linkFlairID: linkFlairID || null,
      postedDate: new Date(),
      commentIDs: [],
      views: 0
    });

    // update the community to include this post ID
    await Community.findByIdAndUpdate(
      communityID,
      { $push: { postIDs: newPost._id } }
    );

    res.status(201).json(newPost);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create post' });
  }
});

// PUT /api/posts/:id/increment-view - increment view count
router.put('/:id/increment-view', async (req, res) => {
  try {
    const post = await Post.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    );

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    res.json({ message: 'View count incremented', post });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to increment view count' });
  }
});

// GET /api/posts/:id - fetch a single post by ID
router.get('/:id', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    res.json(post);
  } catch (err) {
    console.error('Error fetching post:', err);
    res.status(500).json({ error: 'Failed to fetch post' });
  }
});

module.exports = router;