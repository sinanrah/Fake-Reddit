// WelcomePage.js
import React, { useState } from 'react';
import axios from 'axios';
import '../stylesheets/index.css';

export function WelcomePage({ setView, setUser }) {
  const [activeForm, setActiveForm] = useState(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    displayName: '',
    password: '',
    confirmPassword: '',
    loginEmail: '',
    loginPassword: ''
  });
  const [error, setError] = useState('');

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleContinueAsGuest = () => {
    setView('home');
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    
    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    // Validate password doesn't contain personal info
    if (formData.password.toLowerCase().includes(formData.firstName.toLowerCase()) || 
        formData.password.toLowerCase().includes(formData.lastName.toLowerCase()) || 
        formData.password.toLowerCase().includes(formData.displayName.toLowerCase()) || 
        formData.password.toLowerCase().includes(formData.email.toLowerCase())) {
      setError('Password should not contain your name, display name, or email');
      return;
    }
    
    try {
      const response = await axios.post('http://localhost:8000/api/auth/register', {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        displayName: formData.displayName,
        password: formData.password,
        confirmPassword: formData.confirmPassword
      });
      
      if (response.status === 201) {
        // Registration successful
        setActiveForm('login');
        setError('');
        // Clear form data except email
        setFormData({
          ...formData,
          firstName: '',
          lastName: '',
          displayName: '',
          password: '',
          confirmPassword: '',
          loginEmail: formData.email
        });
      }
    } catch (error) {
      if (error.response && error.response.data) {
        setError(error.response.data.message || 'Registration failed');
      } else {
        setError('Server error. Please try again.');
      }
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    
    try {
      const response = await axios.post('http://localhost:8000/api/auth/login', {
        email: formData.loginEmail,
        password: formData.loginPassword
      }, { withCredentials: true });
      
      if (response.status === 200) {
        // Login successful
        // Store user info in localStorage
        localStorage.setItem('user', JSON.stringify(response.data.user));
        // Redirect to home
        setUser(response.data.user);

        setView('home');
      }
    } catch (error) {
      if (error.response && error.response.data) {
        setError(error.response.data.message || 'Login failed');
      } else {
        setError('Server error. Please try again.');
      }
    }
  };

  return (
    <div className="welcome-container">
      <div className="welcome-header">
        <h1>phreddit</h1>
        <p>Join our community to discover, share and discuss</p>
      </div>
      
      <div className="welcome-options">
        {!activeForm && (
          <div className="welcome-buttons">
            <button 
              className="welcome-button register-button" 
              onClick={() => setActiveForm('register')}
            >
              Register as a new user
            </button>
            <button 
              className="welcome-button login-button" 
              onClick={() => setActiveForm('login')}
            >
              Login as an existing user
            </button>
            <button 
              className="welcome-button guest-button" 
              onClick={handleContinueAsGuest}
            >
              Continue as a guest user
            </button>
          </div>
        )}
        
        {activeForm === 'register' && (
          <div className="form-container">
            <h2>Create Account</h2>
            {error && <div className="error-message">{error}</div>}
            <form onSubmit={handleRegister}>
              <div className="form-group">
                <label>First Name</label>
                <input 
                  type="text" 
                  name="firstName" 
                  value={formData.firstName} 
                  onChange={handleInputChange} 
                  required 
                />
              </div>
              <div className="form-group">
                <label>Last Name</label>
                <input 
                  type="text" 
                  name="lastName" 
                  value={formData.lastName} 
                  onChange={handleInputChange} 
                  required 
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input 
                  type="email" 
                  name="email" 
                  value={formData.email} 
                  onChange={handleInputChange} 
                  required 
                />
              </div>
              <div className="form-group">
                <label>Display Name</label>
                <input 
                  type="text" 
                  name="displayName" 
                  value={formData.displayName} 
                  onChange={handleInputChange} 
                  required 
                />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input 
                  type="password" 
                  name="password" 
                  value={formData.password} 
                  onChange={handleInputChange} 
                  required 
                />
              </div>
              <div className="form-group">
                <label>Confirm Password</label>
                <input 
                  type="password" 
                  name="confirmPassword" 
                  value={formData.confirmPassword} 
                  onChange={handleInputChange} 
                  required 
                />
              </div>
              <div className="form-buttons">
                <button type="submit" className="submit-button">Sign Up</button>
                <button type="button" className="back-button" onClick={() => setActiveForm(null)}>Back</button>
              </div>
            </form>
          </div>
        )}
        
        {activeForm === 'login' && (
          <div className="form-container">
            <h2>Login</h2>
            {error && <div className="error-message">{error}</div>}
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label>Email</label>
                <input 
                  type="email" 
                  name="loginEmail" 
                  value={formData.loginEmail} 
                  onChange={handleInputChange} 
                  required 
                />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input 
                  type="password" 
                  name="loginPassword" 
                  value={formData.loginPassword} 
                  onChange={handleInputChange} 
                  required 
                />
              </div>
              <div className="form-buttons">
                <button type="submit" className="submit-button">Login</button>
                <button type="button" className="back-button" onClick={() => setActiveForm(null)}>Back</button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}