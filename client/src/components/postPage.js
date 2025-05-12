import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { formatTimestamp } from './formatTimestamp.js';
import '../stylesheets/index.css';
import { renderWithHyperlinks} from './formatHyperlinks.js';

export function PostPage({ selectedPost, comments, communities, linkFlairs, setView, user }) {
  const [viewIncremented, setViewIncremented] = useState(false);
  const [localComments, setLocalComments] = useState([]);
  const [error, setError] = useState(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [voteCount, setVoteCount] = useState(selectedPost.voteCount || 0);
  const [voteError, setVoteError] = useState(null);

  const isGuest = !user;
  const canVote = user && user.reputation >= 50 && !hasVoted;

  useEffect(() => {
    axios.get('http://localhost:8000/api/comments')
      .then(response => setLocalComments(response.data))
      .catch(error => {
        console.error('Error fetching comments:', error);
        setError("Unable to load comments. Please try again later.");
      });
  }, [selectedPost]);

  useEffect(() => {
    if (selectedPost && !viewIncremented) {
      axios.put(`http://localhost:8000/api/posts/${selectedPost._id}/increment-view`)
        .then(() => setViewIncremented(true))
        .catch(error => {
          console.error('Error incrementing view count:', error);
          setError("Error loading this post. Please try again later.");
        });
    }
  }, [selectedPost, viewIncremented]);

  useEffect(() => {
    if (user && selectedPost?.votedBy?.includes(user.displayName)) {
      setHasVoted(true);
    } else {
      setHasVoted(false);
    }
  }, [user, selectedPost]);

  const handleVote = async (type) => {
    try {
      await axios.put(`http://localhost:8000/api/posts/${selectedPost._id}/vote`, {
        voter: user.displayName,
        type
      });

      const updatedPost = await axios.get(`http://localhost:8000/api/posts/${selectedPost._id}`);
      setVoteCount(updatedPost.data.voteCount);
      setHasVoted(true);
      selectedPost.votedBy = updatedPost.data.votedBy;
    } catch (err) {
      console.error("Voting error:", err.response?.data || err.message);
      setVoteError(err.response?.data?.error || 'Voting failed. Please try again later.');
    }
  };

  const handleCommentVote = async (commentId, type) => {
    try {
      const res = await axios.put(`http://localhost:8000/api/comments/${commentId}/vote`, {
        voter: user.displayName,
        type
      });

      const updatedComments = localComments.map(c =>
        c._id === commentId ? { ...c, voteCount: res.data.voteCount, votedBy: [...(c.votedBy || []), user.displayName] } : c
      );
      setLocalComments(updatedComments);
    } catch (err) {
      console.error('Error voting on comment:', err.response?.data || err.message);
      setVoteError(err.response?.data?.error || 'Unable to vote on this comment.');
    }
  };

  if (!selectedPost) return null;

  if (error) {
    return (
      <div className="error-message">
        <p>{error}</p>
        <button onClick={() => setView('welcome')}>Back to Welcome Page</button>
      </div>
    );
  }

  if (voteError) {
    return (
      <div className="error-message">
        <p>{voteError}</p>
        <button onClick={() => setView('welcome')}>Back to Welcome Page</button>
      </div>
    );
  }

  const community = communities.find(c => c.postIDs && c.postIDs.includes(selectedPost._id));
  const flair = selectedPost.linkFlairID ? linkFlairs.find(f => f._id === selectedPost.linkFlairID) : null;
  const commentsToUse = localComments.length > 0 ? localComments : comments;

  const directComments = commentsToUse
    .filter(comment => selectedPost.commentIDs && selectedPost.commentIDs.includes(comment._id))
    .sort((a, b) => new Date(b.commentedDate) - new Date(a.commentedDate));

  const renderComment = (comment, depth = 0) => {
    if (!comment) return null;

    const replies = commentsToUse
      .filter(reply => comment.commentIDs && comment.commentIDs.includes(reply._id))
      .sort((a, b) => new Date(b.commentedDate) - new Date(a.commentedDate));

    return (
      <div 
        key={comment._id} 
        className="comment" 
        style={{ marginLeft: `${depth * 20}px` }}
      >
        <div className="comment-meta">
          <span className="comment-user">{comment.commentedBy}</span> | 
          <span className="comment-time">{formatTimestamp(new Date(comment.commentedDate))}</span>
        </div>
        <div className="comment-content">{renderWithHyperlinks(comment.content)}</div>
        <p className="comment-votes">Votes: {comment.voteCount ?? 0}</p>

        {user && user.reputation >= 50 && !(comment.votedBy || []).includes(user.displayName) ? (
          <div className="comment-vote-buttons">
            <button onClick={() => handleCommentVote(comment._id, 'upvote')}>▲</button>
            <button onClick={() => handleCommentVote(comment._id, 'downvote')}>▼</button>
          </div>
        ) : user && (comment.votedBy || []).includes(user.displayName) ? (
          <p className="already-voted-msg">You already voted</p>
        ) : null}

        {!isGuest && (
          <button 
            className="reply-btn" 
            onClick={() => setView('newComment', { parentType: 'comment', parentID: comment._id })}
          >
            Reply
          </button>
        )}

        {replies.map(reply => renderComment(reply, depth + 1))}
      </div>
    );
  };

  const countTotalComments = (commentIDs = []) => {
    let count = 0;
    function countNestedComments(ids) {
      if (!ids || ids.length === 0) return;
      count += ids.length;
      for (const id of ids) {
        const comment = comments.find(c => c._id === id);
        if (comment && comment.commentIDs && comment.commentIDs.length > 0) {
          countNestedComments(comment.commentIDs);
        }
      }
    }
    countNestedComments(commentIDs);
    return count;
  };

  return (
    <div className='post-page' style={{ overflowY: 'visible' }}>      
      <div className='post-header'>
        <div className='post-meta'>
          <span className='community-name'>{community ? community.name : "Unknown"}</span> | 
          <span className="post-time">{formatTimestamp(new Date(selectedPost.postedDate))}</span>
        </div>
        <div className="post-author">Posted by: {selectedPost.postedBy}</div>
        <h1 className="post-title">{selectedPost.title}</h1>
        {flair && <div className="post-flair">{flair.content}</div>}
        <div className="post-content">{renderWithHyperlinks(selectedPost.content)}</div>
        <div className="post-info">
          <span className="post-views">Views: {selectedPost.views}</span>
          <span className="post-comments">Comments: {countTotalComments(selectedPost.commentIDs)}</span>
          <span className="post-votes">Votes: {voteCount}</span>
        </div>
        {hasVoted ? (
          <div className="already-voted-msg">You already voted</div>
        ) : canVote && (
          <div className="post-vote-buttons">
            <button onClick={() => handleVote('upvote')}>▲</button>
            <button onClick={() => handleVote('downvote')}>▼</button>
          </div>
        )}
        {!isGuest && (
          <button 
            className="add-comment-btn"
            onClick={() => setView('newComment', { parentType: 'post', parentID: selectedPost._id })}
          >
            Add a comment
          </button>
        )}
      </div>
      <hr className="comment-divider" />
      <div className="comments-section">
        {directComments.length > 0 ? (
          directComments.map(comment => renderComment(comment))
        ) : (
          <p>No comments yet. Be the first to comment!</p>
        )}
      </div>
    </div>
  );
}
