// src/components/Navigation.jsx
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Navbar, Container, Nav, NavDropdown } from "react-bootstrap";
import { MapPin } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import NotificationBell from "./NotificationBell";

const Navigation = () => {
  const { currentUser, userRole, logout } = useAuth();
  const location = useLocation();

  // Check if we are exactly on the Home page ('/')
  const isHome = location.pathname === "/";

  // 1. Dynamic Navbar Style
  const navbarStyle = {
    transition: "all 0.3s ease",
    // Transparent on Home, White on other pages
    backgroundColor: isHome ? "transparent" : "#ffffff",
    // Add a shadow on white pages so it separates from the content
    boxShadow: isHome ? "none" : "0 2px 10px rgba(0,0,0,0.1)",
    zIndex: 1000,
  };

  // 2. Dynamic Text Color Class
  // If Home: 'text-light' (White). If other: 'text-dark' (Black)
  const linkClass = `nav-link text-uppercase fw-bold ${
    isHome ? "text-light" : "text-dark"
  }`;

  return (
    <Navbar expand="lg" className="position-absolute w-100" style={navbarStyle}>
      <Container>
        {/* LOGO SECTION */}
        <Navbar.Brand>
          <Link to="/" className="navbar-brand d-flex align-items-center">
            <MapPin size={40} color="#dc3545" strokeWidth={3} />
            <span
              className="mx-2 text-danger fw-bold"
              style={{ fontSize: "14px", lineHeight: "1.1" }}
            >
              UTM
              <br />
              I-FIND
            </span>
          </Link>
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="basic-navbar-nav" className="bg-light" />

        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto justify-content-end w-100 align-items-center">
            {/* STANDARD LINKS with Dynamic Color */}
            <Link to="/" className={linkClass}>
              Home
            </Link>
            <Link to="/map" className={linkClass}>
              Campus Map
            </Link>
            <Link to="/courses" className={linkClass}>
              Our courses
            </Link>
            <Link to="/events" className={linkClass}>
              Events
            </Link>
            <Link to="/qa" className={linkClass}>
              Q&A
            </Link>
            <Link to="/contact" className={`${linkClass} me-3`}>
              Contact
            </Link>

            {/* ADMIN LINK (Only visible if role is 'admin') */}
            {userRole === "admin" && (
              <Link
                to="/admin"
                className="nav-link text-uppercase fw-bold text-danger border border-danger rounded px-2 me-3"
              >
                Admin Panel
              </Link>
            )}
            <div className={isHome ? "text-light" : "text-dark"}>
              <NotificationBell />
            </div>

            {/* AUTH SECTION */}
            {currentUser ? (
              <NavDropdown
                title={
                  <span
                    className="text-danger fw-bold text-uppercase"
                    style={{ fontSize: "14px", letterSpacing: "1px" }}
                  >
                    {currentUser.name || "User"}
                  </span>
                }
                id="basic-nav-dropdown"
              >
                <NavDropdown.Item as={Link} to="/profile">
                  My Profile
                </NavDropdown.Item>
                <NavDropdown.Divider />
                <NavDropdown.Item onClick={logout}>Logout</NavDropdown.Item>
              </NavDropdown>
            ) : (
              <Link to="/login">
                <button className="btn btn-danger text-uppercase fw-bold btn-sm">
                  Login
                </button>
              </Link>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Navigation;
