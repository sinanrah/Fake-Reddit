import React, { useState, useEffect } from 'react';
import axios from 'axios';

// Component imports
import { Banner } from './banner.js';
import { NavBar } from './navBar.js';
import { HomePage } from './homePage.js';
import { CommunityPage } from './communityPage.js';
import { NewCommunityPage } from './newCommunityPage.js';
import { SearchResults } from './searchResults.js';
import { PostPage } from './postPage.js';
import { NewPostPage } from './newPostPage.js';
import { NewCommentPage } from './newCommentPage.js';
import { WelcomePage } from './WelcomePage.js';
import { UserProfilePage } from './userProfilePage.js';

import '../stylesheets/index.css';

export default function Phreddit() {
  const [view, setView] = useState('welcome'); // Start with welcome view
  const [selectedCommunity, setSelectedCommunity] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);
  const [parentInfo, setParentInfo] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [user, setUser] = useState(null); // Add user state

  const [posts, setPosts] = useState([]);
  const [communities, setCommunities] = useState([]);
  const [comments, setComments] = useState([]);
  const [linkFlairs, setLinkFlairs] = useState([]);
  
  // Check if user is already logged in
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
      setView('home');
    }
  }, []);

  useEffect(() => {
    axios.get('http://localhost:8000/api/posts').then(res => setPosts(res.data));
    axios.get('http://localhost:8000/api/communities').then(res => setCommunities(res.data));
    axios.get('http://localhost:8000/api/comments').then(res => setComments(res.data));
    axios.get('http://localhost:8000/api/linkflairs').then(res => setLinkFlairs(res.data));
  }, []);

  const handleSetView = (newView, info = null) => {
    if (newView === 'newComment' && info) {
      setParentInfo(info);
    }
    setView(newView);
  };

  // Handle logout function
  const handleLogout = async () => {
    try {
      await axios.post('http://localhost:8000/api/auth/logout', {}, { withCredentials: true });
      // Clear user data
      localStorage.removeItem('user');
      setUser(null);
      // Redirect to welcome page
      setView('welcome');
    } catch (error) {
      console.error('Error logging out:', error);
      alert('Failed to log out. Please try again.');
    }
  };

  return (
    <div>
      {view === 'welcome' ? (
        <WelcomePage 
          setView={setView} 
          setUser={setUser} // Pass setUser to WelcomePage
        />
      ) : (
        <>
          <Banner 
            setView={setView} 
            setSearchQuery={setSearchQuery} 
            user={user} // Pass user to Banner
            handleLogout={handleLogout} // Pass logout handler
          />

          <div style={{ display: 'flex' }}>
            <NavBar
              setView={setView}
              currentView={view}
              communities={communities}
              setSelectedCommunity={setSelectedCommunity}
              selectedCommunity={selectedCommunity}
              user={user} // Pass user to NavBar
            />

            <main className="content" style={{ overflow: 'visible', height: 'auto' }}>
              {view === 'home' && (
                <HomePage
                  posts={posts}
                  comments={comments}
                  communities={communities}
                  linkFlairs={linkFlairs}
                  setView={setView}
                  setSelectedPost={setSelectedPost}
                  user={user} // Pass user to HomePage
                />
              )}

              {view === 'community' && selectedCommunity && (
                <CommunityPage
                  selectedCommunity={selectedCommunity}
                  posts={posts}
                  comments={comments}
                  linkFlairs={linkFlairs}
                  setView={setView}
                  setSelectedPost={setSelectedPost}
                  user={user} // Pass user to CommunityPage
                  setCommunities={setCommunities}

                />
              )}

              {view === 'search' && searchQuery && (
                <SearchResults
                  searchQuery={searchQuery}
                  posts={posts}
                  comments={comments}
                  communities={communities}
                  linkFlairs={linkFlairs}
                  setView={setView}
                  setSelectedPost={setSelectedPost}
                  user={user} // Pass user to SearchResults
                />
              )}

              {view === 'post' && selectedPost && (
                <PostPage
                  selectedPost={selectedPost}
                  comments={comments}
                  communities={communities}
                  linkFlairs={linkFlairs}
                  setView={handleSetView}
                  user={user} // Pass user to PostPage
                />
              )}

              {view === 'createCommunity' && (
                <NewCommunityPage
                  setView={setView}
                  setSelectedCommunity={setSelectedCommunity}
                  communities={communities}
                  setCommunities={setCommunities}
                  user={user} // Pass user to NewCommunityPage
                />
              )}

              {view === 'createPost' && (
                <NewPostPage
                  setView={setView}
                  communities={communities}
                  setPosts={setPosts}
                  posts={posts}
                  linkFlairs={linkFlairs}
                  setLinkFlairs={setLinkFlairs}
                  user={user} // Pass user to NewPostPage
                />
              )}

              {view === 'newComment' && parentInfo && (
                <NewCommentPage
                  parentInfo={parentInfo}
                  comments={comments}
                  setComments={setComments}
                  posts={posts}
                  setPosts={setPosts}
                  setView={setView}
                  setSelectedPost={setSelectedPost}
                  user={user} // Pass user to NewCommentPage
                />
              )}

              {view === 'userProfile' && user && (
                <UserProfilePage
                  user={user}
                  communities={communities}
                  setCommunities={setCommunities}
                  posts={posts}
                  setPosts={setPosts}
                  comments={comments}
                  setComments={setComments}
                  setView={setView}
                  setSelectedCommunity={setSelectedCommunity}
                  setSelectedPost={setSelectedPost}
                />
              )}
            </main>
          </div>
        </>
      )}
    </div>
  );
}