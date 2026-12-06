import client from './client';

// credentials: { username, password } or { email, password }
export async function loginRequest(credentials) {
  const res = await client.post('/user/login', credentials);
  return res.data;
}

export async function signupRequest(user) {
  const res = await client.post('/user/signup', user);
  return res.data;
}
