import React from 'react';
import { Link } from 'react-router-dom';
import { userAPI } from '../api';
import '../styles/NotFound.css';

export default function NotFound() {
  const isAuthenticated = userAPI.isAuthenticated();

  return (
    <div className="not-found-container">
      <div className="not-found-box">
        <h1 className="not-found-code">404</h1>
        <h2 className="not-found-title">Page Not Found</h2>
        <p className="not-found-message">
          Sorry, the page you're looking for doesn't exist.
        </p>

        <div className="not-found-actions">
          {isAuthenticated ? (
            <>
              <Link to="/employees" className="btn-primary">
                Go to Employees
              </Link>
              <Link to="/employees/add" className="btn-secondary">
                Add Employee
              </Link>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-primary">
                Go to Login
              </Link>
              <Link to="/signup" className="btn-secondary">
                Create Account
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
