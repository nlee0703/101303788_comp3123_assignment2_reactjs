// Turns an Axios error into a short message for the user.
// Raw error objects and stack traces are never shown.
export function getErrorMessage(error) {
  if (!error?.response) {
    return 'Cannot reach the server. Check that the backend is running and try again.';
  }
  const { status, data } = error.response;
  if (status === 429) return data?.message || 'Too many requests. Please wait a few minutes and try again.';
  if (status === 403) return 'You do not have permission to access this employee.';
  if (status === 404) return 'Employee not found.';
  if (status >= 500) return 'Something went wrong on the server. Please try again later.';
  return data?.message || 'The request failed. Please try again.';
}

// Field-level validation errors sent by the backend: [{ field, message }]
export function getFieldErrors(error) {
  return error?.response?.data?.errors || [];
}
