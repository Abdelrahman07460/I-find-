import React, { useState, useEffect } from "react";
import {
  Container,
  Card,
  Form,
  Button,
  Alert,
  Row,
  Col,
} from "react-bootstrap";
import { useAuth } from "../../context/AuthContext";
import { db } from "../../config/firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";

const Profile = () => {
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const [userData, setUserData] = useState({
    name: "",
    email: "",
    course: "",
    year: "",
    bio: "",
  });

  // Fetch data when page loads
  useEffect(() => {
    const fetchData = async () => {
      if (currentUser) {
        const docRef = doc(db, "users", currentUser.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setUserData({ ...docSnap.data() });
        }
      }
    };
    fetchData();
  }, [currentUser]);

  const handleChange = (e) => {
    setUserData({ ...userData, [e.target.name]: e.target.value });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    try {
      const docRef = doc(db, "users", currentUser.uid);
      await updateDoc(docRef, {
        name: userData.name,
        course: userData.course,
        year: userData.year,
        bio: userData.bio,
      });
      setMsg("Profile updated successfully!");
    } catch (error) {
      console.error("Error updating profile: ", error);
      setMsg("Error updating profile.");
    }
    setLoading(false);
  };

  return (
    <div
      style={{
        paddingTop: "100px",
        minHeight: "100vh",
        backgroundColor: "#f8f9fa",
      }}
    >
      <Container>
        <h2 className="text-center mb-4 text-danger fw-bold">My Profile</h2>
        <Row className="justify-content-center">
          <Col md={8}>
            <Card className="shadow-sm">
              <Card.Body>
                {msg && (
                  <Alert variant={msg.includes("Error") ? "danger" : "success"}>
                    {msg}
                  </Alert>
                )}

                <Form onSubmit={handleUpdate}>
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-bold">
                      Email (Cannot be changed)
                    </Form.Label>
                    <Form.Control
                      type="email"
                      value={userData.email}
                      disabled
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label className="fw-bold">Full Name</Form.Label>
                    <Form.Control
                      name="name"
                      type="text"
                      value={userData.name || ""}
                      onChange={handleChange}
                    />
                  </Form.Group>

                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label className="fw-bold">
                          Course / Faculty
                        </Form.Label>
                        <Form.Control
                          name="course"
                          type="text"
                          placeholder="e.g. Software Engineering"
                          value={userData.course || ""}
                          onChange={handleChange}
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label className="fw-bold">
                          Year of Study
                        </Form.Label>
                        <Form.Control
                          name="year"
                          type="text"
                          placeholder="e.g. 4th Year"
                          value={userData.year || ""}
                          onChange={handleChange}
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <Form.Group className="mb-3">
                    <Form.Label className="fw-bold">Bio / About Me</Form.Label>
                    <Form.Control
                      name="bio"
                      as="textarea"
                      rows={3}
                      placeholder="Tell us a bit about yourself..."
                      value={userData.bio || ""}
                      onChange={handleChange}
                    />
                  </Form.Group>

                  <Button variant="danger" type="submit" disabled={loading}>
                    {loading ? "Saving..." : "Save Changes"}
                  </Button>
                </Form>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Profile;
