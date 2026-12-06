import client, { API_URL } from './client';

export async function getEmployees() {
  const res = await client.get('/emp/employees');
  return res.data.employees;
}

// Calls the backend search API. Only non-empty values are sent.
export async function searchEmployees({ department, position }) {
  const params = {};
  if (department) params.department = department;
  if (position) params.position = position;
  const res = await client.get('/emp/employees/search', { params });
  return res.data.employees;
}

export async function getEmployee(id) {
  const res = await client.get(`/emp/employees/${id}`);
  return res.data.employee;
}

// formData is a FormData object (multipart/form-data) so a picture can be included
export async function createEmployee(formData) {
  const res = await client.post('/emp/employees', formData);
  return res.data.employee;
}

export async function updateEmployee(id, formData) {
  const res = await client.put(`/emp/employees/${id}`, formData);
  return res.data.employee;
}

export async function deleteEmployee(id) {
  await client.delete('/emp/employees', { params: { eid: id } });
}

// Full URL of an employee's picture, or the placeholder image if there is none
export function pictureSrc(employee) {
  return employee?.profile_picture ? `${API_URL}${employee.profile_picture}` : '/placeholder-avatar.svg';
}
