import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { formatTimestamp } from './formatTimestamp.js';
import { renderWithHyperlinks } from './formatHyperlinks.js';
import '../stylesheets/index.css';

export function UserProfilePage({ user, communities, setCommunities, posts, setPosts, comments, setComments, setView, setSelectedCommunity, setSelectedPost }) {
  const [activeTab, setActiveTab] = useState('posts');
  const [viewedUser, setViewedUser] = useState(user);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  
  const isAdmin = user && user.reputation >= 1000;
  const isOwnProfile = viewedUser && user && viewedUser.id === user.id;
  
  // Fetch all users if admin
  useEffect(() => {
    if (isAdmin && activeTab === 'users') {
      setLoading(true);
      axios.get('http://localhost:8000/api/users')
        .then(response => {
          setAllUsers(response.data);
          setLoading(false);
        })
        .catch(error => {
          console.error('Error fetching users:', error);
          setErrorMessage('Failed to load users');
          setLoading(false);
        });
    }
  }, [isAdmin, activeTab]);
  
  // Get user's communities
  const userCommunities = communities.filter(
    community => community.members && community.members.includes(viewedUser?.displayName)
  );
  
  // Get user's posts
  const userPosts = posts.filter(
    post => post.postedBy === viewedUser?.displayName
  );
  
  // Get user's comments
  const userComments = comments.filter(
    comment => comment.commentedBy === viewedUser?.displayName
  );
  
  // View another user's profile (admin only)
  const viewUserProfile = (selectedUser) => {
    setViewedUser(selectedUser);
    setActiveTab('posts'); // Reset to posts tab when viewing another user
  };
  
  // Return to admin's own profile
  const returnToOwnProfile = () => {
    setViewedUser(user);
    setActiveTab('users');
  };
  
  // Handle user deletion (admin only)
  const handleDeleteUser = async (userId) => {
    if (!isAdmin) return;
    
    setLoading(true);
    try {
      await axios.delete(`http://localhost:8000/api/users/${userId}`);
      
      // Remove the deleted user from the list
      setAllUsers(allUsers.filter(u => u.id !== userId));
      setDeleteConfirm(null);
      
      // If viewing the deleted user's profile, return to admin's profile
      if (viewedUser.id === userId) {
        returnToOwnProfile();
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      setErrorMessage('Failed to delete user');
    } finally {
      setLoading(false);
    }
  };
  
  // Handle community editing
  const handleEditCommunity = (community) => {
    setSelectedCommunity(community);
    setView('editCommunity');
  };
  
  // Handle community deletion
  const handleDeleteCommunity = async (communityId) => {
    setLoading(true);
    try {
      await axios.delete(`http://localhost:8000/api/communities/${communityId}`);
      
      // Update communities state
      setCommunities(communities.filter(c => c._id !== communityId));
      
      // Also filter out posts belonging to this community
      setPosts(posts.filter(p => p.communityID !== communityId));
    } catch (error) {
      console.error('Error deleting community:', error);
      setErrorMessage('Failed to delete community');
    } finally {
      setLoading(false);
    }
  };
  
  // Handle post editing
  const handleEditPost = (post) => {
    setSelectedPost(post);
    setView('editPost');
  };
  
  // Handle post deletion
  const handleDeletePost = async (postId) => {
    setLoading(true);
    try {
      await axios.delete(`http://localhost:8000/api/posts/${postId}`);
      
      // Update posts state
      setPosts(posts.filter(p => p._id !== postId));
    } catch (error) {
      console.error('Error deleting post:', error);
      setErrorMessage('Failed to delete post');
    } finally {
      setLoading(false);
    }
  };
  
  // Handle comment editing
  const handleEditComment = (comment) => {
    // Store comment to edit and parent info
    // Then navigate to edit comment view
    setView('editComment', { comment });
  };
  
  // Handle comment deletion
  const handleDeleteComment = async (commentId) => {
    setLoading(true);
    try {
      await axios.delete(`http://localhost:8000/api/comments/${commentId}`);
      
      // Update comments state
      setComments(comments.filter(c => c._id !== commentId));
    } catch (error) {
      console.error('Error deleting comment:', error);
      setErrorMessage('Failed to delete comment');
    } finally {
      setLoading(false);
    }
  };
  
  // If no viewed user, show loading or error
  if (!viewedUser) {
    return <div className="profile-page">Loading user profile...</div>;
  }
  
  return (
    <div className="profile-page">
      {/* User profile header */}
      <div className="profile-header">
        <h1 className="profile-display-name">{viewedUser.displayName}</h1>
        <div className="profile-details">
          <p className="profile-email">Email: {viewedUser.email}</p>
          <p className="profile-member-since">
            Member since: {formatTimestamp(new Date(viewedUser.memberSince || Date.now()))}
          </p>
          <p className="profile-reputation">Reputation: {viewedUser.reputation || 100}</p>
        </div>
        
        {/* Back button when admin is viewing another user */}
        {isAdmin && !isOwnProfile && (
          <button 
            className="back-to-admin-btn"
            onClick={returnToOwnProfile}
          >
            Back to Admin Profile
          </button>
        )}
      </div>
      
      {/* Profile tabs */}
      <div className="profile-tabs">
        {/* Show users tab only for admin on their own profile */}
        {isAdmin && isOwnProfile && (
          <button 
            className={`profile-tab ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            All Users
          </button>
        )}
        
        <button 
          className={`profile-tab ${activeTab === 'communities' ? 'active' : ''}`}
          onClick={() => setActiveTab('communities')}
        >
          Communities
        </button>
        
        <button 
          className={`profile-tab ${activeTab === 'posts' ? 'active' : ''}`}
          onClick={() => setActiveTab('posts')}
        >
          Posts
        </button>
        
        <button 
          className={`profile-tab ${activeTab === 'comments' ? 'active' : ''}`}
          onClick={() => setActiveTab('comments')}
        >
          Comments
        </button>
      </div>
      
      {/* Error message */}
      {errorMessage && (
        <div className="error-message profile-error">
          {errorMessage}
          <button onClick={() => setErrorMessage('')}>Dismiss</button>
        </div>
      )}
      
      {/* Tab content */}
      <div className="profile-content">
        {/* All Users tab (admin only) */}
        {activeTab === 'users' && isAdmin && (
          <div className="profile-users-list">
            <h2>All Phreddit Users</h2>
            
            {loading ? (
              <p>Loading users...</p>
            ) : allUsers.length > 0 ? (
              <ul className="users-list">
                {allUsers.map(userItem => (
                  <li key={userItem.id} className="user-item">
                    <div className="user-info">
                      <span className="user-display-name">{userItem.displayName}</span>
                      <span className="user-email">{userItem.email}</span>
                      <span className="user-reputation">Reputation: {userItem.reputation}</span>
                    </div>
                    
                    <div className="user-actions">
                      <button 
                        className="view-user-btn"
                        onClick={() => viewUserProfile(userItem)}
                      >
                        View Profile
                      </button>
                      
                      {/* Don't allow deleting the admin account */}
                      {userItem.reputation < 1000 && (
                        <button 
                          className="delete-user-btn"
                          onClick={() => setDeleteConfirm(userItem.id)}
                        >
                          Delete User
                        </button>
                      )}
                      
                      {/* Delete confirmation dialog */}
                      {deleteConfirm === userItem.id && (
                        <div className="delete-confirm">
                          <p>Are you sure you want to delete this user?</p>
                          <p>This will remove all their communities, posts, and comments.</p>
                          <div className="delete-confirm-actions">
                            <button 
                              className="confirm-yes"
                              onClick={() => handleDeleteUser(userItem.id)}
                            >
                              Yes, Delete
                            </button>
                            <button 
                              className="confirm-no"
                              onClick={() => setDeleteConfirm(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p>No users found.</p>
            )}
          </div>
        )}
        
        {/* Communities tab */}
        {activeTab === 'communities' && (
          <div className="profile-communities">
            <h2>Communities {viewedUser.displayName === user.displayName ? 'You Created' : `Created by ${viewedUser.displayName}`}</h2>
            
            {userCommunities.length > 0 ? (
              <ul className="communities-list">
                {userCommunities.map(community => (
                  <li key={community._id} className="community-item">
                    <div className="community-details">
                      <h3 className="community-name" onClick={() => {
                        setSelectedCommunity(community);
                        setView('community');
                      }}>
                        {community.name}
                      </h3>
                        <p className="community-description">
                        {renderWithHyperlinks(
                            community.description.length > 100 
                            ? community.description.substring(0, 100) + '...' 
                            : community.description
                        )}
                        </p>
                      <p className="community-meta">
                        Created {formatTimestamp(new Date(community.startDate))} | 
                        Members: {community.members ? community.members.length : 0}
                      </p>
                    </div>
                    
                    {/* Edit/Delete options */}
                    {(isOwnProfile || isAdmin) && (
                      <div className="community-actions">
                        <button 
                          className="edit-btn"
                          onClick={() => handleEditCommunity(community)}
                        >
                          Edit
                        </button>
                        <button 
                          className="delete-btn"
                          onClick={() => {
                            if (window.confirm(`Are you sure you want to delete the community "${community.name}"? This will delete all posts and comments in this community.`)) {
                              handleDeleteCommunity(community._id);
                            }
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p>No communities created yet.</p>
            )}
          </div>
        )}
        
        {/* Posts tab */}
        {activeTab === 'posts' && (
          <div className="profile-posts">
            <h2>Posts by {viewedUser.displayName}</h2>
            
            {userPosts.length > 0 ? (
              <ul className="posts-list">
                {userPosts.map(post => {
                  const community = communities.find(c => c._id === post.communityID);
                  return (
                    <li key={post._id} className="post-item">
                      <div className="post-details">
                        <h3 className="post-title" onClick={() => {
                          setSelectedPost(post);
                          setView('post');
                        }}>
                          {post.title}
                        </h3>
                        <p className="post-community">
                          Posted in: {community ? community.name : 'Unknown Community'}
                        </p>
                        <p className="post-preview">
                        {renderWithHyperlinks(
                            post.content.length > 100 
                            ? post.content.substring(0, 100) + '...' 
                            : post.content
                        )}
                        </p>
                        <p className="post-meta">
                          Posted {formatTimestamp(new Date(post.postedDate))} | 
                          Views: {post.views} | 
                          Comments: {post.commentIDs ? post.commentIDs.length : 0} |
                          Votes: {post.votes || 0}
                        </p>
                      </div>
                      
                      {/* Edit/Delete options */}
                      {(isOwnProfile || isAdmin) && (
                        <div className="post-actions">
                          <button 
                            className="edit-btn"
                            onClick={() => handleEditPost(post)}
                          >
                            Edit
                          </button>
                          <button 
                            className="delete-btn"
                            onClick={() => {
                              if (window.confirm(`Are you sure you want to delete the post "${post.title}"? This will also delete all comments on this post.`)) {
                                handleDeletePost(post._id);
                              }
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p>No posts created yet.</p>
            )}
          </div>
        )}
        
        {/* Comments tab */}
        {activeTab === 'comments' && (
          <div className="profile-comments">
            <h2>Comments by {viewedUser.displayName}</h2>
            
            {userComments.length > 0 ? (
              <ul className="comments-list">
                {userComments.map(comment => {
                  // Find the post this comment belongs to
                  const postWithComment = posts.find(p => 
                    p.commentIDs && p.commentIDs.includes(comment._id)
                  );
                  
                  return (
                    <li key={comment._id} className="comment-item">
                      <div className="comment-details">
                        <p className="comment-post">
                          {postWithComment ? (
                            <>
                              On post: <span className="post-link" onClick={() => {
                                setSelectedPost(postWithComment);
                                setView('post');
                              }}>{postWithComment.title}</span>
                            </>
                          ) : (
                            'Unknown post'
                          )}
                        </p>
                        <p className="comment-content">
                          {comment.content.length > 100 
                            ? comment.content.substring(0, 100) + '...' 
                            : comment.content}
                        </p>
                        <p className="comment-meta">
                          Commented {formatTimestamp(new Date(comment.commentedDate))} | 
                          Votes: {comment.votes || 0}
                        </p>
                      </div>
                      
                      {/* Edit/Delete options */}
                      {(isOwnProfile || isAdmin) && (
                        <div className="comment-actions">
                          <button 
                            className="edit-btn"
                            onClick={() => handleEditComment(comment)}
                          >
                            Edit
                          </button>
                          <button 
                            className="delete-btn"
                            onClick={() => {
                              if (window.confirm('Are you sure you want to delete this comment? This will also delete all replies to this comment.')) {
                                handleDeleteComment(comment._id);
                              }
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p>No comments created yet.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}