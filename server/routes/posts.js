const express = require('express');
const Post = require('../models/posts');
const Community = require('../models/communities');
const User = require('../models/users');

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
      communityID,
      linkFlairID,
      username
    } = req.body;

    const postedBy = req.session?.displayName || username;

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
      views: 0,
      voteCount: 0,
      votedBy: []
    });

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

// PUT /api/posts/:id/vote - vote on a post
router.put('/:id/vote', async (req, res) => {
  const { voter, type } = req.body; // 'upvote' or 'downvote'

  if (!voter || !['upvote', 'downvote'].includes(type)) {
    return res.status(400).json({ error: 'Invalid request' });
  }

  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    if (post.votedBy.includes(voter)) {
      return res.status(403).json({ error: 'You have already voted on this post' });
    }

    const poster = await User.findOne({ displayName: post.postedBy });
    const voterUser = await User.findOne({ displayName: voter });

    if (!voterUser || voterUser.reputation < 50) {
      return res.status(403).json({ error: 'Not allowed to vote (reputation too low or user not found)' });
    }

    let voteChange = 0;
    let repChange = 0;

    if (type === 'upvote') {
      voteChange = 1;
      repChange = 5;
    } else if (type === 'downvote') {
      voteChange = -1;
      repChange = -10;
    }

    post.voteCount += voteChange;
    post.votedBy.push(voter);
    await post.save();

    if (poster) {
      poster.reputation += repChange;
      await poster.save();
    }

    res.json({ message: 'Vote recorded', voteCount: post.voteCount });
  } catch (err) {
    console.error('Error processing vote:', err);
    res.status(500).json({ error: 'Failed to process vote' });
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