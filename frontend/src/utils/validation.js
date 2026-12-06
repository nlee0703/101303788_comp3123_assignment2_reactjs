// Client-side checks that match the backend rules. They only help the user;
// the backend still validates everything.

export const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

export function validateSignup({ username, email, password, confirmPassword }) {
  const errors = {};
  if (!username) errors.username = 'Username is required';
  else if (username.length < 3 || username.length > 30) errors.username = 'Username must be 3 to 30 characters';
  else if (!/^[A-Za-z0-9_.-]+$/.test(username)) errors.username = 'Only letters, numbers, _ . and - are allowed';

  if (!email) errors.email = 'Email is required';
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'Enter a valid email address';

  if (!password) errors.password = 'Password is required';
  else if (password.length < 8 || password.length > 64) errors.password = 'Password must be 8 to 64 characters';
  else if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
    errors.password = 'Password needs an uppercase letter, a lowercase letter and a number';
  }

  if (confirmPassword !== password) errors.confirmPassword = 'Passwords do not match';
  return errors;
}

export function validateLogin({ identifier, password }) {
  const errors = {};
  if (!identifier) errors.identifier = 'Username or email is required';
  else if (identifier.includes('@') && !EMAIL_PATTERN.test(identifier)) errors.identifier = 'Enter a valid email address';
  if (!password) errors.password = 'Password is required';
  return errors;
}

export function validateEmployee(values) {
  const errors = {};
  if (!values.first_name.trim()) errors.first_name = 'First name is required';
  if (!values.last_name.trim()) errors.last_name = 'Last name is required';
  if (!values.email.trim()) errors.email = 'Email is required';
  else if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = 'Enter a valid email address';
  if (!values.position.trim()) errors.position = 'Position is required';
  if (!values.department.trim()) errors.department = 'Department is required';
  if (values.salary === '') errors.salary = 'Salary is required';
  else if (!(Number(values.salary) > 0)) errors.salary = 'Salary must be a positive number';
  if (!values.date_of_joining) errors.date_of_joining = 'Date of joining is required';
  return errors;
}

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_IMAGE_MB = 2;

// Returns an error message, or '' if the picture is OK
export function validatePicture(file) {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return 'Picture must be a JPEG, PNG or WebP image';
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) return `Picture must be ${MAX_IMAGE_MB} MB or smaller`;
  return '';
}
