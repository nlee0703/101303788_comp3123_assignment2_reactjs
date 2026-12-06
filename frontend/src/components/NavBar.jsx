import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Button, Container, Nav, Navbar } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';

// The links change depending on whether the user is logged in
export default function NavBar() {
  const { isLoggedIn, user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    // replace: the protected page is removed from history, so Back cannot return to it
    navigate('/login', { replace: true });
  }

  return (
    <Navbar bg="dark" variant="dark" expand="md">
      <Container>
        <Navbar.Brand as={Link} to="/">Employee Management</Navbar.Brand>
        <Navbar.Toggle aria-controls="main-nav" />
        <Navbar.Collapse id="main-nav">
          {isLoggedIn ? (
            <>
              <Nav className="me-auto">
                <Nav.Link as={NavLink} to="/employees" end>Employees</Nav.Link>
                <Nav.Link as={NavLink} to="/employees/add">Add Employee</Nav.Link>
              </Nav>
              <Navbar.Text className="me-3">Signed in as <strong>{user?.username}</strong></Navbar.Text>
              <Button variant="outline-light" size="sm" onClick={handleLogout}>Logout</Button>
            </>
          ) : (
            <Nav className="ms-auto">
              <Nav.Link as={NavLink} to="/login">Login</Nav.Link>
              <Nav.Link as={NavLink} to="/signup">Sign up</Nav.Link>
            </Nav>
          )}
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
