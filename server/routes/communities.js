const express = require('express');
const Community = require('../models/communities');

const router = express.Router();

// returns all communities
router.get('/', async (req, res) => {
  try {
    const communities = await Community.find();
    res.json(communities);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch communities' });
  }
});

// creates a new community
router.post('/', async (req, res) => {
  try {
    const { name, description } = req.body;
    const username = req.session?.displayName || req.body.username;

    if (!name || !description || !username) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // enforce unique community name
    const existing = await Community.findOne({ name });
    if (existing) {
      return res.status(409).json({ error: 'Community name already exists' });
    }

    const newCommunity = await Community.create({
      name,
      description,
      members: [username],
      postIDs: [],
      startDate: new Date()
    });

    res.status(201).json(newCommunity);
  } catch (err) {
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

    if (community.members.includes(username)) {
      return res.status(400).json({ error: 'User is already a member of this community' });
    }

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

    const memberIndex = community.members.indexOf(username);
    if (memberIndex === -1) {
      return res.status(400).json({ error: 'User is not a member of this community' });
    }

    community.members.splice(memberIndex, 1);
    await community.save();

    res.json(community);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to leave community' });
  }
});

module.exports = router;
