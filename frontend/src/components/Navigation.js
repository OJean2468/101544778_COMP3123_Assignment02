import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { userAPI } from '../api';
import '../styles/Navigation.css';

export default function Navigation() {
  const navigate = useNavigate();
  const isAuthenticated = userAPI.isAuthenticated();

  const handleLogout = () => {
    userAPI.logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          Employee Manager
        </Link>

        <ul className="nav-menu">
          {isAuthenticated ? (
            <>
              <li className="nav-item">
                <Link to="/employees" className="nav-link">
                  Employees
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/employees/add" className="nav-link">
                  Add Employee
                </Link>
              </li>
              <li className="nav-item">
                <button onClick={handleLogout} className="nav-link logout">
                  Logout
                </button>
              </li>
            </>
          ) : (
            <>
              <li className="nav-item">
                <Link to="/login" className="nav-link">
                  Login
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/signup" className="nav-link">
                  Sign Up
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
}
