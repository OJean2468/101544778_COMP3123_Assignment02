/**
 * Parse API errors into user-friendly messages
 * Never exposes technical details or stack traces to the user
 */

export const parseError = (error) => {
  // Network/request errors (no response from server)
  if (!error.response) {
    if (error.message?.includes('timeout')) {
      return 'Request timed out. Please check your connection and try again.';
    }
    if (error.message?.includes('Network')) {
      return 'Network connection failed. Please check your internet connection.';
    }
    return 'Connection failed. Please try again.';
  }

  const { status, data } = error.response;

  // 400 - Validation/Bad Request
  if (status === 400) {
    return data?.message || 'Invalid input. Please check your entries and try again.';
  }

  // 401 - Unauthorized (invalid credentials or expired token)
  if (status === 401) {
    return 'Invalid username/email or password';
  }

  // 403 - Forbidden (no access to resource)
  if (status === 403) {
    return 'You do not have permission to access this resource.';
  }

  // 404 - Not Found
  if (status === 404) {
    return 'The resource you are looking for does not exist or has been deleted.';
  }

  // 409 - Conflict (duplicate user, email, etc)
  if (status === 409) {
    return 'Username or email already exists. Please use different credentials.';
  }

  // 429 - Rate Limited
  if (status === 429) {
    return 'Too many requests. Please wait a moment and try again.';
  }

  // 5xx - Server errors
  if (status >= 500) {
    return 'Server error. Please try again later.';
  }

  // Fallback for other errors
  return data?.message || 'An error occurred. Please try again.';
};

/**
 * Check if error is fatal (app shouldn't continue)
 */
export const isFatalError = (error) => {
  if (!error.response) {
    return error.message?.includes('Network') || error.message?.includes('CORS');
  }
  return false;
};

/**
 * Check if should redirect to login (401 Unauthorized)
 */
export const shouldRedirectToLogin = (error) => {
  return error.response?.status === 401;
};
