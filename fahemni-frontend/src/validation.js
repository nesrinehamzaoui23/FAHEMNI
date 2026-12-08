const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateEmail = (v) =>
  !v.trim() ? 'Email is required.' : !EMAIL.test(v.trim()) ? 'Enter a valid email address.' : '';

export const validatePassword = (v) =>
  !v ? 'Password is required.' : v.length < 8 ? 'Use at least 8 characters.' : '';

export const validateName = (v) => (v.trim().length < 3 ? 'Enter your full name (3+ characters).' : '');

export const validateConfirm = (p, c) =>
  !c ? 'Confirm your password.' : p !== c ? 'Passwords do not match.' : '';
