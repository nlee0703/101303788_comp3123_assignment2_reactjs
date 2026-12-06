import { Button, Modal } from 'react-bootstrap';

// Asks "are you sure?" before an employee is deleted
export default function ConfirmDeleteModal({ employee, deleting, onConfirm, onCancel }) {
  return (
    <Modal show={Boolean(employee)} onHide={onCancel} centered>
      <Modal.Header closeButton>
        <Modal.Title>Delete employee</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        Are you sure you want to delete <strong>{employee?.first_name} {employee?.last_name}</strong>?
        This cannot be undone.
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onCancel} disabled={deleting}>Cancel</Button>
        <Button variant="danger" onClick={onConfirm} disabled={deleting}>
          {deleting ? 'Deleting…' : 'Delete'}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
