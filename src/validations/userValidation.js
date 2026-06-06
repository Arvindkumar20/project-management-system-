/**
 * User Validation Utilities
 * Comprehensive validation for user forms including login, signup, profile update, and password management
 */

/**
 * Validate email format
 * @param {string} email - Email address to validate
 * @returns {string|null} - Error message or null if valid
 */
export const validateEmail = (email) => {
  if (!email) {
    return 'Email is required';
  }
  
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(email)) {
    return 'Please enter a valid email address';
  }
  
  // Check for common disposable email domains
  const disposableDomains = [
    'tempmail.com', 'throwaway.com', 'mailinator.com', 'guerrillamail.com',
    '10minutemail.com', 'yopmail.com', 'trashmail.com', 'fakeinbox.com',
    'spamgourmet.com', 'mailnator.com', 'temp-mail.org', 'dispostable.com'
  ];
  
  const domain = email.split('@')[1];
  if (disposableDomains.includes(domain)) {
    return 'Please use a valid email address (disposable emails are not allowed)';
  }
  
  // Check for maximum length
  if (email.length > 100) {
    return 'Email address is too long (maximum 100 characters)';
  }
  
  return null;
};

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @param {Object} options - Validation options
 * @returns {Object} - Validation result with isValid and errors array
 */
export const validatePassword = (password, options = {}) => {
  const errors = [];
  const {
    minLength = 8,
    maxLength = 50,
    requireUppercase = true,
    requireLowercase = true,
    requireNumbers = true,
    requireSpecialChars = true,
    requireNoSpaces = true
  } = options;
  
  if (!password) {
    errors.push('Password is required');
    return { isValid: false, errors };
  }
  
  if (password.length < minLength) {
    errors.push(`Password must be at least ${minLength} characters long`);
  }
  
  if (password.length > maxLength) {
    errors.push(`Password cannot exceed ${maxLength} characters`);
  }
  
  if (requireUppercase && !/(?=.*[A-Z])/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  if (requireLowercase && !/(?=.*[a-z])/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  if (requireNumbers && !/(?=.*\d)/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  if (requireSpecialChars && !/(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?])/.test(password)) {
    errors.push('Password must contain at least one special character (!@#$%^&*)');
  }
  
  if (requireNoSpaces && /\s/.test(password)) {
    errors.push('Password cannot contain spaces');
  }
  
  // Check for common weak passwords
  const commonPasswords = [
    'password', 'password123', '12345678', 'qwerty123', 'admin123',
    'letmein123', 'welcome123', 'monkey123', 'dragon123', 'master123'
  ];
  
  if (commonPasswords.includes(password.toLowerCase())) {
    errors.push('Password is too common. Please choose a stronger password');
  }
  
  // Check for sequential characters
  const sequential = /(?:0123|1234|2345|3456|4567|5678|6789|7890|abcd|bcde|cdef|defg|efgh|fghi|ghij|hijk|ijkl|jklm|klmn|lmno|mnop|nopq|opqr|pqrs|qrst|rstu|stuv|tuvw|uvwx|vwxy|wxyz)/i;
  if (sequential.test(password)) {
    errors.push('Password contains sequential characters which are too easy to guess');
  }
  
  // Check for repeated characters
  if (/(.)\1{2,}/.test(password)) {
    errors.push('Password contains repeated characters (e.g., "aaa") which are too easy to guess');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Validate name
 * @param {string} name - Name to validate
 * @returns {string|null} - Error message or null if valid
 */
export const validateName = (name) => {
  if (!name) {
    return 'Name is required';
  }
  
  if (name.length < 2) {
    return 'Name must be at least 2 characters long';
  }
  
  if (name.length > 50) {
    return 'Name cannot exceed 50 characters';
  }
  
  // Allow letters, spaces, hyphens, and apostrophes
  const nameRegex = /^[a-zA-Z\s\-']+$/;
  if (!nameRegex.test(name)) {
    return 'Name can only contain letters, spaces, hyphens, and apostrophes';
  }
  
  // Check for excessive whitespace
  if (/\s{2,}/.test(name)) {
    return 'Name cannot contain multiple consecutive spaces';
  }
  
  return null;
};

/**
 * Validate user role
 * @param {string} role - Role to validate
 * @returns {string|null} - Error message or null if valid
 */
export const validateRole = (role) => {
  if (!role) {
    return 'Role is required';
  }
  
  const validRoles = ['admin', 'user'];
  if (!validRoles.includes(role)) {
    return 'Invalid role selected';
  }
  
  return null;
};

/**
 * Validate login form
 * @param {Object} values - Form values
 * @returns {Object} - Validation errors object
 */
export const validateLogin = (values) => {
  const errors = {};
  
  // Email validation
  const emailError = validateEmail(values.email);
  if (emailError) errors.email = emailError;
  
  // Password validation (just check if present for login)
  if (!values.password) {
    errors.password = 'Password is required';
  }
  
  return errors;
};

/**
 * Validate signup form
 * @param {Object} values - Form values
 * @returns {Object} - Validation errors object
 */
export const validateSignup = (values) => {
  const errors = {};
  
  // Name validation
  const nameError = validateName(values.name);
  if (nameError) errors.name = nameError;
  
  // Email validation
  const emailError = validateEmail(values.email);
  if (emailError) errors.email = emailError;
  
  // Password validation
  const passwordValidation = validatePassword(values.password);
  if (!passwordValidation.isValid) {
    errors.password = passwordValidation.errors[0]; // Show first error
  }
  
  // Confirm password validation
  if (!values.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password';
  } else if (values.password !== values.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match';
  }
  
  // Terms acceptance
  if (!values.terms) {
    errors.terms = 'You must accept the terms and conditions';
  }
  
  return errors;
};

/**
 * Validate user creation (Admin)
 * @param {Object} values - Form values
 * @param {boolean} isEdit - Whether this is an edit operation
 * @returns {Object} - Validation errors object
 */
export const validateUser = (values, isEdit = false) => {
  const errors = {};
  
  // Name validation
  const nameError = validateName(values.name);
  if (nameError) errors.name = nameError;
  
  // Email validation
  const emailError = validateEmail(values.email);
  if (emailError) errors.email = emailError;
  
  // Password validation (only for new users or when password is provided in edit)
  if (!isEdit || (isEdit && values.password)) {
    if (!values.password) {
      errors.password = 'Password is required';
    } else {
      const passwordValidation = validatePassword(values.password);
      if (!passwordValidation.isValid) {
        errors.password = passwordValidation.errors[0];
      }
      
      // Confirm password validation
      if (!values.confirmPassword) {
        errors.confirmPassword = 'Please confirm the password';
      } else if (values.password !== values.confirmPassword) {
        errors.confirmPassword = 'Passwords do not match';
      }
    }
  }
  
  // Role validation
  if (values.role) {
    const roleError = validateRole(values.role);
    if (roleError) errors.role = roleError;
  }
  
  return errors;
};

/**
 * Validate profile update
 * @param {Object} values - Form values
 * @returns {Object} - Validation errors object
 */
export const validateProfile = (values) => {
  const errors = {};
  
  // Name validation
  const nameError = validateName(values.name);
  if (nameError) errors.name = nameError;
  
  // Password change validation (if current password is provided)
  if (values.currentPassword) {
    if (!values.newPassword) {
      errors.newPassword = 'New password is required when changing password';
    } else {
      const passwordValidation = validatePassword(values.newPassword);
      if (!passwordValidation.isValid) {
        errors.newPassword = passwordValidation.errors[0];
      }
      
      if (!values.confirmNewPassword) {
        errors.confirmNewPassword = 'Please confirm your new password';
      } else if (values.newPassword !== values.confirmNewPassword) {
        errors.confirmNewPassword = 'Passwords do not match';
      }
    }
  }
  
  return errors;
};

/**
 * Validate forgot password request
 * @param {Object} values - Form values
 * @returns {Object} - Validation errors object
 */
export const validateForgotPassword = (values) => {
  const errors = {};
  
  const emailError = validateEmail(values.email);
  if (emailError) errors.email = emailError;
  
  return errors;
};

/**
 * Validate reset password
 * @param {Object} values - Form values
 * @returns {Object} - Validation errors object
 */
export const validateResetPassword = (values) => {
  const errors = {};
  
  // New password validation
  const passwordValidation = validatePassword(values.newPassword);
  if (!passwordValidation.isValid) {
    errors.newPassword = passwordValidation.errors[0];
  }
  
  // Confirm password validation
  if (!values.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password';
  } else if (values.newPassword !== values.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match';
  }
  
  return errors;
};

/**
 * Get password strength level
 * @param {string} password - Password to check
 * @returns {Object} - Strength level and score
 */
export const getPasswordStrength = (password) => {
  if (!password) {
    return { level: 'none', score: 0, message: 'Enter a password' };
  }
  
  let score = 0;
  const checks = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    numbers: /\d/.test(password),
    special: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password),
    noSpaces: !/\s/.test(password)
  };
  
  // Calculate score
  if (checks.length) score++;
  if (checks.uppercase) score++;
  if (checks.lowercase) score++;
  if (checks.numbers) score++;
  if (checks.special) score++;
  if (checks.noSpaces) score++;
  
  // Normalize score to 0-5 range
  score = Math.min(5, Math.floor(score / 1.2));
  
  let level, color, message;
  if (score <= 1) {
    level = 'weak';
    color = 'red';
    message = 'Weak password - add more variety';
  } else if (score <= 3) {
    level = 'medium';
    color = 'yellow';
    message = 'Medium password - could be stronger';
  } else {
    level = 'strong';
    color = 'green';
    message = 'Strong password!';
  }
  
  return {
    score,
    level,
    color,
    message,
    checks
  };
};

/**
 * Format validation errors for display
 * @param {Object} errors - Validation errors object
 * @returns {Object} - Formatted errors
 */
export const formatValidationErrors = (errors) => {
  const formatted = {};
  
  for (const [field, error] of Object.entries(errors)) {
    if (typeof error === 'string') {
      formatted[field] = error;
    } else if (Array.isArray(error)) {
      formatted[field] = error[0];
    }
  }
  
  return formatted;
};

/**
 * Check if a form has any errors
 * @param {Object} errors - Validation errors object
 * @returns {boolean} - True if there are errors
 */
export const hasErrors = (errors) => {
  return Object.keys(errors).length > 0;
};

/**
 * Get all error messages as an array
 * @param {Object} errors - Validation errors object
 * @returns {Array} - Array of error messages
 */
export const getErrorMessages = (errors) => {
  return Object.values(errors).filter(error => error);
};

/**
 * Real-time validation for a single field
 * @param {string} field - Field name
 * @param {any} value - Field value
 * @param {Object} allValues - All form values
 * @returns {string|null} - Error message or null
 */
export const validateField = (field, value, allValues = {}) => {
  switch (field) {
    case 'name':
      return validateName(value);
    case 'email':
      return validateEmail(value);
    case 'password':
      const result = validatePassword(value);
      return result.isValid ? null : result.errors[0];
    case 'confirmPassword':
      if (!value) return 'Please confirm your password';
      if (value !== allValues.password) return 'Passwords do not match';
      return null;
    case 'confirmNewPassword':
      if (!value) return 'Please confirm your new password';
      if (value !== allValues.newPassword) return 'Passwords do not match';
      return null;
    case 'currentPassword':
      if (allValues.newPassword && !value) {
        return 'Current password is required to set a new password';
      }
      return null;
    case 'role':
      return validateRole(value);
    case 'terms':
      if (!value) return 'You must accept the terms and conditions';
      return null;
    default:
      return null;
  }
};

// Export all validators as default object
export default {
  validateEmail,
  validatePassword,
  validateName,
  validateRole,
  validateLogin,
  validateSignup,
  validateUser,
  validateProfile,
  validateForgotPassword,
  validateResetPassword,
  getPasswordStrength,
  formatValidationErrors,
  hasErrors,
  getErrorMessages,
  validateField
};