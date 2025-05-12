import React, { useState } from 'react';
import axios from 'axios';
import '../stylesheets/index.css';

export function NewCommunityPage({ setView, setSelectedCommunity, communities, setCommunities, user }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  
  const [nameError, setNameError] = useState('');
  const [descriptionError, setDescriptionError] = useState('');
  const [submitError, setSubmitError] = useState('');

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
    setNameError('');
    setDescriptionError('');
    setSubmitError('');

    let isValid = true;

    if (!name) {
      setNameError('Community name is required');
      isValid = false;
    } else if (name.length > 100) {
      setNameError('Community name cannot exceed 100 characters');
      isValid = false;
    }

    if (!description) {
      setDescriptionError('Community description is required');
      isValid = false;
    } else if (description.length > 500) {
      setDescriptionError('Community description cannot exceed 500 characters');
      isValid = false;
    } else {
      const { isValid: areLinksValid, errorMessage } = validateHyperlinks(description);
      if (!areLinksValid) {
        setDescriptionError(errorMessage);
        isValid = false;
      }
    }

    if (isValid) {
      try {
        const response = await axios.post('http://localhost:8000/api/communities', {
          name,
          description,
          username: user.displayName
        });

        setCommunities([...communities, response.data]);
        setSelectedCommunity(response.data);
        setView('community');
      } catch (error) {
        console.error('Error creating community:', error);
        if (error.response?.status === 409) {
          setNameError('Community name already exists');
        } else {
          setSubmitError('Failed to create community. Please try again.');
        }
      }
    }
  };

  return (
    <div className="new-community-page">
      <h2>Create Community</h2>

      <div className="form-group">
        <label htmlFor="community-name">
          Community Name: <span className="required">*</span>
        </label>
        <input
          type="text"
          id="community-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength="100"
        />
        {nameError && <div className="error-message">{nameError}</div>}
      </div>

      <div className="form-group">
        <label htmlFor="community-description">
          Community Description: <span className="required">*</span>
        </label>
        <textarea
          id="community-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength="500"
        />
        <div>
          <small>
            You can add hyperlinks using: [link text](http://example.com)
          </small>
        </div>
        {descriptionError && <div className="error-message">{descriptionError}</div>}
      </div>

      {submitError && <div className="error-message">{submitError}</div>}
      {submitError && (
        <button onClick={() => setView('welcome')} className="back-button">
          Back to Welcome Page
        </button>
      )}
      <button id="create-community-btn" onClick={handleSubmit}>
        Engender Community
      </button>
    </div>
  );
}
