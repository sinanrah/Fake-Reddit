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

import '../stylesheets/index.css';

export default function Phreddit() {
  const [view, setView] = useState('home');
  const [selectedCommunity, setSelectedCommunity] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);
  const [parentInfo, setParentInfo] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [posts, setPosts] = useState([]);
  const [communities, setCommunities] = useState([]);
  const [comments, setComments] = useState([]);
  const [linkFlairs, setLinkFlairs] = useState([]);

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

  return (
    <div>
      <Banner setView={setView} setSearchQuery={setSearchQuery} />

      <div style={{ display: 'flex' }}>
        <NavBar
          setView={setView}
          currentView={view}
          communities={communities}
          setSelectedCommunity={setSelectedCommunity}
          selectedCommunity={selectedCommunity}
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
            />
          )}

          {view === 'post' && selectedPost && (
            <PostPage
              selectedPost={selectedPost}
              comments={comments}
              communities={communities}
              linkFlairs={linkFlairs}
              setView={handleSetView}
            />
          )}

          {view === 'createCommunity' && (
            <NewCommunityPage
              setView={setView}
              setSelectedCommunity={setSelectedCommunity}
              communities={communities}
              setCommunities={setCommunities}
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
            />
          )}
        </main>
      </div>
    </div>
  );
}