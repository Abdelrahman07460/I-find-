import React, { useState } from "react";
import { Container, Form, Button, Card, Alert } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { auth } from "../../config/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);
      // 1. Try to Login with Firebase
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      // 2. Check if they verified their email
      if (!userCredential.user.emailVerified) {
        alert(
          "Warning: Your email is not verified yet. Please check your inbox."
        );
      }

      // 3. Success! Go to Home
      navigate("/");
    } catch (err) {
      console.error(err);
      setError("Invalid email or password.");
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
      <Container style={{ maxWidth: "400px" }}>
        <Card className="shadow-lg p-4">
          <Card.Body>
            <h2 className="text-center mb-4 text-danger fw-bold">
              i-Find Login
            </h2>

            {error && <Alert variant="danger">{error}</Alert>}

            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-3">
                <Form.Label>Email address</Form.Label>
                <Form.Control
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Password</Form.Label>
                <Form.Control
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </Form.Group>

              <Button
                variant="danger"
                type="submit"
                className="w-100 mt-2"
                disabled={loading}
              >
                {loading ? "Logging in..." : "Login"}
              </Button>
            </Form>

            <p
              className="text-center mt-3"
              style={{ fontSize: "1rem", color: "#6c757d" }}
            >
              Don't have an account? <br />
              <Link
                to="/register"
                className="text-danger fw-bold"
                style={{ textDecoration: "none", fontSize: "15px" }}
              >
                Register here
              </Link>
            </p>
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
};

export default Login;
