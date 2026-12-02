import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { userAPI } from '../api';
import { useToast } from '../hooks/useToast';
import '../styles/Auth.css';

export default function Signup() {
  const navigate = useNavigate();
  const { error: showError } = useToast();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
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

  const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,30}$/;

  const validateUsername = (username) => {
    return USERNAME_REGEX.test(username);
  };

  const validateEmail = (email) => {
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (pwd) => {
    // Must have: 8+ chars, uppercase, lowercase, number, special char
    const hasLength = pwd.length >= 8;
    const hasUppercase = /[A-Z]/.test(pwd);
    const hasLowercase = /[a-z]/.test(pwd);
    const hasNumber = /\d/.test(pwd);
    const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(pwd);

    return {
      valid: hasLength && hasUppercase && hasLowercase && hasNumber && hasSpecial,
      requirements: {
        hasLength,
        hasUppercase,
        hasLowercase,
        hasNumber,
        hasSpecial
      }
    };
  };

  const validateForm = () => {
    const newErrors = {};

    // Username validation
    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    } else if (!validateUsername(formData.username)) {
      newErrors.username = 'Username must be 3-30 characters with letters, numbers, or underscores only';
    }

    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please provide a valid email address';
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else {
      const passwordCheck = validatePassword(formData.password);
      if (!passwordCheck.valid) {
        newErrors.password = 'Password must be 8+ characters with uppercase, lowercase, number, and special character';
      }
    }

    // Confirm password validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      await userAPI.signup({
        username: formData.username,
        email: formData.email,
        password: formData.password
      });
      navigate('/login');
    } catch (err) {
      if (err.statusCode === 429) {
        setRateLimitError({
          title: '⏱️ Too Many Signup Attempts',
          message: 'You have exceeded the maximum signup attempts. Please wait 15 minutes before trying again.',
          details: err.message
        });
        setCountdown(900);
        showError('Too many signup attempts. Please wait 15 minutes.');
      } else {
        showError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const passwordCheck = formData.password ? validatePassword(formData.password) : null;
  const isFormValid =
    formData.username.trim() &&
    formData.email.trim() &&
    formData.password &&
    formData.confirmPassword &&
    !loading &&
    countdown === 0 &&
    Object.keys(errors).length === 0;

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h1>Sign Up</h1>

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
            <label htmlFor="username">Username:</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="3-30 characters (letters, numbers, underscores)"
              className={errors.username ? 'input-error' : ''}
              disabled={loading || countdown > 0}
            />
            {errors.username && (
              <div className="field-error">{errors.username}</div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="email">Email:</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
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
              value={formData.password}
              onChange={handleChange}
              placeholder="Minimum 8 characters"
              className={errors.password ? 'input-error' : ''}
              disabled={loading || countdown > 0}
            />
            {errors.password && (
              <div className="field-error">{errors.password}</div>
            )}

            {formData.password && passwordCheck && (
              <div className="password-requirements">
                <p className="req-label">Password must contain:</p>
                <ul>
                  <li className={passwordCheck.requirements.hasLength ? 'valid' : 'invalid'}>
                    {passwordCheck.requirements.hasLength ? '✓' : '✗'} At least 8 characters
                  </li>
                  <li className={passwordCheck.requirements.hasUppercase ? 'valid' : 'invalid'}>
                    {passwordCheck.requirements.hasUppercase ? '✓' : '✗'} Uppercase letter (A-Z)
                  </li>
                  <li className={passwordCheck.requirements.hasLowercase ? 'valid' : 'invalid'}>
                    {passwordCheck.requirements.hasLowercase ? '✓' : '✗'} Lowercase letter (a-z)
                  </li>
                  <li className={passwordCheck.requirements.hasNumber ? 'valid' : 'invalid'}>
                    {passwordCheck.requirements.hasNumber ? '✓' : '✗'} Number (0-9)
                  </li>
                  <li className={passwordCheck.requirements.hasSpecial ? 'valid' : 'invalid'}>
                    {passwordCheck.requirements.hasSpecial ? '✓' : '✗'} Special character (!@#$%^&*)
                  </li>
                </ul>
              </div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password:</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm your password"
              className={errors.confirmPassword ? 'input-error' : ''}
              disabled={loading || countdown > 0}
            />
            {errors.confirmPassword && (
              <div className="field-error">{errors.confirmPassword}</div>
            )}
          </div>

          <button
            type="submit"
            disabled={!isFormValid}
            className="btn-primary"
          >
            {loading ? 'Signing up...' : countdown > 0 ? `Try again in ${Math.floor(countdown / 60)}:${String(countdown % 60).padStart(2, '0')}` : 'Sign Up'}
          </button>
        </form>

        <p className="auth-link">
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
}

