import React, { useState, useEffect } from 'react';
import { formatTimestamp } from './formatTimestamp.js';
import { formatHyperlinkText } from './formatHyperlinks.js';
import '../stylesheets/index.css';

export function HomePage({ posts, comments, communities, linkFlairs, setView, setSelectedPost, user }) {
  const [sortMode, setSortMode] = useState('newest');
  const [sortedPosts, setSortedPosts] = useState([]);
  const [joinedPosts, setJoinedPosts] = useState([]);
  const [otherPosts, setOtherPosts] = useState([]);

  useEffect(() => {
    if (!user) {
      // for guest users - sort all posts together
      const postsCopy = [...posts];
      if (sortMode === 'newest') {
        postsCopy.sort((a, b) => new Date(b.postedDate) - new Date(a.postedDate));
      }
      else if (sortMode === 'oldest') {
        postsCopy.sort((a, b) => new Date(a.postedDate) - new Date(b.postedDate));
      }
      else if (sortMode === 'active') {
        postsCopy.sort((a, b) => {
          const latestA = getLatestCommentDate(a);
          const latestB = getLatestCommentDate(b);
          return latestB !== latestA
            ? latestB - latestA
            : new Date(b.postedDate) - new Date(a.postedDate);
        });
      }
      setSortedPosts(postsCopy);
      setJoinedPosts([]);
      setOtherPosts([]);
    } else {
      // for registered users - separate posts from joined communities
      const joined = [];
      const others = [];

      // find user's joined communities
      const joinedCommunityIds = communities
        .filter(community => community.members && community.members.includes(user.displayName))
        .map(community => community._id);

      // separate posts
      posts.forEach(post => {
        if (joinedCommunityIds.includes(post.communityID)) {
          joined.push(post);
        } else {
          others.push(post);
        }
      });

      // sort each group
      const sortPosts = (postsArray) => {
        if (sortMode === 'newest') {
          return postsArray.sort((a, b) => new Date(b.postedDate) - new Date(a.postedDate));
        }
        else if (sortMode === 'oldest') {
          return postsArray.sort((a, b) => new Date(a.postedDate) - new Date(b.postedDate));
        }
        else if (sortMode === 'active') {
          return postsArray.sort((a, b) => {
            const latestA = getLatestCommentDate(a);
            const latestB = getLatestCommentDate(b);
            return latestB !== latestA
              ? latestB - latestA
              : new Date(b.postedDate) - new Date(a.postedDate);
          });
        }
        return postsArray;
      };

      setJoinedPosts(sortPosts(joined));
      setOtherPosts(sortPosts(others));
      setSortedPosts([]); // not used for registered users
    }
  }, [sortMode, posts, comments, communities, user]);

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

  // function to render a single post item
  function renderPostItem(post) {
    const postID = post._id || post.postID;
    const community = communities.find(c => c._id === post.communityID);
    const flair = linkFlairs.find(f => (f._id || f.linkFlairID) === post.linkFlairID);
    const commentCount = countTotalComments(post.commentIDs || []);
    
    // for vote count - adding this property to match the requirements
    // in a real app, this would come from the server
    const voteCount = post.voteCount ?? 0;

    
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
          {/* adding vote count display */}
          <span className="post-votes">Votes: {voteCount}</span>
        </div>

        <hr className="post-divider" />
      </div>
    );
  }

  return (
    <div className="content">
      <div className="posts-header">
        <h2 className="posts-title">All Posts</h2>
        <div className="sort-buttons">
          <button className="sort-btn" onClick={() => setSortMode('newest')}>Newest</button>
          <button className="sort-btn" onClick={() => setSortMode('oldest')}>Oldest</button>
          <button className="sort-btn" onClick={() => setSortMode('active')}>Active</button>
        </div>
      </div>

      {!user ? (
        // for guest users - show all posts together
        <>
          <div className="post-count">{sortedPosts.length} post(s)</div>
          <div className="posts-wrapper">
            <div className="posts-list">
              {sortedPosts.map(post => renderPostItem(post))}
            </div>
          </div>
        </>
      ) : (
        // for registered users - show posts from joined communities first
        <>
          <div className="post-count">{joinedPosts.length + otherPosts.length} post(s)</div>
          <div className="posts-wrapper">
            {joinedPosts.length > 0 && (
              <div className="posts-section">
                <h3 className="posts-section-title">From Your Communities</h3>
                <div className="posts-list">
                  {joinedPosts.map(post => renderPostItem(post))}
                </div>
              </div>
            )}

            {otherPosts.length > 0 && (
              <div className="posts-section">
                <h3 className="posts-section-title">From Other Communities</h3>
                <div className="posts-list">
                  {otherPosts.map(post => renderPostItem(post))}
                </div>
              </div>
            )}

            {joinedPosts.length === 0 && otherPosts.length === 0 && (
              <p>No posts to display.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}