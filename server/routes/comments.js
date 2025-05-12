const express = require('express');
const User = require('../models/users');
const Comment = require('../models/comments');
const Post = require('../models/posts');

const router = express.Router();

// Add to your comments.js route file
router.get('/', async (req, res) => {
  console.log('GET /api/comments received');
  try {
    const comments = await Comment.find();
    console.log('Found comments:', comments.length);
    res.json(comments);
  } catch (err) {
    console.error('Error fetching comments:', err);
    res.status(500).json({ error: 'Failed to fetch comments' });
  }
});

router.get('/post/:commentId', async (req, res) => {
  try {
    const commentId = req.params.commentId;
    
    const directPost = await Post.findOne({ commentIDs: commentId });
    if (directPost) {
      return res.json(directPost);
    }
    
    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }
    
    const allComments = await Comment.find();
    const allPosts = await Post.find();
    
    const parentMap = {};
    
    allComments.forEach(c => {
      if (c.commentIDs && c.commentIDs.length > 0) {
        c.commentIDs.forEach(childId => {
          parentMap[childId] = c._id;
        });
      }
    });
    
    let currentId = commentId;
    const visited = new Set();
    
    while (currentId && !visited.has(currentId)) {
      visited.add(currentId);

      const postWithComment = allPosts.find(p => 
        p.commentIDs && p.commentIDs.some(cid => cid.toString() === currentId.toString())
      );
      
      if (postWithComment) {
        return res.json(postWithComment);
      }
      
      currentId = parentMap[currentId];
    }
    
    res.status(404).json({ error: 'No post found for this comment' });
  } catch (err) {
    console.error('Error finding post for comment:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', async (req, res) => {
  try{
    const{
      content,
      parentType,
      parentID,
      username
    } = req.body;
    const commentedBy = req.session?.displayName || username;
    if(!content || !commentedBy || !parentType || !parentID){
      return res.status(400).json({ error: 'Missing required fields' });
    }
    // creates a comment
    const newComment = await Comment.create({
      content,
      commentedBy,
      commentedDate: new Date(),
      commentIDs: []
    });
    if(parentType === 'post'){
      await Post.findByIdAndUpdate(parentID, {
        $push: { commentIDs: newComment._id }
      });
    } 
    else if(parentType === 'comment'){
      await Comment.findByIdAndUpdate(parentID, {
        $push: { commentIDs: newComment._id }
      });
    } 
    else{
      return res.status(400).json({ error: 'Invalid parentType' });
    }
    res.status(201).json(newComment);
  } 
  catch (err){
    console.error(err);
    res.status(500).json({ error: 'Failed to create comment' });
  }
});

router.put('/:id/vote', async (req, res) => {
  const { voter, type } = req.body;

  if (!voter || !['upvote', 'downvote'].includes(type)) {
    return res.status(400).json({ error: 'Invalid vote request' });
  }

  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ error: 'Comment not found' });

    if (comment.votedBy.includes(voter)) {
      return res.status(403).json({ error: 'You already voted on this comment' });
    }

    const voterUser = await User.findOne({ displayName: voter });
    const commenter = await User.findOne({ displayName: comment.commentedBy });

    if (!voterUser || voterUser.reputation < 50) {
      return res.status(403).json({ error: 'Not allowed to vote' });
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

    comment.voteCount += voteChange;
    comment.votedBy.push(voter);
    await comment.save();

    if (commenter) {
      commenter.reputation += repChange;
      await commenter.save();
    }

    res.json({ message: 'Vote recorded', voteCount: comment.voteCount });
  } catch (err) {
    console.error('Error processing comment vote:', err);
    res.status(500).json({ error: 'Failed to vote on comment' });
  }
});
module.exports = router;