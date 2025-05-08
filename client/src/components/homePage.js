import React, { useState, useEffect } from 'react';
import { formatTimestamp } from './formatTimestamp.js';
import { formatHyperlinkText } from './formatHyperlinks.js';
import '../stylesheets/index.css';

export function HomePage({ posts, comments, communities, linkFlairs, setView, setSelectedPost }) {
  const [sortMode, setSortMode] = useState('newest');
  const [sortedPosts, setSortedPosts] = useState([]);

  useEffect(() =>{
    const postsCopy = [...posts];
    if(sortMode === 'newest'){
      postsCopy.sort((a, b) => new Date(b.postedDate) - new Date(a.postedDate));
    }
    else if(sortMode === 'oldest'){
      postsCopy.sort((a, b) => new Date(a.postedDate) - new Date(b.postedDate));
    }
    else if(sortMode === 'active'){
      postsCopy.sort((a, b) => {
        const latestA = getLatestCommentDate(a);
        const latestB = getLatestCommentDate(b);
        return latestB !== latestA
          ? latestB - latestA
          : new Date(b.postedDate) - new Date(a.postedDate);
      });
    }
    setSortedPosts(postsCopy);
  }, [sortMode, posts, comments]);

  function getLatestCommentDate(post){
    let latest = 0;
    for(const comment of comments){
      if((post.commentIDs || []).includes(comment._id || comment.commentID)){
        const time = new Date(comment.commentedDate).getTime();
        if (time > latest) {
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
  return(
    <div className="content">
      <div className="posts-header">
        <h2 className="posts-title">All Posts</h2>
        <div className="sort-buttons">
          <button className="sort-btn" onClick={() => setSortMode('newest')}>Newest</button>
          <button className="sort-btn" onClick={() => setSortMode('oldest')}>Oldest</button>
          <button className="sort-btn" onClick={() => setSortMode('active')}>Active</button>
        </div>
      </div>
      <div className="post-count">{sortedPosts.length} post(s)</div>
      <div className="posts-wrapper">
        <div className="posts-list">
          {sortedPosts.map(post => {
            const postID = post._id || post.postID;
            const community = communities.find(c => c._id === post.communityID);
            const flair = linkFlairs.find(f => (f._id || f.linkFlairID) === post.linkFlairID);
            const commentCount = countTotalComments(post.commentIDs || []);
            return (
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
                  <span className="community-name">{community ? community.name : "Unknown"}</span> |{" "}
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
    </div>
  );
}