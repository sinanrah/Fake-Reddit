import React from 'react';
import axios from 'axios';
import '../stylesheets/index.css';

export function Banner({ setView, setSearchQuery, user, setUser }) {
  // Handles searching
  const handleSearch = (e) => {
    if (e.key === 'Enter') {
      const query = e.target.value.trim();
      if (query) {
        setSearchQuery(query);
        setView('search');
      }
    }
  };

  // Handle logout
  const handleLogout = async () => {
    try {
      await axios.post('http://localhost:8000/api/auth/logout', {}, { withCredentials: true });
      
      // Clear user from localStorage
      localStorage.removeItem('user');
      
      // Update user state
      if (setUser) {
        setUser(null);
      }
      
      // Redirect to welcome page
      setView('welcome');
    } catch (error) {
      console.error('Error logging out:', error);
      alert('Failed to log out. Please try again.');
    }
  };

  // Handle logo click - direct to welcome page when not logged in
  const handleLogoClick = (e) => {
    e.preventDefault();
    if (!user) {
      // If guest user, go to welcome page when clicking the logo
      setView('welcome');
    } else {
      // If logged in user, go to home page
      setView('home');
    }
  };

  return (
    <header className="top-banner">
      {/* Home/Welcome button */}
      <a 
        href="#" 
        className="name" 
        onClick={handleLogoClick} // Use the new handler
      >
        phreddit
      </a>

      {/* Search bar */}
      <input type="text" className="search-box" placeholder="Search Phreddit..." onKeyDown={handleSearch} />

      <div className="banner-right">
        {/* User information and controls */}
        {user ? (
          <div className="user-controls">
            {/* User profile button */}
            <button 
              className="user-profile-btn"
              onClick={() => setView('userProfile')}
            >
              {user.displayName}
            </button>
            
            {/* Logout button */}
            <button 
              className="logout-btn"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        ) : (
          /* Guest indicator if not logged in */
          <span className="guest-indicator">Guest</span>
        )}

        {/* Create post button */}
        <button 
          className={user ? "create-post-btn" : "create-post-btn disabled"}
          onClick={() => user && setView('createPost')} // Only allow if user is logged in
        >
          Create Post
        </button>
      </div>
    </header>
  );
}