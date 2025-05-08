import React from 'react';
import '../stylesheets/index.css';

export function NavBar({setView, currentView, communities, setSelectedCommunity, selectedCommunity}){

  // this will check what view is currently active
    const isHome = currentView === 'home';
    const isCreateCommunity = currentView === 'createCommunity';
    return(
      <nav className="nav-bar">
        {/* brings user to home page */}
        <div className="nav-home">
          <a href="#" className={`home-link ${isHome ? 'home-link-active' : ''}`}
            onClick={(e) => {e.preventDefault(); setView('home');}}>Home</a>
        </div>
        <div className="home-divider"></div>

        {/* creates the community button */}
        <button className={`create-community-btn ${isCreateCommunity ? 'create-community-btn-active' : ''}`}
          onClick={() => setView('createCommunity')}> Create Community </button>

        {/* list of all of the communities */}
        <h2>Communities</h2>
        <ul className="community-list">
        {communities.map((community) => {
           // Check if this community is the selected one
           const isActive = selectedCommunity && selectedCommunity._id === community._id && currentView === 'community';
           return (
            <li key={community.communityID || community.communityID} className="community-item">
              <a href="#" className={`community-link ${isActive ? 'community-link-active' : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  setSelectedCommunity(community); 
                  setView('community');
                }}
              >
                {community.name}
              </a>
            </li>
           );
          })}
        </ul>
      </nav>
    );
  }