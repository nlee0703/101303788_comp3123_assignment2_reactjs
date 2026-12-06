import { Fragment, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Card, Col, Image, Row, Spinner } from 'react-bootstrap';
import { deleteEmployee, getEmployee, pictureSrc } from '../api/employees';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import ErrorAlert from '../components/ErrorAlert';
import { getErrorMessage } from '../utils/errors';
import { formatDate, formatSalary } from '../utils/format';

export default function EmployeeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const { data: employee, isLoading, error } = useQuery({
    queryKey: ['employee', id],
    queryFn: () => getEmployee(id)
  });

  async function confirmDelete() {
    setDeleting(true);
    try {
      await deleteEmployee(id);
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      navigate('/employees', { state: { message: `${employee.first_name} ${employee.last_name} was deleted.` } });
    } catch (err) {
      setDeleteError(getErrorMessage(err));
      setDeleting(false);
      setConfirming(false);
    }
  }

  if (isLoading) return <div className="text-center py-5"><Spinner role="status" /></div>;
  if (error) {
    return (
      <>
        <ErrorAlert error={error} />
        <Button as={Link} to="/employees" variant="secondary">Back to list</Button>
      </>
    );
  }

  const details = [
    ['First name', employee.first_name],
    ['Last name', employee.last_name],
    ['Email', employee.email],
    ['Position', employee.position],
    ['Department', employee.department],
    ['Salary', formatSalary(employee.salary)],
    ['Date of joining', formatDate(employee.date_of_joining)],
    ['Created', new Date(employee.created_at).toLocaleString('en-CA')],
    ['Last updated', new Date(employee.updated_at).toLocaleString('en-CA')]
  ];

  return (
    <Card className="shadow-sm">
      <Card.Body className="p-4">
        <h1 className="h3 mb-4">Employee Details</h1>
        {deleteError && <Alert variant="danger">{deleteError}</Alert>}
        <Row className="g-4">
          <Col md="auto" className="text-center">
            <Image src={pictureSrc(employee)} alt={`${employee.first_name} ${employee.last_name}`} className="avatar-lg border" />
          </Col>
          <Col>
            <dl className="row mb-0">
              {details.map(([label, value]) => (
                <Fragment key={label}>
                  <dt className="col-sm-4">{label}</dt>
                  <dd className="col-sm-8">{value}</dd>
                </Fragment>
              ))}
            </dl>
          </Col>
        </Row>
        <div className="d-flex flex-wrap gap-2 mt-4">
          <Button as={Link} to={`/employees/${id}/edit`} variant="warning">Update</Button>
          <Button variant="danger" onClick={() => setConfirming(true)}>Delete</Button>
          <Button as={Link} to="/employees" variant="outline-secondary">Back to list</Button>
        </div>
      </Card.Body>
      <ConfirmDeleteModal
        employee={confirming ? employee : null} deleting={deleting}
        onConfirm={confirmDelete} onCancel={() => setConfirming(false)}
      />
    </Card>
  );
}
