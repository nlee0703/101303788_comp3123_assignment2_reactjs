import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Card, Spinner } from 'react-bootstrap';
import { getEmployee, pictureSrc, updateEmployee } from '../api/employees';
import EmployeeForm from '../components/EmployeeForm';
import ErrorAlert from '../components/ErrorAlert';
import { toInputDate } from '../utils/format';

export default function EditEmployee() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Loads the current data so the form can be pre-filled.
  // If the employee belongs to another user, the backend answers 403 and the form is not shown.
  const { data: employee, isLoading, error } = useQuery({
    queryKey: ['employee', id],
    queryFn: () => getEmployee(id)
  });

  async function handleSubmit(formData) {
    const updated = await updateEmployee(id, formData);
    queryClient.invalidateQueries({ queryKey: ['employees'] });
    queryClient.setQueryData(['employee', id], updated);
    navigate('/employees', { state: { message: `${updated.first_name} ${updated.last_name} was updated.` } });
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

  const initialValues = {
    first_name: employee.first_name,
    last_name: employee.last_name,
    email: employee.email,
    position: employee.position,
    department: employee.department,
    salary: String(employee.salary),
    date_of_joining: toInputDate(employee.date_of_joining)
  };

  return (
    <Card className="shadow-sm">
      <Card.Body className="p-4">
        <h1 className="h3 mb-4">Update Employee</h1>
        <EmployeeForm
          initialValues={initialValues}
          currentPicture={employee.profile_picture ? pictureSrc(employee) : null}
          submitLabel="Save changes"
          onSubmit={handleSubmit}
        />
      </Card.Body>
    </Card>
  );
}
