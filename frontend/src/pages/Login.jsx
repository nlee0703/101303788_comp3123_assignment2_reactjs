import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Alert, Button, Card, Form, Spinner } from 'react-bootstrap';
import { loginRequest } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import ErrorAlert from '../components/ErrorAlert';
import { validateLogin } from '../utils/validation';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [values, setValues] = useState({ identifier: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);

  // Message passed from the signup page, or the redirect after a 401 (expired/invalid token)
  const info = location.state?.message
    || (searchParams.get('expired') ? 'Your session has expired or is no longer valid. Please log in again.' : '');

  function handleChange(e) {
    setValues({ ...values, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validateLogin(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    // The backend accepts username + password OR email + password
    const identifier = values.identifier.trim();
    const credentials = identifier.includes('@')
      ? { email: identifier, password: values.password }
      : { username: identifier, password: values.password };

    setSubmitting(true);
    setServerError(null);
    try {
      const data = await loginRequest(credentials);
      login(data.jwt_token, data.user);
      navigate('/employees', { replace: true });
    } catch (err) {
      setServerError(err);
      setSubmitting(false);
    }
  }

  return (
    <Card className="auth-card shadow-sm">
      <Card.Body className="p-4">
        <h1 className="h3 mb-4">Login</h1>
        {info && !serverError && <Alert variant="info">{info}</Alert>}
        <ErrorAlert error={serverError} />

        <Form noValidate onSubmit={handleSubmit}>
          <Form.Group className="mb-3" controlId="identifier">
            <Form.Label>Username or email</Form.Label>
            <Form.Control
              name="identifier" value={values.identifier} onChange={handleChange}
              isInvalid={Boolean(errors.identifier)} autoComplete="username" autoFocus
            />
            <Form.Control.Feedback type="invalid">{errors.identifier}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-4" controlId="password">
            <Form.Label>Password</Form.Label>
            <Form.Control
              type="password" name="password" value={values.password} onChange={handleChange}
              isInvalid={Boolean(errors.password)} autoComplete="current-password"
            />
            <Form.Control.Feedback type="invalid">{errors.password}</Form.Control.Feedback>
          </Form.Group>

          <Button type="submit" className="w-100" disabled={submitting}>
            {submitting && <Spinner size="sm" className="me-2" />}
            Login
          </Button>
        </Form>

        <p className="mt-3 mb-0 text-center">
          No account? <Link to="/signup">Sign up</Link>
        </p>
      </Card.Body>
    </Card>
  );
}
