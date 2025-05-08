const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const communityRoutes = require('./routes/communities');
const postRoutes = require('./routes/posts');
const commentRoutes = require('./routes/comments');
const linkFlairRoutes = require('./routes/linkflairs');


const app = express();
const PORT = 8000;
const DB_URL = 'mongodb://127.0.0.1:27017/phreddit';

app.use(cors());
app.use(express.json());
app.use('/api/communities', communityRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/linkflairs', linkFlairRoutes);

mongoose.connect(DB_URL)
  .then(() => console.log("Connected to MongoDB"))
  .catch(err => console.error("MongoDB connection error:", err));

app.get("/", (req, res) => {
  console.log("GET request received at '/'");
  res.send("Hello Phreddit!");
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});