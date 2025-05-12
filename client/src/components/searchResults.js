import React, { useState, useEffect } from 'react';
import { formatTimestamp } from './formatTimestamp.js';
import { formatHyperlinkText } from './formatHyperlinks.js';
import '../stylesheets/index.css';

export function SearchResults({ searchQuery, posts, comments, communities, linkFlairs, setView, setSelectedPost, user }) {
  const [sortMode, setSortMode] = useState('newest');
  const [matchingPosts, setMatchingPosts] = useState([]);
  const [error, setError] = useState(null);

  const joinedCommunityIDs = user ? 
    communities
      .filter(c => c.members && c.members.includes(user.displayName))
      .map(c => c._id || c.communityID)
    : [];

  useEffect(() => {
    try {
      const searchTerms = searchQuery.toLowerCase().split(" ");
      const matches = posts.filter(post => {
        const title = post.title.toLowerCase();
        const content = post.content.toLowerCase();
        const matchesPost = searchTerms.some(term => title.includes(term) || content.includes(term));
        const matchesComment = (post.commentIDs || []).some(commentID =>
          searchCommentsRecursively(commentID, searchTerms)
        );
        return matchesPost || matchesComment;
      });
      setMatchingPosts(matches);
    } catch (err) {
      console.error("Search failed:", err);
      setError("Search failed due to a system error. Please try again later.");
    }
  }, [searchQuery, posts, comments]);

  const sortPosts = (a, b) => {
    if (sortMode === 'newest') return new Date(b.postedDate) - new Date(a.postedDate);
    if (sortMode === 'oldest') return new Date(a.postedDate) - new Date(b.postedDate);
    if (sortMode === 'active') {
      const latestA = getLatestCommentDate(a);
      const latestB = getLatestCommentDate(b);
      return latestB !== latestA ? latestB - latestA : new Date(b.postedDate) - new Date(a.postedDate);
    }
    return 0;
  };

  const fromJoinedSorted = [...matchingPosts].filter(post => {
    const postID = post._id || post.postID;
    const community = communities.find(c => (c.postIDs || []).includes(postID));
    return community && joinedCommunityIDs.includes(community._id || community.communityID);
  }).sort(sortPosts);

  const fromOtherSorted = [...matchingPosts].filter(post => {
    const postID = post._id || post.postID;
    const community = communities.find(c => (c.postIDs || []).includes(postID));
    return !community || !joinedCommunityIDs.includes(community._id || community.communityID);
  }).sort(sortPosts);

  const sortedPosts = [...fromJoinedSorted, ...fromOtherSorted];

  function getLatestCommentDate(post) {
    let latest = 0;
    for (const comment of comments) {
      if ((post.commentIDs || []).includes(comment._id || comment.commentID)) {
        const time = new Date(comment.commentedDate).getTime();
        if (time > latest) {
          latest = time;
        }
      }
    }
    return latest;
  }

  function countTotalComments(commentIDs) {
    let count = 0;
    for (const id of commentIDs) {
      count += 1;
      const comment = comments.find(c => (c._id || c.commentID) === id);
      if (comment) {
        count += countTotalComments(comment.commentIDs || []);
      }
    }
    return count;
  }

  function searchCommentsRecursively(commentID, searchTerms) {
    const comment = comments.find(c => (c._id || c.commentID) === commentID);
    if (!comment) return false;
    const match = searchTerms.some(term => comment.content.toLowerCase().includes(term));
    const nested = (comment.commentIDs || []).some(replyID =>
      searchCommentsRecursively(replyID, searchTerms)
    );
    return match || nested;
  }

  return (
    <div className="content">
      {error && (
        <div className="error-message">
          <p>{error}</p>
          <button onClick={() => setView('welcome')}>Back to Welcome Page</button>
        </div>
      )}
      <div className="posts-header">
        {matchingPosts.length > 0 ? (
          <>
            <h2 className="posts-title">Results for: "{searchQuery}"</h2>
            <div className="sort-buttons">
              <button className="sort-btn" onClick={() => setSortMode('newest')}>Newest</button>
              <button className="sort-btn" onClick={() => setSortMode('oldest')}>Oldest</button>
              <button className="sort-btn" onClick={() => setSortMode('active')}>Active</button>
            </div>
          </>
        ) : (
          <h2 className="posts-title">No results found for: "{searchQuery}"</h2>
        )}
      </div>
      <div className="post-count">{matchingPosts.length} post(s)</div>
      <div className="posts-list">
          {(() => {
            let passedJoined = false;
            let addedYourCommunitiesLabel = false;

            return sortedPosts.map((post, index) => {
              const postID = post._id || post.postID;
              const community = communities.find(c => (c.postIDs || []).includes(postID));
              const isJoined = community && joinedCommunityIDs.includes(community._id || community.communityID);
              const commentCount = countTotalComments(post.commentIDs || []);
              const flair = linkFlairs.find(f => (f._id || f.linkFlairID) === post.linkFlairID);

              const postJSX = (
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
                    <span className="post-votes">Votes: {post.voteCount ?? 0}</span>
                  </div>

                  <hr className="post-divider" />
                </div>
              );

              if (isJoined && !addedYourCommunitiesLabel) {
                addedYourCommunitiesLabel = true;
                return (
                  <React.Fragment key={`your-community-header`}>
                    <div className="joined-label">Your Communities</div>
                    {postJSX}
                  </React.Fragment>
                );
              }

              if (!isJoined && !passedJoined && fromJoinedSorted.length > 0) {
                passedJoined = true;
                return (
                  <React.Fragment key={`divider-${index}`}>
                    <hr className="joined-divider" />
                    <div className="joined-label">Other Communities</div>
                    {postJSX}
                  </React.Fragment>
                );
              }

              return postJSX;
            });
          })()}
      </div>
    </div>
  );
}
