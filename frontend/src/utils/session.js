// The JWT and the username are kept in localStorage so the session survives a page refresh.

export function getToken() {
  const token = localStorage.getItem('token');
  if (!token || isExpired(token)) return null;
  return token;
}

export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('user'));
  } catch {
    return null;
  }
}

export function saveSession(token, user) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

// Reads the "exp" (expiry time) from the token's payload. The signature is NOT
// checked here; only the backend can verify a token. This just avoids using
// a token we already know is expired.
function isExpired(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}
