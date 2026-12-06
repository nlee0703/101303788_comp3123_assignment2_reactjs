import { Outlet } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import NavBar from './NavBar';

// Every page: navigation bar on top, page content below
export default function Layout() {
  return (
    <>
      <NavBar />
      <Container as="main" className="py-4">
        <Outlet />
      </Container>
    </>
  );
}
