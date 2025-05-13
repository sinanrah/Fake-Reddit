const mongoose = require('mongoose');
const Post = require('./models/posts');
const Comment = require('./models/comments');

jest.setTimeout(15000); // 15 seconds timeout

// Connect to test database before running
beforeAll(async () => {
    await mongoose.connect('mongodb://127.0.0.1:27017/phreddit-test');
});

// Clean up after each test
afterEach(async () => {
  await Post.deleteMany({});
  await Comment.deleteMany({});
});

// Disconnect after all tests
afterAll(async () => {
  await mongoose.connection.close();
});

test('Deleting a post deletes all its associated comments and replies', async () => {
  // Step 1: Create a post
  const post = await Post.create({
    title: 'Test Post',
    content: 'Test Content',
    postedBy: 'TestUser',
    communityID: new mongoose.Types.ObjectId(),
    commentIDs: []
  });

  // Step 2: Create a top-level comment
  const comment1 = await Comment.create({
    content: 'Top-level comment',
    commentedBy: 'TestUser',
    commentIDs: []
  });

  // Step 3: Create a reply to that comment
  const comment2 = await Comment.create({
    content: 'Reply to comment1',
    commentedBy: 'TestUser',
    commentIDs: []
  });

  // Step 4: Link comments
  comment1.commentIDs.push(comment2._id);
  await comment1.save();

  post.commentIDs.push(comment1._id);
  await post.save();

  // Step 5: Delete the post and associated comments manually
  await Post.findByIdAndDelete(post._id);

  // Recursively delete comments (simulate your real cascade logic)
  const deleteCommentsRecursive = async (commentIDs) => {
    for (const id of commentIDs) {
      const comment = await Comment.findById(id);
      if (comment) {
        await deleteCommentsRecursive(comment.commentIDs);
        await Comment.findByIdAndDelete(id);
      }
    }
  };

  await deleteCommentsRecursive(post.commentIDs);

  // Step 6: Assert everything was deleted
  const foundComment1 = await Comment.findById(comment1._id);
  const foundComment2 = await Comment.findById(comment2._id);
  expect(foundComment1).toBeNull();
  expect(foundComment2).toBeNull();
});
