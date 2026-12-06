import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Card } from 'react-bootstrap';
import { createEmployee } from '../api/employees';
import EmployeeForm from '../components/EmployeeForm';

export default function AddEmployee() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  async function handleSubmit(formData) {
    const employee = await createEmployee(formData);
    queryClient.invalidateQueries({ queryKey: ['employees'] });
    navigate('/employees', { state: { message: `${employee.first_name} ${employee.last_name} was added.` } });
  }

  return (
    <Card className="shadow-sm">
      <Card.Body className="p-4">
        <h1 className="h3 mb-4">Add Employee</h1>
        <EmployeeForm submitLabel="Save employee" onSubmit={handleSubmit} />
      </Card.Body>
    </Card>
  );
}
