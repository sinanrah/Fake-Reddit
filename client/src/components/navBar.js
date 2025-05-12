import React from 'react';
import '../stylesheets/index.css';

export function NavBar({setView, currentView, communities, setSelectedCommunity, selectedCommunity, user}) {
  // this will check what view is currently active
  const isHome = currentView === 'home';
  const isCreateCommunity = currentView === 'createCommunity';
  
  // sort communities for users who are logged in
  const sortedCommunities = [...communities];
  if (user) {
    // sort so joined communities appear first
    sortedCommunities.sort((a, b) => {
      const userInA = a.members && a.members.includes(user.displayName);
      const userInB = b.members && b.members.includes(user.displayName);
      
      if (userInA && !userInB) return -1;
      if (!userInA && userInB) return 1;
      return 0;
    });
  }

  return (
    <nav className="nav-bar">
      {/* brings user to home page */}
      <div className="nav-home">
        <a href="#" className={`home-link ${isHome ? 'home-link-active' : ''}`}
          onClick={(e) => {e.preventDefault(); setView('home');}}>Home</a>
      </div>
      <div className="home-divider"></div>

      {/* creates the community button */}
      <button 
        className={`create-community-btn ${isCreateCommunity ? 'create-community-btn-active' : ''} ${!user ? 'disabled' : ''}`}
        onClick={() => user && setView('createCommunity')} // only clickable when logged in
      > 
        Create Community 
      </button>

      {/* list of all of the communities */}
      <h2>Communities</h2>
      
      {/* add section title for joined communities */}
      {user && sortedCommunities.some(c => c.members && c.members.includes(user.displayName)) && (
        <div className="community-section">
          <h3 className="community-section-title">Joined Communities</h3>
        </div>
      )}
      
      <ul className="community-list">
        {sortedCommunities.map((community, index) => {
          // check if this community is the selected one
          const isActive = selectedCommunity && selectedCommunity._id === community._id && currentView === 'community';
          
          // check if this is the first non-joined community
          const isFirstNonJoined = user && 
            index > 0 && 
            community.members && 
            !community.members.includes(user.displayName) && 
            sortedCommunities[index-1].members && 
            sortedCommunities[index-1].members.includes(user.displayName);
          
          return (
            <React.Fragment key={community._id || community.communityID}>
              {/* add divider before first non-joined community */}
              {isFirstNonJoined && (
                <div className="community-section">
                  <h3 className="community-section-title">Other Communities</h3>
                </div>
              )}
              
              <li className="community-item">
                <a 
                  href="#" 
                  className={`community-link ${isActive ? 'community-link-active' : ''}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setSelectedCommunity(community); 
                    setView('community');
                  }}
                >
                  {community.name}
                </a>
              </li>
            </React.Fragment>
          );
        })}
      </ul>
    </nav>
  );
}