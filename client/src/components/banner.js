import React from 'react';
import '../stylesheets/index.css';

export function Banner({setView, setSearchQuery}){
  //handles searching
  const handleSearch = (e) => {
    if(e.key === 'Enter'){
      const query = e.target.value.trim();
      if(query){
        setSearchQuery(query);
        setView('search');
      }
    }
  };
  return(
    <header className="top-banner">
      {/* home button */}
      <a href="#" className="name" onClick={(e) => { e.preventDefault(); setView('home'); }}>
       phreddit
      </a>

      {/* search bar */}
      <input type="text" className="search-box" placeholder="Search Phreddit..." onKeyDown={handleSearch}/>

      {/* create post button */}
      <button className="create-post-btn" onClick={() => setView('createPost')}>
       Create Post
      </button>
    </header>
  );
}