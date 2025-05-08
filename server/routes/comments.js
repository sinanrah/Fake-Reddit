const express = require('express');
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
      commentedBy,
      parentType,
      parentID
    } = req.body;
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
module.exports = router;