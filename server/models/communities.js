const mongoose = require('mongoose');

const CommunitySchema = new mongoose.Schema({
  name: { type: String, required: true, maxLength: 100 },
  description: { type: String, required: true, maxLength: 500 },
  postIDs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Post' }],
  startDate: { type: Date, default: Date.now },
  members: [{ type: String }]
});

/* returns communities/_id */
CommunitySchema.virtual('url').get(function (){
  return `communities/${this._id}`;
});

/* returns the size of the members array */
CommunitySchema.virtual('memberCount').get(function (){
  return this.members.length;
});

const Community = mongoose.model('Community', CommunitySchema);
module.exports = Community;