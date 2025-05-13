const express = require('express');
const router = express.Router();
const User = require('../models/users');
const Community = require('../models/communities');
const Post = require('../models/posts');
const Comment = require('../models/comments');

// get all users admin only
router.get('/', async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// get user
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// delete user (admin)
router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    if (user.reputation >= 1000) {
      return res.status(403).json({ message: 'Cannot delete admin users' });
    }
    
    // delete all comments
    await Comment.deleteMany({ commentedBy: user.displayName });
    
    // delete posts and post comments
    const userPosts = await Post.find({ postedBy: user.displayName });
    for (const post of userPosts) {
      await Comment.deleteMany({ _id: { $in: post.commentIDs } });
    }
    await Post.deleteMany({ postedBy: user.displayName });
    
    await Community.updateMany(
      { members: user.displayName },
      { $pull: { members: user.displayName } }
    );
    const userCommunities = await Community.find({ 'members.0': user.displayName });
    for (const community of userCommunities) {
      const communityPosts = await Post.find({ communityID: community._id });
      for (const post of communityPosts) {
        await Comment.deleteMany({ _id: { $in: post.commentIDs } });
      }
      await Post.deleteMany({ communityID: community._id });

      await community.remove();
    }
    
    await user.remove();
    
    res.json({ message: 'User and associated data deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;