import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { formatTimestamp } from './formatTimestamp.js';
import '../stylesheets/index.css';
import { renderWithHyperlinks } from './formatHyperlinks.js';

export function PostPage({ selectedPost, comments, communities, linkFlairs, setView }) {
  const [viewIncremented, setViewIncremented] = useState(false);
  const [localComments, setLocalComments] = useState([]);
  
  // fetch all new comments
  useEffect(() => {
    axios.get('http://localhost:8000/api/comments')
      .then(response => setLocalComments(response.data))
      .catch(error => console.error('Error fetching comments:', error));
  }, [selectedPost]);
  
  // increment view count
  useEffect(() => {
    if (selectedPost && !viewIncremented) {
      axios.put(`http://localhost:8000/api/posts/${selectedPost._id}/increment-view`)
        .then(() => setViewIncremented(true))
        .catch(error => console.error('Error incrementing view count:', error));
    }
  }, [selectedPost, viewIncremented]);

  if (!selectedPost) return null;

  const community = communities.find(c => c.postIDs && c.postIDs.includes(selectedPost._id));
  
  const flair = selectedPost.linkFlairID ? linkFlairs.find(f => f._id === selectedPost.linkFlairID) : null;

  const commentsToUse = localComments.length > 0 ? localComments : comments;
  
  const directComments = commentsToUse
    .filter(comment => selectedPost.commentIDs && selectedPost.commentIDs.includes(comment._id))
    .sort((a, b) => new Date(b.commentedDate) - new Date(a.commentedDate)); // newest first

  const renderComment = (comment, depth = 0) => {
    if (!comment) return null;

    const replies = commentsToUse
      .filter(reply => comment.commentIDs && comment.commentIDs.includes(reply._id))
      .sort((a, b) => new Date(b.commentedDate) - new Date(a.commentedDate)); // newest first
  
    return (
      <div 
        key={comment._id} 
        className="comment" 
        style={{ marginLeft: `${depth * 20}px` }} // indent based on depth
      >
        <div className="comment-meta">
          <span className="comment-user">{comment.commentedBy}</span> | 
          <span className="comment-time">{formatTimestamp(new Date(comment.commentedDate))}</span>
        </div>
        <div className="comment-content">{renderWithHyperlinks(comment.content)}</div>
        <button 
          className="reply-btn" 
          onClick={() => setView('newComment', { parentType: 'comment', parentID: comment._id })}
        >
          Reply
        </button>
    
        {/* Render nested replies */}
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
        {/* Community name and timestamp */}
        <div className='post-meta'>
          <span className='community-name'>{community ? community.name : "Unknown"}</span> | 
          <span className="post-time">{formatTimestamp(new Date(selectedPost.postedDate))}</span>
        </div>

        {/* Post author */}
        <div className="post-author">Posted by: {selectedPost.postedBy}</div>
    
        {/* Post title */}
        <h1 className="post-title">{selectedPost.title}</h1>
    
        {/* Post flair if exists */}
        {flair && <div className="post-flair">{flair.content}</div>}
    
        {/* Post content */}        
        <div className="post-content">{renderWithHyperlinks(selectedPost.content)}</div>

        {/* Post metadata */}
        <div className="post-info">
          <span className="post-views">Views: {selectedPost.views}</span>
          <span className="post-comments">Comments: {countTotalComments(selectedPost.commentIDs)}</span>
        </div>

        {/* Add comment button */}
        <button 
          className="add-comment-btn"
          onClick={() => setView('newComment', { parentType: 'post', parentID: selectedPost._id })}
        >
          Add a comment
        </button>
      </div>

      {/* Divider between post and comments */}
      <hr className="comment-divider" />

      {/* Comments section */}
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