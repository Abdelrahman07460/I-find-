import React, { useState, useEffect } from "react";
import {
  Container,
  Card,
  Button,
  Modal,
  Form,
  Col,
  Row,
  Badge,
  InputGroup,
} from "react-bootstrap";
import { useAuth } from "../../context/AuthContext";
import { db } from "../../config/firebase";
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  doc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  where,
  getDocs,
} from "firebase/firestore";
import {
  Flag,
  Calendar,
  MapPin,
  Users,
  MessageSquare,
  Send,
} from "lucide-react";

// Default Image (Static)
import DefaultEventImg from "../../utils/images/blog1-img.jpg";

function Events() {
  const { currentUser, userRole } = useAuth();
  const [posts, setPosts] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [commentText, setCommentText] = useState("");

  const [newEvent, setNewEvent] = useState({
    title: "",
    description: "",
    date: "",
    address: "",
    imageUrl: "",
  });

  const [showReportModal, setShowReportModal] = useState(false);
  const [reportData, setReportData] = useState({
    targetId: "",
    targetUser: "",
    targetUserName: "",
    contentSnippet: "",
    reason: "Spam",
  });

  useEffect(() => {
    const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .filter((post) => post.type === "event" && post.status === "approved");
      setPosts(postsData);
    });
    return unsubscribe;
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) return alert("Please Login first!");
    setLoading(true);
    try {
      await addDoc(collection(db, "posts"), {
        title: newEvent.title,
        content: newEvent.description,
        date: newEvent.date,
        address: newEvent.address,
        imageUrl: newEvent.imageUrl,
        type: "event",
        status: userRole === "admin" ? "approved" : "pending",
        authorName: currentUser.name || "Anonymous",
        authorId: currentUser.uid,
        createdAt: new Date().toISOString(),
        attendees: [],
        comments: [],
      });
      setShowCreateModal(false);
      setNewEvent({
        title: "",
        description: "",
        date: "",
        address: "",
        imageUrl: "",
      });
      alert(
        userRole === "admin"
          ? "Event Published!"
          : "Event submitted! Waiting for Admin approval.",
      );
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const toggleAttendance = async () => {
    if (!currentUser || !selectedEvent) return alert("Login to attend.");
    const eventRef = doc(db, "posts", selectedEvent.id);
    const isAttending = selectedEvent.attendees?.includes(currentUser.uid);

    if (isAttending) {
      await updateDoc(eventRef, { attendees: arrayRemove(currentUser.uid) });
    } else {
      await updateDoc(eventRef, { attendees: arrayUnion(currentUser.uid) });
    }
    setSelectedEvent((prev) => ({
      ...prev,
      attendees: isAttending
        ? prev.attendees.filter((id) => id !== currentUser.uid)
        : [...(prev.attendees || []), currentUser.uid],
    }));
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || !currentUser) return;
    try {
      const eventRef = doc(db, "posts", selectedEvent.id);
      const newComment = {
        text: commentText,
        authorName: currentUser.name,
        authorId: currentUser.uid,
        createdAt: new Date().toISOString(),
      };
      await updateDoc(eventRef, { comments: arrayUnion(newComment) });
      setCommentText("");
      setSelectedEvent((prev) => ({
        ...prev,
        comments: [...(prev.comments || []), newComment],
      }));
    } catch (err) {
      console.error(err);
    }
  };

  const openReport = (id, userId, userName, content) => {
    if (!currentUser) return alert("Login to report.");
    setReportData({
      targetId: id,
      targetUser: userId,
      targetUserName: userName,
      contentSnippet: content.substring(0, 50),
      reason: "Spam",
    });
    setShowReportModal(true);
  };

  const submitReport = async (e) => {
    e.preventDefault();

    try {
      // 1. Check for Duplicate Reports first
      // We look for any report where the 'reporterId' is ME and the 'targetId' is THIS CONTENT
      const q = query(
        collection(db, "reports"),
        where("reporterId", "==", currentUser.uid),
        where("targetId", "==", reportData.targetId),
      );

      const querySnapshot = await getDocs(q);

      // If a document is found, it means I already reported it.
      if (!querySnapshot.empty) {
        alert(
          "You have already reported this content. The Admin is reviewing it.",
        );
        setShowReportModal(false);
        return; // Stop the function here
      }

      // 2. If no duplicate found, Proceed to Submit
      await addDoc(collection(db, "reports"), {
        ...reportData,
        reporter: currentUser.name,
        reporterId: currentUser.uid,
        createdAt: new Date().toISOString(),
        status: "pending",
      });

      alert("Report submitted successfully. Admin will review.");
      setShowReportModal(false);
    } catch (err) {
      console.error(err);
      alert("Error reporting. Please try again.");
    }
  };

  const openDetails = (event) => {
    setSelectedEvent(event);
  };

  return (
    <div
      style={{
        paddingTop: "80px",
        minHeight: "100vh",
        backgroundColor: "#f8f9fa",
      }}
    >
      <header
        className="bg-dark text-light py-5 mb-5 text-center"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.7)), url(${DefaultEventImg})`,
          backgroundSize: "cover",
        }}
      >
        <h1 className="fw-bold display-4">Campus Events</h1>
        <p className="lead">
          Join activities, workshops, and gatherings at UTM.
        </p>
        <div className="mt-4">
          {currentUser ? (
            <Button
              variant="danger"
              size="lg"
              onClick={() => setShowCreateModal(true)}
            >
              + Host an Event
            </Button>
          ) : (
            <small className="bg-dark px-3 py-1 rounded">
              Login to host events
            </small>
          )}
        </div>
      </header>

      <Container className="pb-5">
        <div className="row g-4">
          {posts.map((event) => (
            <div key={event.id} className="col-md-6 col-lg-4">
              <Card className="h-100 shadow border-0 hover-card">
                <div style={{ height: "200px", overflow: "hidden" }}>
                  {/* Use uploaded image, or fallback to DefaultEventImg */}
                  <Card.Img
                    variant="top"
                    src={event.imageUrl || DefaultEventImg}
                    style={{ height: "100%", objectFit: "cover" }}
                  />
                </div>
                <Card.Body className="d-flex flex-column p-4">
                  <div className="text-danger fw-bold mb-1 text-uppercase small">
                    {new Date(event.date).toDateString()}
                  </div>
                  <h4 className="fw-bold mb-3">{event.title}</h4>
                  <div className="mt-auto">
                    <Button
                      variant="outline-dark"
                      className="w-100 fw-bold"
                      onClick={() => openDetails(event)}
                    >
                      View Details & Attend
                    </Button>
                  </div>
                </Card.Body>
                <Card.Footer className="bg-white border-0 pt-0 pb-3 px-4 d-flex justify-content-between text-muted small">
                  <span>
                    <MapPin size={14} className="me-1" /> {event.address}
                  </span>
                  <span>
                    <Users size={14} className="me-1" />{" "}
                    {event.attendees?.length || 0} Going
                  </span>
                </Card.Footer>
              </Card>
            </div>
          ))}
          {posts.length === 0 && (
            <div className="text-center py-5 w-100">
              <h4>No upcoming events found. Be the first to host one!</h4>
            </div>
          )}
        </div>
      </Container>

      <Modal
        show={showCreateModal}
        onHide={() => setShowCreateModal(false)}
        centered
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Host an Event</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Title</Form.Label>
                  <Form.Control
                    type="text"
                    required
                    value={newEvent.title}
                    onChange={(e) =>
                      setNewEvent({ ...newEvent, title: e.target.value })
                    }
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Date</Form.Label>
                  <Form.Control
                    type="date"
                    required
                    value={newEvent.date}
                    onChange={(e) =>
                      setNewEvent({ ...newEvent, date: e.target.value })
                    }
                  />
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Label>Venue</Form.Label>
              <Form.Control
                type="text"
                required
                value={newEvent.address}
                onChange={(e) =>
                  setNewEvent({ ...newEvent, address: e.target.value })
                }
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Image Link (Optional)</Form.Label>
              <Form.Control
                type="url"
                placeholder="Paste image link here..."
                value={newEvent.imageUrl}
                onChange={(e) =>
                  setNewEvent({ ...newEvent, imageUrl: e.target.value })
                }
              />
            </Form.Group>

            <Form.Group className="mb-4">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={5}
                required
                value={newEvent.description}
                onChange={(e) =>
                  setNewEvent({ ...newEvent, description: e.target.value })
                }
              />
            </Form.Group>
            <Button
              variant="danger"
              type="submit"
              className="w-100 fw-bold"
              disabled={loading}
            >
              {loading ? "Submitting..." : "Submit"}
            </Button>
          </Form>
        </Modal.Body>
      </Modal>

      <Modal
        show={!!selectedEvent}
        onHide={() => setSelectedEvent(null)}
        size="lg"
        centered
      >
        {selectedEvent && (
          <>
            <Modal.Header closeButton className="border-0 pb-0"></Modal.Header>
            <Modal.Body className="px-4 pb-4">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <Badge bg="danger" className="mb-2">
                    EVENT
                  </Badge>
                  <h2 className="fw-bold">{selectedEvent.title}</h2>
                  <div className="text-muted d-flex gap-3 mt-2">
                    <span>
                      <Calendar size={18} className="me-1" />{" "}
                      {new Date(selectedEvent.date).toDateString()}
                    </span>
                    <span>
                      <MapPin size={18} className="me-1" />{" "}
                      {selectedEvent.address}
                    </span>
                  </div>
                </div>
                {currentUser && (
                  <Button
                    variant={
                      selectedEvent.attendees?.includes(currentUser.uid)
                        ? "success"
                        : "outline-danger"
                    }
                    onClick={toggleAttendance}
                    className="fw-bold"
                  >
                    {selectedEvent.attendees?.includes(currentUser.uid)
                      ? "✓ Signed In"
                      : "Count Me In!"}
                  </Button>
                )}
              </div>
              {/* Use Uploaded or Default Static */}
              <img
                src={selectedEvent.imageUrl || DefaultEventImg}
                className="w-100 rounded-3 mb-4 shadow-sm"
                style={{ height: "300px", objectFit: "cover" }}
                alt="Event"
              />

              <h5 className="fw-bold">About this Event</h5>
              <p style={{ whiteSpace: "pre-wrap" }} className="text-secondary">
                {selectedEvent.content}
              </p>
              <div className="d-flex justify-content-between align-items-center mt-4 pt-3 border-top">
                <small className="text-muted">
                  Organized by: <strong>{selectedEvent.authorName}</strong>
                </small>
                <Button
                  variant="link"
                  className="text-muted p-0 text-decoration-none small"
                  onClick={() =>
                    openReport(
                      selectedEvent.id,
                      selectedEvent.authorId,
                      selectedEvent.authorName,
                      selectedEvent.title,
                    )
                  }
                >
                  <Flag size={14} className="me-1" /> Report Event
                </Button>
              </div>
              <div className="bg-light p-3 rounded mt-4">
                <h6 className="fw-bold mb-3">
                  <MessageSquare size={16} className="me-2" />
                  Feedback & Comments
                </h6>
                <div
                  className="mb-3"
                  style={{ maxHeight: "200px", overflowY: "auto" }}
                >
                  {selectedEvent.comments &&
                    selectedEvent.comments.map((comm, idx) => (
                      <div key={idx} className="mb-2 pb-2 border-bottom">
                        <div className="d-flex justify-content-between">
                          <strong className="small">{comm.authorName}</strong>
                          <small
                            className="text-muted"
                            style={{ fontSize: "10px" }}
                          >
                            {new Date(comm.createdAt).toLocaleDateString()}
                          </small>
                        </div>
                        <p className="mb-0 small text-secondary">{comm.text}</p>
                      </div>
                    ))}
                  {(!selectedEvent.comments ||
                    selectedEvent.comments.length === 0) && (
                    <p className="text-muted small">No comments yet.</p>
                  )}
                </div>
                {currentUser && (
                  <Form onSubmit={handleComment}>
                    <InputGroup>
                      <Form.Control
                        size="sm"
                        placeholder="Leave a suggestion..."
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                      />
                      <Button variant="secondary" size="sm" type="submit">
                        <Send size={14} />
                      </Button>
                    </InputGroup>
                  </Form>
                )}
              </div>
            </Modal.Body>
          </>
        )}
      </Modal>

      <Modal
        show={showReportModal}
        onHide={() => setShowReportModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title className="text-danger">Report Event</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={submitReport}>
            <p>
              Reporting content by: <strong>{reportData.targetUserName}</strong>
            </p>
            <Form.Select
              className="mb-3"
              value={reportData.reason}
              onChange={(e) =>
                setReportData({ ...reportData, reason: e.target.value })
              }
            >
              <option value="Spam">Spam</option>
              <option value="Scam">Fake Event / Scam</option>
              <option value="Inappropriate">Inappropriate</option>
            </Form.Select>
            <Button variant="danger" type="submit" className="w-100">
              Submit
            </Button>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
}

export default Events;
