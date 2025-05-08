import React, { useState, useEffect } from 'react';
import { formatTimestamp } from './formatTimestamp.js';
import '../stylesheets/index.css';
import { renderWithHyperlinks } from './formatHyperlinks.js';
import { formatHyperlinkText } from './formatHyperlinks.js';

export function CommunityPage({ selectedCommunity, posts, comments, linkFlairs, setView, setSelectedPost }){
  const [sortMode, setSortMode] = useState('newest');
  const [communityPosts, setCommunityPosts] = useState([]);

  // this will handle updating the post list when the sort mode or community changes
  useEffect(() => {
    if(!selectedCommunity) {
      return;
    }
    let filtered = posts.filter(post => post.communityID === selectedCommunity._id || (selectedCommunity.postIDs && selectedCommunity.postIDs.includes(post._id)));
    if(sortMode === 'newest'){
      filtered.sort((a, b) => new Date(b.postedDate) - new Date(a.postedDate));
    }
    else if(sortMode === 'oldest'){
      filtered.sort((a, b) => new Date(a.postedDate) - new Date(b.postedDate));
    }
    else if(sortMode === 'active'){
      filtered.sort((a, b) => {
        const latestA = getLatestCommentDate(a);
        const latestB = getLatestCommentDate(b);
        return latestB !== latestA
          ? latestB - latestA
          : new Date(b.postedDate) - new Date(a.postedDate);
      });
    }
    setCommunityPosts(filtered);
  }, [sortMode, selectedCommunity, posts, comments]);

  function getLatestCommentDate(post){
    let latest = 0;
    for(const comment of comments){
      if((post.commentIDs || []).includes(comment._id || comment.commentID)){
        const time = new Date(comment.commentedDate).getTime();
        if(time > latest){
          latest = time;
        }
      }
    }
    return latest;
  }

  function countTotalComments(commentIDs){
    let count = 0;
    for(const id of commentIDs){
      count += 1;
      const comment = comments.find(c => (c._id || c.commentID) === id);
      if(comment){
        count += countTotalComments(comment.commentIDs || []);
      }
    }
    return count;
  }
  if(!selectedCommunity){
    return null;
  }
  return(
    <div className="content">
      <div className="posts-header">
        <div className="community-header">
          <h1 className="community-title">{selectedCommunity.name}</h1>
          <p className="community-description">
            {renderWithHyperlinks(selectedCommunity.description)}
          </p>
          <p className="community-meta">
            Created {formatTimestamp(new Date(selectedCommunity.startDate))}
          </p>
        </div>
        <div className="sort-buttons">
          <button className="sort-btn" onClick={() => setSortMode('newest')}>Newest</button>
          <button className="sort-btn" onClick={() => setSortMode('oldest')}>Oldest</button>
          <button className="sort-btn" onClick={() => setSortMode('active')}>Active</button>
        </div>
      </div>
      <div className="post-count">
        Posts: {communityPosts.length} | Members: {selectedCommunity.memberCount || (selectedCommunity.members ? selectedCommunity.members.length : 0)}
      </div>
      <div className="posts-list">
        {communityPosts.map((post) => {
          const flair = linkFlairs.find(f => (f._id || f.linkFlairID) === post.linkFlairID);
          const commentCount = countTotalComments(post.commentIDs || []);
          const postID = post._id || post.postID;
          return(
            <div
              className="post"
              key={postID}
              onClick={() => {
                setSelectedPost(post);
                setView('post');
              }}
              style={{ cursor: 'pointer' }}
            >
              <div className="post-meta">
                <span className="post-user">{post.postedBy}</span> |{" "}
                <span className="post-time">{formatTimestamp(new Date(post.postedDate))}</span>
              </div>

              <h3 className="post-title">{post.title}</h3>

              {post.linkFlairID && flair && (
                <span className="post-flair">{flair.content}</span>
              )}

              <p className="post-preview">
                {formatHyperlinkText(
                  post.content.length > 80
                    ? post.content.substring(0, 80) + "..."
                    : post.content
                )}
              </p>

              <div className="post-info">
                <span className="post-views">Views: {post.views}</span>
                <span className="post-comments">Comments: {commentCount}</span>
              </div>

              <hr className="post-divider" />
            </div>
          );
        })}
      </div>
    </div>
  );
}