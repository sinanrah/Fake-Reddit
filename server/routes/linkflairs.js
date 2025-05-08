const express = require('express');
const LinkFlair = require('../models/linkflairs');

const router = express.Router();

// returns all flairs
router.get('/', async (req, res) =>{
  try{
    const flairs = await LinkFlair.find();
    res.json(flairs);
  }
  catch (err){
    res.status(500).json({ error: 'Failed to fetch link flairs' });
  }
});

// creates a new flair
router.post('/', async (req, res) =>{
  try{
    const { content } = req.body;

    if(!content || content.length > 30){
      return res.status(400).json({ error: 'Invalid flair content' });
    }
    const newFlair = await LinkFlair.create({ content });
    res.status(201).json(newFlair);
  }
  catch (err){
    res.status(500).json({ error: 'Failed to create flair' });
  }
});
module.exports = router;