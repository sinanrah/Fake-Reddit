import React, { useState } from 'react';
import axios from 'axios';
import '../stylesheets/index.css';

export function NewPostPage({ setView, communities, setPosts, posts, linkFlairs, setLinkFlairs }) {
  const [communityID, setCommunityID] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [username, setUsername] = useState('');
  const [selectedFlair, setSelectedFlair] = useState('');
  const [newFlair, setNewFlair] = useState('');
  
  const [communityError, setCommunityError] = useState('');
  const [titleError, setTitleError] = useState('');
  const [contentError, setContentError] = useState('');
  const [usernameError, setUsernameError] = useState('');
  const [flairError, setFlairError] = useState('');
  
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
  
  const handleSubmit = async () => {
    setCommunityError('');
    setTitleError('');
    setContentError('');
    setUsernameError('');
    setFlairError('');
  
    let isValid = true;
  
    if (!communityID) {
      setCommunityError('Community selection is required');
      isValid = false;
    }
  
    if (!title) {
      setTitleError('Post title is required');
      isValid = false;
    } else if (title.length > 100) {
      setTitleError('Post title cannot exceed 100 characters');
      isValid = false;
    }
  
    if (!content) {
      setContentError('Post content is required');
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
  
    if (selectedFlair && newFlair) {
      setFlairError('Please select an existing flair OR create a new one, not both');
      isValid = false;
    } else if (newFlair && newFlair.length > 30) {
      setFlairError('New flair cannot exceed 30 characters');
      isValid = false;
    }
    
    if (isValid) {
      try {
        let flairID = selectedFlair;
        
        // If the user is creating a new flair
        if (newFlair && !selectedFlair) {
          const flairResponse = await axios.post('http://localhost:8000/api/linkflairs', {
            content: newFlair
          });
          
          flairID = flairResponse.data._id;
          setLinkFlairs([...linkFlairs, flairResponse.data]);
        }
        
        // Create the post
        const postResponse = await axios.post('http://localhost:8000/api/posts', {
          title,
          content,
          postedBy: username,
          communityID,
          linkFlairID: flairID || null
        });
        
        // Update local state with the new post
        setPosts([...posts, postResponse.data]);
        
        // Navigate back to the home page
        setView('home');
      } catch (error) {
        console.error('Error creating post:', error);
        setContentError('Failed to create post. Please try again.');
      }
    }
  };

  return (
    <div className="new-post-page">
      <h2>Create Post</h2>
    
      {/* Community selection */}
      <div className="form-group">
        <label htmlFor="post-community">
          Community: <span className="required">*</span>
        </label>
        <select
          id="post-community"
          value={communityID}
          onChange={(e) => setCommunityID(e.target.value)}
        >
          <option value="">Select a community</option>
          {communities.map(community => (
            <option key={community._id} value={community._id}>
              {community.name}
            </option>
          ))}
        </select>
        {communityError && <div className="error-message">{communityError}</div>}
      </div>
    
      {/* Post title input */}
      <div className="form-group">
        <label htmlFor="post-title">
          Post Title: <span className="required">*</span>
        </label>
        <input
          type="text"
          id="post-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength="100"
        />
        {titleError && <div className="error-message">{titleError}</div>}
      </div>
    
      {/* Link flair selection */}
      <div className="form-group">
        <label htmlFor="post-flair-select">Link Flair (optional):</label>
        <select
          id="post-flair-select"
          value={selectedFlair}
          onChange={(e) => setSelectedFlair(e.target.value)}
        >
          <option value="">No flair</option>
          {linkFlairs.map(flair => (
            <option key={flair._id} value={flair._id}>
              {flair.content}
            </option>
          ))}
        </select>
      
        <p>OR</p>
      
        <label htmlFor="post-flair-new">Create New Flair (optional):</label>
        <input
          type="text"
          id="post-flair-new"
          value={newFlair}
          onChange={(e) => setNewFlair(e.target.value)}
          maxLength="30"
        />
        {flairError && <div className="error-message">{flairError}</div>}
      </div>
    
      {/* Post content input */}
      <div className="form-group">
        <label htmlFor="post-content">
          Post Content: <span className="required">*</span>
        </label>
        <textarea
          id="post-content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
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
        <label htmlFor="post-username">
          Username: <span className="required">*</span>
        </label>
        <input
          type="text"
          id="post-username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        {usernameError && <div className="error-message">{usernameError}</div>}
      </div>
    
      {/* Submit button */}
      <button id="submit-post-btn" onClick={handleSubmit}>
        Submit Post
      </button>
    </div>
  );
}