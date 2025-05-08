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
module.exports = router;