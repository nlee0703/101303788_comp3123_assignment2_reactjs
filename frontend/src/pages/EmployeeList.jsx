import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, Badge, Button, Card, Col, Form, Image, Row, Spinner, Table } from 'react-bootstrap';
import { deleteEmployee, getEmployees, pictureSrc, searchEmployees } from '../api/employees';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import ErrorAlert from '../components/ErrorAlert';
import useDebounce from '../hooks/useDebounce';
import { getErrorMessage } from '../utils/errors';
import { formatDate, formatSalary } from '../utils/format';

export default function EmployeeList() {
  const location = useLocation();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [message, setMessage] = useState(location.state?.message || '');
  const [deleteError, setDeleteError] = useState('');

  // The success message is shown once; remove it from history so a refresh does not show it again
  useEffect(() => {
    if (location.state?.message) navigate('.', { replace: true, state: null });
  }, [location.state, navigate]);

  // Search inputs (controlled) and their debounced values
  const [department, setDepartment] = useState('');
  const [position, setPosition] = useState('');
  const search = {
    department: useDebounce(department.trim()),
    position: useDebounce(position.trim())
  };
  const isSearching = Boolean(search.department || search.position);

  // With search text: call the backend search API. Without: get the full list.
  const { data: employees, isLoading, error } = useQuery({
    queryKey: ['employees', search],
    queryFn: () => (isSearching ? searchEmployees(search) : getEmployees())
  });

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function confirmDelete() {
    setDeleting(true);
    setDeleteError('');
    try {
      await deleteEmployee(toDelete._id);
      setMessage(`${toDelete.first_name} ${toDelete.last_name} was deleted.`);
      queryClient.invalidateQueries({ queryKey: ['employees'] }); // reload the list
    } catch (err) {
      setDeleteError(getErrorMessage(err));
    }
    setDeleting(false);
    setToDelete(null);
  }

  function clearSearch() {
    setDepartment('');
    setPosition('');
  }

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h3 mb-0">Employees</h1>
        <Button as={Link} to="/employees/add">+ Add Employee</Button>
      </div>

      {message && <Alert variant="success" dismissible onClose={() => setMessage('')}>{message}</Alert>}
      {deleteError && <Alert variant="danger" dismissible onClose={() => setDeleteError('')}>{deleteError}</Alert>}

      <Card className="mb-3 shadow-sm">
        <Card.Body>
          <Form onSubmit={(e) => e.preventDefault()} role="search">
            <Row className="g-2 align-items-end">
              <Form.Group as={Col} md={5} controlId="search-department">
                <Form.Label>Search by department</Form.Label>
                <Form.Control
                  placeholder="e.g. Engineering" value={department}
                  onChange={(e) => setDepartment(e.target.value)} maxLength={100}
                />
              </Form.Group>
              <Form.Group as={Col} md={5} controlId="search-position">
                <Form.Label>Search by position</Form.Label>
                <Form.Control
                  placeholder="e.g. Developer" value={position}
                  onChange={(e) => setPosition(e.target.value)} maxLength={100}
                />
              </Form.Group>
              <Col md={2}>
                <Button variant="outline-secondary" className="w-100" onClick={clearSearch} disabled={!department && !position}>
                  Clear search
                </Button>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      {isSearching && employees && (
        <p className="text-muted">
          <Badge bg="info" className="me-2">Search results</Badge>
          {employees.length} employee(s) found
          {search.department && <> in department “{search.department}”</>}
          {search.position && <> with position “{search.position}”</>}
        </p>
      )}

      {isLoading && (
        <div className="text-center py-5"><Spinner role="status" /><div className="mt-2">Loading employees…</div></div>
      )}

      <ErrorAlert error={error} />

      {employees && employees.length === 0 && (
        <Card body className="text-center text-muted py-4">
          {isSearching
            ? 'No employees match your search.'
            : <>No employees yet. <Link to="/employees/add">Add your first employee</Link>.</>}
        </Card>
      )}

      {employees && employees.length > 0 && (
        <Table responsive hover className="bg-white shadow-sm align-middle">
          <thead className="table-dark">
            <tr>
              <th>Picture</th>
              <th>Name</th>
              <th>Position</th>
              <th>Department</th>
              <th>Salary</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((emp) => (
              <tr key={emp._id}>
                <td><Image src={pictureSrc(emp)} alt={`${emp.first_name} ${emp.last_name}`} className="avatar" /></td>
                <td>{emp.first_name} {emp.last_name}</td>
                <td>{emp.position}</td>
                <td>{emp.department}</td>
                <td>{formatSalary(emp.salary)}</td>
                <td>{formatDate(emp.date_of_joining)}</td>
                <td className="text-nowrap">
                  <Button as={Link} to={`/employees/${emp._id}`} size="sm" variant="info" className="me-1">View</Button>
                  <Button as={Link} to={`/employees/${emp._id}/edit`} size="sm" variant="warning" className="me-1">Update</Button>
                  <Button size="sm" variant="danger" onClick={() => setToDelete(emp)}>Delete</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      <ConfirmDeleteModal
        employee={toDelete} deleting={deleting}
        onConfirm={confirmDelete} onCancel={() => setToDelete(null)}
      />
    </>
  );
}
