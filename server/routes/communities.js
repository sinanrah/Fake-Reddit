const express = require('express');
const Community = require('../models/communities');

const router = express.Router();

// returns all communities
router.get('/', async (req, res) =>{
  try{
    const communities = await Community.find();
    res.json(communities);
  }
  catch (err){
    res.status(500).json({ error: 'Failed to fetch communities' });
  }
});

// creates a new community
router.post('/', async (req, res) => {
    try{
      const{ name, description, members } = req.body;
  
      if(!name || !description || !members || !members.length){
        return res.status(400).json({ error: 'Missing required fields' });
      }
      const newCommunity = await Community.create({
        name,
        description,
        members,
        postIDs: [],
        startDate: new Date()
      });
      res.status(201).json(newCommunity);
    }
    catch(err){
      console.error(err);
      res.status(500).json({ error: 'Failed to create community' });
    }
  });

// join
router.put('/:id/join', async (req, res) => {
  try {
    const { username } = req.body;
    
    if (!username) {
      return res.status(400).json({ error: 'Username is required' });
    }
    
    const community = await Community.findById(req.params.id);
    
    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }
    
    // check if user is already a member
    if (community.members.includes(username)) {
      return res.status(400).json({ error: 'User is already a member of this community' });
    }
    
    // add user to members
    community.members.push(username);
    await community.save();
    
    res.json(community);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to join community' });
  }
});

// leave
router.put('/:id/leave', async (req, res) => {
  try {
    const { username } = req.body;
    
    if (!username) {
      return res.status(400).json({ error: 'Username is required' });
    }
    
    const community = await Community.findById(req.params.id);
    
    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }
    
    // check if user is member
    const memberIndex = community.members.indexOf(username);
    if (memberIndex === -1) {
      return res.status(400).json({ error: 'User is not a member of this community' });
    }
    
    // remove user from members
    community.members.splice(memberIndex, 1);
    await community.save();
    
    res.json(community);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to leave community' });
  }
});

module.exports = router;