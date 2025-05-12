const mongoose = require('mongoose');

const PostSchema = new mongoose.Schema({
  title: { type: String, required: true, maxLength: 100 },
  content: { type: String, required: true },
  linkFlairID: { type: mongoose.Schema.Types.ObjectId, ref: 'LinkFlair', default: null },
  postedBy: { type: String, required: true },
  postedDate: { type: Date, default: Date.now },
  commentIDs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }],
  views: { type: Number, default: 0 },
  communityID: { type: mongoose.Schema.Types.ObjectId, ref: 'Community' },
  voteCount: { type: Number, default: 0 },
  votedBy: { type: [String], default: [] }
});

/* returns posts/_id */
PostSchema.virtual('url').get(function () {
  return `posts/${this._id}`;
});

const Post = mongoose.model('Post', PostSchema);
module.exports = Post;