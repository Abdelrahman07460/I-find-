import React, { useState } from "react";
import { Container, Form, Button, Card, Alert } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { auth, db } from "../../config/firebase"; // Connects to the file you made earlier
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

const Register = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Handle typing in the boxes
  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  // Handle the "Register" button click
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); // Clear previous errors

    if (formData.password !== formData.confirmPassword) {
      return setError("Passwords do not match!");
    }

    try {
      setLoading(true);

      // 1. Create the user in Firebase Authentication
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );
      const user = userCredential.user;

      // 2. Save user details to Firestore Database (so we can find them later)
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        name: formData.name,
        email: formData.email,
        role: "user", // Default role
        isActive: true, // Account is active
        createdAt: new Date().toISOString(),
      });

      // 3. Send the Verification Email
      await sendEmailVerification(user);

      alert(
        "Account created successfully! Please check your email inbox to verify."
      );
      navigate("/login"); // Send them to login page
    } catch (err) {
      console.error(err);
      // Show a nice error message (remove "Firebase: " text)
      setError(err.message.replace("Firebase: ", ""));
    }
    setLoading(false);
  };

  return (
    <div
      className="d-flex align-items-center justify-content-center"
      style={{
        minHeight: "100vh",
        backgroundColor: "#f8f9fa",
        paddingTop: "80px",
      }}
    >
      <Container style={{ maxWidth: "500px" }}>
        <Card className="shadow-lg p-4">
          <Card.Body>
            <h2 className="text-center mb-4 text-danger fw-bold">
              Create Account
            </h2>

            {error && <Alert variant="danger">{error}</Alert>}

            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-3">
                <Form.Label>Full Name</Form.Label>
                <Form.Control
                  name="name"
                  type="text"
                  placeholder="Abdelrahman Rashad"
                  onChange={handleChange}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Email address</Form.Label>
                <Form.Control
                  name="email"
                  type="email"
                  placeholder="student@utm.my"
                  onChange={handleChange}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Password</Form.Label>
                <Form.Control
                  name="password"
                  type="password"
                  placeholder="******"
                  onChange={handleChange}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Confirm Password</Form.Label>
                <Form.Control
                  name="confirmPassword"
                  type="password"
                  placeholder="******"
                  onChange={handleChange}
                  required
                />
              </Form.Group>

              <Button
                variant="danger"
                type="submit"
                className="w-100 mt-2"
                disabled={loading}
              >
                {loading ? "Creating Account..." : "Register"}
              </Button>
            </Form>

            <div className="text-center mt-3">
              <small>
                Already have an account? <br />
                <Link
                  to="/login"
                  className="text-danger fw-bold"
                  style={{ textDecoration: "none", fontSize: "15px" }}
                >
                  Login here
                </Link>
              </small>
            </div>
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
};

export default Register;
