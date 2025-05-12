const mongoose = require('mongoose');

const CommentSchema = new mongoose.Schema({
  content: { type: String, required: true, maxLength: 500 },
  commentIDs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }],
  commentedBy: { type: String, required: true },
  commentedDate: { type: Date, default: Date.now },
  voteCount: { type: Number, default: 0 },
  votedBy: { type: [String], default: [] }  // displayNames
});

/* returns comments/_id */
CommentSchema.virtual('url').get(function () {
  return `comments/${this._id}`;
});

const Comment = mongoose.model('Comment', CommentSchema);
module.exports = Comment;