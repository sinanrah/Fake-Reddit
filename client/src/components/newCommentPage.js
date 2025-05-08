import React, { useState } from 'react';
import axios from 'axios';
import '../stylesheets/index.css';

export function NewCommentPage({ parentInfo, comments, setComments, posts, setPosts, setView, setSelectedPost }) {
  const [content, setContent] = useState('');
  const [username, setUsername] = useState('');
  
  const [contentError, setContentError] = useState('');
  const [usernameError, setUsernameError] = useState('');
  
  const validateHyperlinks = (text) => {
    const linkPattern = /\[(.*?)]\((.*?)\)/g;
    let match;
    let isValid = true;
    let errorMessage = '';

    while ((match = linkPattern.exec(text)) !== null) {
      const linkText = match[1];
      const linkUrl = match[2];
      
      if (!linkText.trim()) {
        isValid = false;
        errorMessage = 'Hyperlink text cannot be empty';
        break;
      }
      
      if (!linkUrl.trim()) {
        isValid = false;
        errorMessage = 'Hyperlink URL cannot be empty';
        break;
      }
      
      if (!(linkUrl.trim().startsWith('http://') || linkUrl.trim().startsWith('https://'))) {
        isValid = false;
        errorMessage = 'Hyperlink URL must start with http:// or https://';
        break;
      }
    }
  
    return { isValid, errorMessage };
  };
  
  // state - update parent comment
  const updateParentComment = (parentId, newCommentId) => {
    const updatedComments = comments.map(comment => {
      if (comment._id === parentId) {
        return {
          ...comment,
          commentIDs: [...(comment.commentIDs || []), newCommentId]
        };
      }
      return comment;
    });
    
    setComments(updatedComments);
  };

  const handleSubmit = async () => {
    setContentError('');
    setUsernameError('');
    let isValid = true;
    
    if (!content) {
      setContentError('Comment content is required');
      isValid = false;
    } else if (content.length > 500) {
      setContentError('Comment cannot exceed 500 characters');
      isValid = false;
    } else {
      const { isValid: areLinksValid, errorMessage } = validateHyperlinks(content);
      if (!areLinksValid) {
        setContentError(errorMessage);
        isValid = false;
      }
    }
    
    if (!username) {
      setUsernameError('Username is required');
      isValid = false;
    }
  
    if (isValid) {
      try {
        const commentResponse = await axios.post('http://localhost:8000/api/comments', {
          content,
          commentedBy: username,
          parentType: parentInfo.parentType,
          parentID: parentInfo.parentID
        });
        
        const newComment = commentResponse.data;
        
        setComments([...comments, newComment]);
        
        // direct
        if (parentInfo.parentType === 'post') {
          const post = posts.find(p => p._id === parentInfo.parentID);
          if (post) {
            const updatedPost = {
              ...post,
              commentIDs: [...(post.commentIDs || []), newComment._id]
            };
            
            setPosts(posts.map(p => p._id === post._id ? updatedPost : p));
            setSelectedPost(updatedPost);
            setView('post');
          }
        } 
        // reply
        else if (parentInfo.parentType === 'comment') {
          // Update parent comment
          updateParentComment(parentInfo.parentID, newComment._id);
          
          try {
            const postResponse = await axios.get(`http://localhost:8000/api/comments/post/${parentInfo.parentID}`);
            if (postResponse.data) {
              const post = postResponse.data;
        
              const [commentsResponse, postsResponse] = await Promise.all([
                axios.get('http://localhost:8000/api/comments'),
                axios.get('http://localhost:8000/api/posts')
              ]);
              
              setComments(commentsResponse.data);
              setPosts(postsResponse.data);
              
              const updatedPost = postsResponse.data.find(p => p._id === post._id);
              if (updatedPost) {
                setSelectedPost(updatedPost);
                setView('post');
              } else {
                setSelectedPost(post);
                setView('post');
              }
            } else {
              console.error('Could not find post for comment');
              setView('home');
            }
          } catch (error) {
            console.error('Error finding post for comment:', error);
            setView('home');
          }
        }
      } catch (error) {
        console.error('Error creating comment:', error);
        setContentError('Failed to create comment. Please try again.');
      }
    }
  };
  
  const isReply = parentInfo && parentInfo.parentType === 'comment';

  return (
    <div className="new-comment-page">
      <h2>Add a {isReply ? 'Reply' : 'Comment'}</h2>
  
      {/* Comment content input */}
      <div className="form-group">
        <label htmlFor="comment-content">
          Comment: <span className="required">*</span>
        </label>
        <textarea
          id="comment-content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength="500"
        />
        <div>
          <small>
            You can add hyperlinks using: [link text](http://example.com)
          </small>
        </div>
        {contentError && <div className="error-message">{contentError}</div>}
      </div>
  
      {/* Username input */}
      <div className="form-group">
        <label htmlFor="username">
          Username: <span className="required">*</span>
        </label>
        <input
          type="text"
          id="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        {usernameError && <div className="error-message">{usernameError}</div>}
      </div>
    
      {/* Submit button */}
      <button id="submit-comment-btn" onClick={handleSubmit}>
        Submit Comment
      </button>
    </div>
  );
}