import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { userAPI } from '../api';
import { useToast } from '../hooks/useToast';
import '../styles/Auth.css';

export default function Login() {
  const navigate = useNavigate();
  const { error: showError } = useToast();
  const [formData, setFormData] = useState({
    email: ''
  });
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [rateLimitError, setRateLimitError] = useState(null);
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0 && rateLimitError) {
      setRateLimitError(null);
    }
  }, [countdown, rateLimitError]);

  const validateEmail = (email) => {
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (pwd) => {
    return pwd.length >= 6;
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Username or email is required';
    } else if (formData.email.includes('@')) {
      if (!validateEmail(formData.email)) {
        newErrors.email = 'Please provide a valid email address';
      }
    } else if (formData.email.length < 3) {
      newErrors.email = 'Username must be at least 3 characters';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (!validatePassword(password)) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'email') {
      setFormData(prev => ({ ...prev, [name]: value }));
      if (errors.email) {
        setErrors(prev => ({ ...prev, email: '' }));
      }
    } else if (name === 'password') {
      setPassword(value);
      if (errors.password) {
        setErrors(prev => ({ ...prev, password: '' }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      await userAPI.login({
        email: formData.email,
        password: password
      });
      navigate('/employees');
    } catch (err) {
      if (err.statusCode === 429) {
        setRateLimitError({
          title: '⏱️ Too Many Login Attempts',
          message: 'You have exceeded the maximum login attempts. Please wait 15 minutes before trying again.',
          details: err.message
        });
        setCountdown(900);
        showError('Too many login attempts. Please wait 15 minutes.');
      } else {
        showError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = formData.email.trim() && password && !loading && countdown === 0;

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h1>Login</h1>

        {rateLimitError && (
          <div className="rate-limit-alert">
            <div className="alert-title">{rateLimitError.title}</div>
            <div className="alert-message">{rateLimitError.message}</div>
            {countdown > 0 && (
              <div className="countdown">
                Try again in: <span className="countdown-timer">
                  {Math.floor(countdown / 60)}:{String(countdown % 60).padStart(2, '0')}
                </span>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="email">Username or Email:</label>
            <input
              type="text"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter username or email"
              className={errors.email ? 'input-error' : ''}
              disabled={loading || countdown > 0}
            />
            {errors.email && (
              <div className="field-error">{errors.email}</div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="password">Password:</label>
            <input
              type="password"
              id="password"
              name="password"
              value={password}
              onChange={handleChange}
              placeholder="Enter your password"
              className={errors.password ? 'input-error' : ''}
              disabled={loading || countdown > 0}
            />
            {errors.password && (
              <div className="field-error">{errors.password}</div>
            )}
          </div>

          <button
            type="submit"
            disabled={!isFormValid}
            className="btn-primary"
          >
            {loading ? 'Logging in...' : countdown > 0 ? `Try again in ${Math.floor(countdown / 60)}:${String(countdown % 60).padStart(2, '0')}` : 'Login'}
          </button>
        </form>

        <p className="auth-link">
          Don't have an account? <Link to="/signup">Sign up here</Link>
        </p>
      </div>
    </div>
  );
}

