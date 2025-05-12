import React from 'react';
import '../stylesheets/index.css';

export function Banner({ setView, setSearchQuery, user, handleLogout }) {
  // handles searching
  const handleSearch = (e) => {
    if (e.key === 'Enter') {
      const query = e.target.value.trim();
      if (query) {
        setSearchQuery(query);
        setView('search');
      }
    }
  };

  // handle welcome page navigation for guests
  const handleWelcomePage = (e) => {
    e.preventDefault();
    setView('welcome');
  };

  return (
    <header className="top-banner">
      {/* home button */}
      <a
        href="#"
        className="name"
        onClick={(e) => {
          e.preventDefault();
          setView(user ? 'home' : 'welcome');
        }}
      >
        phreddit
      </a>

      {/* search bar */}
      <input type="text" className="search-box" placeholder="Search Phreddit..." onKeyDown={handleSearch} />

      <div className="banner-right">
        {/* user info and controls */}
        {user ? (
          <div className="user-controls">
            {/* user display name */}
            <button 
              className="user-profile-btn"
              onClick={() => setView('userProfile')}
            >
              {user.displayName}
            </button>
            
            {/* logout button */}
            <button 
              className="logout-btn"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        ) : (
          /* guest controls */
          <div className="user-controls">
            <span className="guest-indicator">Guest</span>
            
            {/* back to welcome button for guests */}
            <button 
              className="welcome-btn"
              onClick={handleWelcomePage}
            >
              Back to Welcome
            </button>
          </div>
        )}

        {/* create post button */}
        <button 
          className={`create-post-btn ${!user ? 'disabled' : ''}`} 
          onClick={() => user && setView('createPost')}
        >
          Create Post
        </button>
      </div>
    </header>
  );
}