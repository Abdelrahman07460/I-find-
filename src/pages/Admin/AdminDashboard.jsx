import React, { useEffect, useState } from "react";
import {
  Container,
  Table,
  Button,
  Badge,
  Card,
  Row,
  Col,
  Tab,
  Tabs,
  Form,
  Modal,
} from "react-bootstrap";
import { db } from "../../config/firebase";
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  addDoc,
  orderBy,
  query,
  where,
} from "firebase/firestore";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

const AdminDashboard = () => {
  const { userRole, currentUser } = useAuth();
  const navigate = useNavigate();

  // Data States
  const [users, setUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [locations, setLocations] = useState([]);
  const [posts, setPosts] = useState([]);
  const [courses, setCourses] = useState([]);
  const [reports, setReports] = useState([]);

  // Pending Events State
  const [pendingEvents, setPendingEvents] = useState([]);

  // NEW: State for Reviewing an Event
  const [reviewEvent, setReviewEvent] = useState(null);

  const [loading, setLoading] = useState(true);

  // Forms
  const [newLoc, setNewLoc] = useState({
    name: "",
    lat: "",
    lng: "",
    type: "Academic",
  });
  const [newCourse, setNewCourse] = useState({
    title: "",
    description: "",
    imgType: "Computer",
  });

  // Security Check
  useEffect(() => {
    if (userRole !== "admin" && userRole !== null) {
      alert("Access Denied: Admins Only.");
      navigate("/");
    }
  }, [userRole, navigate]);

  // Fetch ALL Data
  const fetchData = async () => {
    try {
      const userSnap = await getDocs(collection(db, "users"));
      setUsers(userSnap.docs.map((d) => ({ id: d.id, ...d.data() })));

      const msgQuery = query(
        collection(db, "messages"),
        orderBy("createdAt", "desc")
      );
      const msgSnap = await getDocs(msgQuery);
      setMessages(msgSnap.docs.map((d) => ({ id: d.id, ...d.data() })));

      const locSnap = await getDocs(collection(db, "locations"));
      setLocations(locSnap.docs.map((d) => ({ id: d.id, ...d.data() })));

      const postSnap = await getDocs(collection(db, "posts"));
      setPosts(postSnap.docs.map((d) => ({ id: d.id, ...d.data() })));

      const courseSnap = await getDocs(collection(db, "courses"));
      setCourses(courseSnap.docs.map((d) => ({ id: d.id, ...d.data() })));

      const reportSnap = await getDocs(
        query(collection(db, "reports"), orderBy("createdAt", "desc"))
      );
      setReports(reportSnap.docs.map((d) => ({ id: d.id, ...d.data() })));

      // Fetch Pending Events
      const pendingQuery = query(
        collection(db, "posts"),
        where("status", "==", "pending"),
        where("type", "==", "event")
      );
      const pendingSnap = await getDocs(pendingQuery);
      setPendingEvents(
        pendingSnap.docs.map((d) => ({ id: d.id, ...d.data() }))
      );
    } catch (error) {
      console.error("Error fetching admin data:", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (userRole === "admin") fetchData();
  }, [userRole]);

  // --- ACTIONS ---

  const approveEvent = async (id) => {
    if (!window.confirm("Confirm Approval? This will make the event public."))
      return;
    await updateDoc(doc(db, "posts", id), { status: "approved" });
    alert("Event Published Successfully.");
    setReviewEvent(null); // Close modal
    fetchData();
  };

  const rejectEvent = async (id) => {
    if (!window.confirm("Confirm Rejection? This will delete the request."))
      return;
    await deleteDoc(doc(db, "posts", id));
    setReviewEvent(null); // Close modal
    fetchData();
  };

  const toggleUserStatus = async (userId, currentStatus) => {
    if (!window.confirm(`Are you sure?`)) return;
    await updateDoc(doc(db, "users", userId), { isActive: !currentStatus });
    fetchData();
  };

  const dismissReport = async (reportId) => {
    if (!window.confirm("Dismiss this report?")) return;
    await deleteDoc(doc(db, "reports", reportId));
    fetchData();
  };

  const banUserFromReport = async (reportId, targetUserId) => {
    if (!window.confirm("Ban user and resolve report?")) return;
    await updateDoc(doc(db, "users", targetUserId), { isActive: false });
    await deleteDoc(doc(db, "reports", reportId));
    fetchData();
  };

  const deleteMessage = async (msgId) => {
    if (window.confirm("Delete?")) {
      await deleteDoc(doc(db, "messages", msgId));
      fetchData();
    }
  };
  const deleteLocation = async (locId) => {
    if (window.confirm("Remove?")) {
      await deleteDoc(doc(db, "locations", locId));
      fetchData();
    }
  };
  const deleteCourse = async (cId) => {
    if (window.confirm("Delete?")) {
      await deleteDoc(doc(db, "courses", cId));
      fetchData();
    }
  };

  const handleAddLocation = async (e) => {
    e.preventDefault();
    await addDoc(collection(db, "locations"), {
      name: newLoc.name,
      lat: parseFloat(newLoc.lat),
      lng: parseFloat(newLoc.lng),
      type: newLoc.type,
    });
    setNewLoc({ name: "", lat: "", lng: "", type: "Academic" });
    fetchData();
  };

  const handleAddCourse = async (e) => {
    e.preventDefault();
    await addDoc(collection(db, "courses"), {
      title: newCourse.title,
      description: newCourse.description,
      imgType: newCourse.imgType,
    });
    setNewCourse({ title: "", description: "", imgType: "Computer" });
    fetchData();
  };

  if (loading)
    return <div className="text-center mt-5">Loading Admin Panel...</div>;

  return (
    <div
      style={{
        paddingTop: "100px",
        minHeight: "100vh",
        backgroundColor: "#f8f9fa",
      }}
    >
      <Container>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="text-danger fw-bold">Admin Dashboard</h2>
          <Badge bg="danger" className="p-2">
            Logged in as Admin
          </Badge>
        </div>

        {/* Stats */}
        <Row className="mb-4">
          <Col md={3} sm={6} className="mb-3">
            <Card className="text-center shadow-sm p-3 border-0 h-100">
              <h3 className="text-primary">{users.length}</h3>
              <small className="text-muted fw-bold">USERS</small>
            </Card>
          </Col>
          <Col md={3} sm={6} className="mb-3">
            <Card className="text-center shadow-sm p-3 border-0 h-100">
              <h3 className="text-danger">{pendingEvents.length}</h3>
              <small className="text-muted fw-bold">PENDING EVENTS</small>
            </Card>
          </Col>
          <Col md={3} sm={6} className="mb-3">
            <Card className="text-center shadow-sm p-3 border-0 h-100">
              <h3 className="text-warning">{reports.length}</h3>
              <small className="text-muted fw-bold">REPORTS</small>
            </Card>
          </Col>
          <Col md={3} sm={6} className="mb-3">
            <Card className="text-center shadow-sm p-3 border-0 h-100">
              <h3 className="text-info">{courses.length}</h3>
              <small className="text-muted fw-bold">COURSES</small>
            </Card>
          </Col>
        </Row>

        <Tabs defaultActiveKey="pending" id="admin-tabs" className="mb-3">
          {/* --- TAB: PENDING EVENTS --- */}
          <Tab eventKey="pending" title={`Approvals (${pendingEvents.length})`}>
            <Card className="shadow-sm border-0">
              <Card.Body>
                {pendingEvents.length === 0 ? (
                  <p className="text-center">No pending event requests.</p>
                ) : (
                  <Table hover responsive>
                    <thead className="bg-light">
                      <tr>
                        <th>Event Title</th>
                        <th>Date</th>
                        <th>Organizer</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pendingEvents.map((evt) => (
                        <tr key={evt.id}>
                          <td className="fw-bold">{evt.title}</td>
                          <td>{new Date(evt.date).toDateString()}</td>
                          <td>{evt.authorName}</td>
                          <td>
                            {/* NEW: Review Button instead of direct approve */}
                            <Button
                              size="sm"
                              variant="primary"
                              onClick={() => setReviewEvent(evt)}
                            >
                              Review Request
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                )}
              </Card.Body>
            </Card>
          </Tab>

          <Tab eventKey="reports" title={`Reports (${reports.length})`}>
            <Card className="shadow-sm border-0">
              <Card.Body>
                {reports.length === 0 ? (
                  <p className="text-center">No reports.</p>
                ) : (
                  <Table hover responsive>
                    <thead>
                      <tr>
                        <th>Reason</th>
                        <th>Preview</th>
                        <th>Reporter</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reports.map((rep) => (
                        <tr key={rep.id}>
                          <td>
                            <Badge bg="warning" text="dark">
                              {rep.reason}
                            </Badge>
                          </td>
                          <td>
                            <small>&quot;{rep.contentSnippet}...&quot;</small>
                          </td>
                          <td>{rep.reporter}</td>
                          <td>
                            <Button
                              size="sm"
                              variant="danger"
                              className="me-2"
                              onClick={() =>
                                banUserFromReport(rep.id, rep.targetUser)
                              }
                            >
                              Ban User
                            </Button>
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => dismissReport(rep.id)}
                            >
                              Dismiss
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                )}
              </Card.Body>
            </Card>
          </Tab>

          <Tab eventKey="users" title="Manage Users">
            <Card className="shadow-sm border-0">
              <Card.Body>
                <Table hover responsive>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id}>
                        <td>{user.name}</td>
                        <td>{user.role}</td>
                        <td>
                          <Badge bg={user.isActive ? "success" : "danger"}>
                            {user.isActive ? "Active" : "Disabled"}
                          </Badge>
                        </td>
                        <td>
                          {user.id !== currentUser.uid && (
                            <Button
                              size="sm"
                              variant={
                                user.isActive
                                  ? "outline-danger"
                                  : "outline-success"
                              }
                              onClick={() =>
                                toggleUserStatus(user.id, user.isActive)
                              }
                            >
                              {user.isActive ? "Ban" : "Activate"}
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          </Tab>

          <Tab eventKey="courses" title="Courses">
            <Row>
              <Col md={4}>
                <Card className="p-3 mb-3">
                  <Form onSubmit={handleAddCourse}>
                    <Form.Control
                      className="mb-2"
                      required
                      value={newCourse.title}
                      onChange={(e) =>
                        setNewCourse({ ...newCourse, title: e.target.value })
                      }
                      placeholder="Title"
                    />
                    <Form.Control
                      className="mb-2"
                      as="textarea"
                      rows={3}
                      required
                      value={newCourse.description}
                      onChange={(e) =>
                        setNewCourse({
                          ...newCourse,
                          description: e.target.value,
                        })
                      }
                      placeholder="Desc"
                    />
                    <Form.Select
                      className="mb-3"
                      value={newCourse.imgType}
                      onChange={(e) =>
                        setNewCourse({ ...newCourse, imgType: e.target.value })
                      }
                    >
                      <option value="Computer">Computer</option>
                      <option value="Art">Art</option>
                      <option value="Business">Business</option>
                    </Form.Select>
                    <Button variant="success" type="submit" className="w-100">
                      Add
                    </Button>
                  </Form>
                </Card>
              </Col>
              <Col md={8}>
                <div style={{ maxHeight: "300px", overflowY: "scroll" }}>
                  {courses.map((c) => (
                    <Card key={c.id} className="mb-2 p-2">
                      <div className="d-flex justify-content-between">
                        <strong>{c.title}</strong>
                        <Button
                          size="sm"
                          variant="outline-danger"
                          onClick={() => deleteCourse(c.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </Col>
            </Row>
          </Tab>

          <Tab eventKey="map" title="Map">
            <Row>
              <Col md={4}>
                <Card className="p-3 mb-3">
                  <Form onSubmit={handleAddLocation}>
                    <Form.Control
                      className="mb-2"
                      placeholder="Name"
                      required
                      value={newLoc.name}
                      onChange={(e) =>
                        setNewLoc({ ...newLoc, name: e.target.value })
                      }
                    />
                    <Row>
                      <Col>
                        <Form.Control
                          placeholder="Lat"
                          type="number"
                          step="any"
                          required
                          value={newLoc.lat}
                          onChange={(e) =>
                            setNewLoc({ ...newLoc, lat: e.target.value })
                          }
                        />
                      </Col>
                      <Col>
                        <Form.Control
                          placeholder="Lng"
                          type="number"
                          step="any"
                          required
                          value={newLoc.lng}
                          onChange={(e) =>
                            setNewLoc({ ...newLoc, lng: e.target.value })
                          }
                        />
                      </Col>
                    </Row>
                    <Form.Select
                      className="mt-2 mb-3"
                      value={newLoc.type}
                      onChange={(e) =>
                        setNewLoc({ ...newLoc, type: e.target.value })
                      }
                    >
                      <option value="Academic">Academic</option>
                      <option value="Food">Food</option>
                    </Form.Select>
                    <Button variant="success" type="submit" className="w-100">
                      Add
                    </Button>
                  </Form>
                </Card>
              </Col>
              <Col md={8}>
                <div style={{ maxHeight: "300px", overflowY: "scroll" }}>
                  <Table size="sm">
                    <tbody>
                      {locations.map((l) => (
                        <tr key={l.id}>
                          <td>{l.name}</td>
                          <td>
                            <Button
                              size="sm"
                              variant="outline-danger"
                              onClick={() => deleteLocation(l.id)}
                            >
                              X
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              </Col>
            </Row>
          </Tab>

          <Tab eventKey="messages" title={`Inbox (${messages.length})`}>
            <Row>
              {messages.map((msg) => (
                <Col md={6} key={msg.id} className="mb-3">
                  <Card className="shadow-sm h-100">
                    <Card.Body>
                      <h6 className="fw-bold">{msg.firstName}</h6>
                      <p>{msg.message}</p>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => deleteMessage(msg.id)}
                      >
                        Delete
                      </Button>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          </Tab>
        </Tabs>

        {/* --- NEW: REVIEW EVENT MODAL --- */}
        <Modal
          show={!!reviewEvent}
          onHide={() => setReviewEvent(null)}
          size="lg"
          centered
        >
          {reviewEvent && (
            <>
              <Modal.Header closeButton className="bg-light">
                <Modal.Title>Review Event Request</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <Row>
                  <Col md={6}>
                    {/* Show Image or Fallback */}
                    {reviewEvent.imageUrl ? (
                      <img
                        src={reviewEvent.imageUrl}
                        alt="Event"
                        className="img-fluid rounded mb-3"
                        style={{ maxHeight: "250px", objectFit: "cover" }}
                      />
                    ) : (
                      <div className="bg-secondary text-white p-5 text-center rounded mb-3">
                        No Image Provided
                      </div>
                    )}
                  </Col>
                  <Col md={6}>
                    <h4 className="fw-bold text-danger">{reviewEvent.title}</h4>
                    <p>
                      <strong>Organizer:</strong> {reviewEvent.authorName}
                    </p>
                    <p>
                      <strong>Date:</strong>{" "}
                      {new Date(reviewEvent.date).toDateString()}
                    </p>
                    <p>
                      <strong>Venue:</strong> {reviewEvent.address}
                    </p>
                  </Col>
                </Row>
                <hr />
                <h5>Description:</h5>
                <p
                  style={{ whiteSpace: "pre-wrap" }}
                  className="border p-3 rounded bg-light"
                >
                  {reviewEvent.content}
                </p>
              </Modal.Body>
              <Modal.Footer>
                <Button
                  variant="secondary"
                  onClick={() => setReviewEvent(null)}
                >
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  onClick={() => rejectEvent(reviewEvent.id)}
                >
                  Reject Request
                </Button>
                <Button
                  variant="success"
                  onClick={() => approveEvent(reviewEvent.id)}
                >
                  Approve & Publish
                </Button>
              </Modal.Footer>
            </>
          )}
        </Modal>
      </Container>
    </div>
  );
};

export default AdminDashboard;
