const mongoose = require('mongoose');

const LinkFlairSchema = new mongoose.Schema({
  content: { type: String, required: true, maxLength: 30 }
});

/* returns linkFlairs/_id */
LinkFlairSchema.virtual('url').get(function () {
  return `linkFlairs/${this._id}`;
});

const LinkFlair = mongoose.model('LinkFlair', LinkFlairSchema);
module.exports = LinkFlair;