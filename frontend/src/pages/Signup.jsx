import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Card, Form, Spinner } from 'react-bootstrap';
import { signupRequest } from '../api/auth';
import ErrorAlert from '../components/ErrorAlert';
import { getFieldErrors } from '../utils/errors';
import { validateSignup } from '../utils/validation';

export default function Signup() {
  const navigate = useNavigate();
  const [values, setValues] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);

  function handleChange(e) {
    setValues({ ...values, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validateSignup(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    setServerError(null);
    try {
      await signupRequest({ username: values.username.trim(), email: values.email.trim(), password: values.password });
      navigate('/login', { state: { message: 'Account created. You can now log in.' } });
    } catch (err) {
      setServerError(err);
      const byField = {};
      getFieldErrors(err).forEach((fe) => { byField[fe.field] = fe.message; });
      setErrors(byField);
      setSubmitting(false);
    }
  }

  function field(name, label, type, autoComplete, help) {
    return (
      <Form.Group className="mb-3" controlId={name}>
        <Form.Label>{label}</Form.Label>
        <Form.Control
          type={type} name={name} value={values[name]} onChange={handleChange}
          isInvalid={Boolean(errors[name])} autoComplete={autoComplete}
        />
        {help && <Form.Text muted>{help}</Form.Text>}
        <Form.Control.Feedback type="invalid">{errors[name]}</Form.Control.Feedback>
      </Form.Group>
    );
  }

  return (
    <Card className="auth-card shadow-sm">
      <Card.Body className="p-4">
        <h1 className="h3 mb-4">Sign up</h1>
        <ErrorAlert error={serverError} />

        <Form noValidate onSubmit={handleSubmit}>
          {field('username', 'Username', 'text', 'username', '3–30 characters: letters, numbers, _ . -')}
          {field('email', 'Email', 'email', 'email')}
          {field('password', 'Password', 'password', 'new-password', '8–64 characters with an uppercase letter, a lowercase letter and a number')}
          {field('confirmPassword', 'Confirm password', 'password', 'new-password')}

          <Button type="submit" className="w-100 mt-2" disabled={submitting}>
            {submitting && <Spinner size="sm" className="me-2" />}
            Create account
          </Button>
        </Form>

        <p className="mt-3 mb-0 text-center">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </Card.Body>
    </Card>
  );
}
