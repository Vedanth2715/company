import React, { useState, useEffect } from 'react';
import { authAPI } from '../api';

const Login = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('employee');
  const [inviteCode, setInviteCode] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let response;
      if (isSignUp) {
        response = await authAPI.signup(email, password, role, inviteCode);
      } else {
        response = await authAPI.login(email, password);
      }

      const { access_token, user } = response.data;
      localStorage.setItem('access_token', access_token);
      localStorage.setItem('user', JSON.stringify(user));
      
      onLogin(user);
    } catch (err) {
      console.error('Auth error:', err);
      const resp = err.response?.data;
      const errText = resp?.message || resp?.msg || (resp ? JSON.stringify(resp) : err.message) || 'An error occurred';
      setError(errText);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <style>{`
        .login-container {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background: linear-gradient(135deg, #366092 0%, #2a4a72 100%);
        }

        .login-box {
          background: white;
          border-radius: 8px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
          padding: 40px;
          width: 100%;
          max-width: 400px;
        }

        .login-box h1 {
          text-align: center;
          color: #366092;
          margin-bottom: 30px;
          font-size: 28px;
        }

        .login-box .form-group {
          margin-bottom: 20px;
        }

        .login-box label {
          display: block;
          margin-bottom: 8px;
          font-weight: 600;
          color: #333;
        }

        .login-box input,
        .login-box select {
          width: 100%;
          padding: 12px;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-size: 14px;
        }

        .login-box input:focus,
        .login-box select:focus {
          outline: none;
          border-color: #366092;
          box-shadow: 0 0 0 3px rgba(54, 96, 146, 0.1);
        }

        .toggle-auth {
          text-align: center;
          margin: 20px 0;
          color: #666;
        }

        .toggle-auth button {
          background: none;
          border: none;
          color: #366092;
          cursor: pointer;
          text-decoration: underline;
          font-weight: 600;
          font-size: 14px;
        }

        .submit-btn {
          width: 100%;
          padding: 12px;
          background-color: #366092;
          color: white;
          border: none;
          border-radius: 4px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.3s;
        }

        .submit-btn:hover {
          background-color: #2a4a72;
        }

        .submit-btn:disabled {
          background-color: #ccc;
          cursor: not-allowed;
        }

        .error {
          color: #dc3545;
          background-color: #f8d7da;
          border: 1px solid #f5c6cb;
          padding: 12px;
          border-radius: 4px;
          margin-bottom: 20px;
        }

        .role-selector {
          display: none;
        }

        .role-selector.show {
          display: block;
        }
      `}</style>

      <div className="login-box">
        <h1>{isSignUp ? 'Sign Up' : 'Login'}</h1>

        {error && <div className="error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {isSignUp && (
            <div className="form-group">
              <label>Role</label>
              <select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="employee">Employee</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          )}

          {isSignUp && role === 'admin' && (
            <div className="form-group">
              <label>Admin Invite Code</label>
              <input
                type="text"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                placeholder="Enter admin invite code"
                required
              />
            </div>
          )}

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? 'Loading...' : isSignUp ? 'Sign Up' : 'Login'}
          </button>
        </form>

        <div className="toggle-auth">
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}
          <button onClick={() => setIsSignUp(!isSignUp)}>
            {isSignUp ? 'Login' : 'Sign Up'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
