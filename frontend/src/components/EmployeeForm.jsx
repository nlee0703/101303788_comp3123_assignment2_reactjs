import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Col, Form, Image, Row, Spinner } from 'react-bootstrap';
import ErrorAlert from './ErrorAlert';
import { getFieldErrors } from '../utils/errors';
import { ALLOWED_IMAGE_TYPES, validateEmployee, validatePicture } from '../utils/validation';

const EMPTY = {
  first_name: '', last_name: '', email: '', position: '',
  department: '', salary: '', date_of_joining: ''
};

// Used by both Add and Update. Every input is a controlled component (value + onChange).
// onSubmit receives a FormData object (multipart/form-data) so a picture can be sent.
export default function EmployeeForm({ initialValues = EMPTY, currentPicture, submitLabel, onSubmit }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [picture, setPicture] = useState(null);
  const [preview, setPreview] = useState(currentPicture);
  const [pictureError, setPictureError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);

  // Free the temporary preview URL when it is replaced or the form closes
  useEffect(() => {
    return () => { if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview); };
  }, [preview]);

  function handleChange(e) {
    setValues({ ...values, [e.target.name]: e.target.value });
  }

  // Checks the chosen image on the client and shows a preview before uploading
  function handlePictureChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    const message = validatePicture(file);
    if (message) {
      setPictureError(message);
      setPicture(null);
      setPreview(currentPicture);
      e.target.value = '';
      return;
    }
    setPictureError('');
    setPicture(file);
    setPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validateEmployee(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const formData = new FormData();
    Object.entries(values).forEach(([key, value]) => formData.append(key, String(value).trim()));
    if (picture) formData.append('profile_picture', picture);

    setSubmitting(true);
    setServerError(null);
    try {
      await onSubmit(formData);
    } catch (err) {
      setServerError(err);
      // Show the backend's field errors next to the matching inputs
      const byField = {};
      getFieldErrors(err).forEach((fe) => { byField[fe.field] = fe.message; });
      setErrors(byField);
      setSubmitting(false);
    }
  }

  // One labelled input with its error message
  function field(name, label, type = 'text', extra = {}) {
    return (
      <Form.Group as={Col} md={6} className="mb-3" controlId={name}>
        <Form.Label>{label}</Form.Label>
        <Form.Control
          type={type} name={name} value={values[name]} onChange={handleChange}
          isInvalid={Boolean(errors[name])} {...extra}
        />
        <Form.Control.Feedback type="invalid">{errors[name]}</Form.Control.Feedback>
      </Form.Group>
    );
  }

  return (
    <Form noValidate onSubmit={handleSubmit}>
      <ErrorAlert error={serverError} />

      <Row className="align-items-center mb-3">
        <Col xs="auto">
          <Image src={preview || '/placeholder-avatar.svg'} alt="Profile picture preview" className="avatar-lg border" />
        </Col>
        <Form.Group as={Col} controlId="profile_picture">
          <Form.Label>Profile picture (JPEG, PNG or WebP, max 2 MB)</Form.Label>
          <Form.Control
            type="file" accept={ALLOWED_IMAGE_TYPES.join(',')}
            onChange={handlePictureChange} isInvalid={Boolean(pictureError)}
          />
          <Form.Control.Feedback type="invalid">{pictureError}</Form.Control.Feedback>
        </Form.Group>
      </Row>

      <Row>
        {field('first_name', 'First name')}
        {field('last_name', 'Last name')}
        {field('email', 'Email', 'email')}
        {field('position', 'Position')}
        {field('department', 'Department')}
        {field('salary', 'Salary (CAD)', 'number', { min: '0.01', step: '0.01' })}
        {field('date_of_joining', 'Date of joining', 'date')}
      </Row>

      <div className="d-flex gap-2">
        <Button type="submit" disabled={submitting}>
          {submitting && <Spinner size="sm" className="me-2" />}
          {submitLabel}
        </Button>
        <Button as={Link} to="/employees" variant="outline-secondary">Cancel</Button>
      </div>
    </Form>
  );
}
