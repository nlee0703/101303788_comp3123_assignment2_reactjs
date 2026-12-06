import { Alert } from 'react-bootstrap';
import { getErrorMessage, getFieldErrors } from '../utils/errors';

// Shows a friendly message for a failed request, plus any field errors from the backend
export default function ErrorAlert({ error }) {
  if (!error) return null;
  const fieldErrors = getFieldErrors(error);
  return (
    <Alert variant="danger" role="alert">
      {getErrorMessage(error)}
      {fieldErrors.length > 0 && (
        <ul className="mb-0 mt-2">
          {fieldErrors.map((e) => <li key={e.field + e.message}>{e.message}</li>)}
        </ul>
      )}
    </Alert>
  );
}
