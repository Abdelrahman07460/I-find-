import React, { useState, useEffect } from "react";
import "./Blog.css";
import {
  Container,
  Card,
  Button,
  Modal,
  Form,
  Badge,
  Col,
  Row,
} from "react-bootstrap";
import { useAuth } from "../../context/AuthContext";
import { db } from "../../config/firebase";
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  deleteDoc,
  doc,
  updateDoc,
  arrayUnion,
} from "firebase/firestore";
import { Flag } from "lucide-react"; // <--- Import Flag Icon

// Keep images
import Blog1Img from "../../utils/images/blog1-img.jpg";
import Blog2Img from "../../utils/images/blog2-img.jpg";
import Blog3Img from "../../utils/images/blog3-img.jpg";

const getRandomImg = () => {
  const images = [Blog1Img, Blog2Img, Blog3Img];
  return images[Math.floor(Math.random() * images.length)];
};

function Blog() {
  const { currentUser, userRole } = useAuth();
  const [posts, setPosts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false); // <--- New Report Modal
  const [activeTab, setActiveTab] = useState("events");
  const [loading, setLoading] = useState(false);

  // New Post State
  const [newPost, setNewPost] = useState({
    title: "",
    content: "",
    type: "event",
  });
  const [replyText, setReplyText] = useState({});

  // Report State
  const [reportData, setReportData] = useState({
    targetId: "",
    targetType: "",
    targetUser: "",
    contentSnippet: "",
    reason: "Spam",
  });

  // 1. Fetch Data
  useEffect(() => {
    const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setPosts(postsData);
    });
    return unsubscribe;
  }, []);

  // 2. Submit New Post
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) return alert("Please Login first!");
    setLoading(true);
    try {
      await addDoc(collection(db, "posts"), {
        title: newPost.title,
        content: newPost.content,
        type: newPost.type,
        authorName: currentUser.name || "Anonymous",
        authorId: currentUser.uid,
        createdAt: new Date().toISOString(),
        imgIndex: Math.floor(Math.random() * 3),
        replies: [],
      });
      setShowModal(false);
      setNewPost({ title: "", content: "", type: "event" });
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  // 3. Submit Reply
  const handleReplySubmit = async (postId) => {
    const text = replyText[postId];
    if (!text || !currentUser) return;
    try {
      const postRef = doc(db, "posts", postId);
      const newReply = {
        id: Date.now(),
        text: text,
        authorName: currentUser.name || "User",
        authorId: currentUser.uid,
        createdAt: new Date().toISOString(),
      };
      await updateDoc(postRef, { replies: arrayUnion(newReply) });
      setReplyText({ ...replyText, [postId]: "" });
    } catch (error) {
      alert("Failed to send reply");
    }
  };

  // 4. Delete Post
  const handleDelete = async (id) => {
    if (window.confirm("Delete this post?"))
      await deleteDoc(doc(db, "posts", id));
  };

  // 5. Open Report Modal
  const openReport = (id, type, userId, userName, content) => {
    if (!currentUser) return alert("Login to report.");
    setReportData({
      targetId: id,
      targetType: type, // 'post' or 'reply'
      targetUser: userId, // The bad user ID
      targetUserName: userName,
      contentSnippet: content.substring(0, 50), // Save a preview for Admin
      reason: "Spam",
    });
    setShowReportModal(true);
  };

  // 6. Submit Report
  const submitReport = async (e) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, "reports"), {
        ...reportData,
        reporter: currentUser.name,
        reporterId: currentUser.uid,
        createdAt: new Date().toISOString(),
        status: "pending",
      });
      alert("Report submitted. Admin will review.");
      setShowReportModal(false);
    } catch (err) {
      alert("Error reporting");
    }
  };

  const eventsList = posts.filter((p) => p.type === "event");
  const qaList = posts.filter((p) => p.type === "question");

  return (
    <div className="blog-page">
      <header className="height-75">
        <div className="container h-100 d-flex flex-column align-items-center justify-content-center text-light">
          <h1 className="text-center fw-semibold">UTM Community & Events</h1>
          <p className="text-center w-75 mb-4">
            Discover the latest activities on campus or ask questions.
          </p>
          <div className="d-flex gap-3">
            <Button
              variant={activeTab === "events" ? "danger" : "outline-light"}
              onClick={() => setActiveTab("events")}
            >
              Upcoming Events
            </Button>
            <Button
              variant={activeTab === "qa" ? "danger" : "outline-light"}
              onClick={() => setActiveTab("qa")}
            >
              Student Q&A
            </Button>
          </div>
          <div className="mt-4">
            {currentUser ? (
              <Button
                variant="light"
                className="text-danger fw-bold"
                onClick={() => setShowModal(true)}
              >
                + Add Post
              </Button>
            ) : (
              <small>Login to post</small>
            )}
          </div>
        </div>
      </header>

      <div className="bg-body-tertiary py-5">
        <Container>
          {/* EVENTS VIEW */}
          {activeTab === "events" && (
            <div className="row g-4">
              {eventsList.map((blog) => (
                <div key={blog.id} className="col-md-6 col-lg-4">
                  <Card className="h-100 shadow scale-hover-effect bg-dark text-light border-0">
                    <Card.Img
                      variant="top"
                      src={getRandomImg()}
                      style={{ height: "200px", objectFit: "cover" }}
                    />
                    <Card.Body className="p-md-4 d-flex flex-column">
                      <Card.Title className="fs-5 mb-3 text-danger">
                        {blog.title}
                      </Card.Title>
                      <Card.Text className="text-secondary small mb-3">
                        {blog.content.substring(0, 100)}...
                      </Card.Text>
                      <div className="mt-auto d-flex justify-content-between align-items-center">
                        <small className="text-light">
                          By: {blog.authorName}
                        </small>
                        {currentUser?.uid === blog.authorId ||
                        userRole === "admin" ? (
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => handleDelete(blog.id)}
                          >
                            Delete
                          </Button>
                        ) : (
                          <span
                            style={{ cursor: "pointer" }}
                            onClick={() =>
                              openReport(
                                blog.id,
                                "post",
                                blog.authorId,
                                blog.authorName,
                                blog.title
                              )
                            }
                          >
                            <Flag
                              size={16}
                              className="text-secondary hover-danger"
                            />
                          </span>
                        )}
                      </div>
                    </Card.Body>
                  </Card>
                </div>
              ))}
            </div>
          )}

          {/* Q&A VIEW */}
          {activeTab === "qa" && (
            <div className="row justify-content-center">
              <Col md={10}>
                {qaList.map((post) => (
                  <Card key={post.id} className="mb-3 shadow-sm border-0">
                    <Card.Body>
                      <div className="d-flex justify-content-between mb-2">
                        <Badge bg="primary">Question</Badge>
                        <small className="text-muted">
                          {new Date(post.createdAt).toLocaleDateString()}
                        </small>
                      </div>
                      <h5 className="fw-bold">{post.title}</h5>
                      <p style={{ whiteSpace: "pre-wrap" }}>{post.content}</p>

                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <small className="text-muted">
                          Asked by: <b>{post.authorName}</b>
                        </small>
                        {currentUser?.uid === post.authorId ||
                        userRole === "admin" ? (
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => handleDelete(post.id)}
                          >
                            Delete Question
                          </Button>
                        ) : (
                          <Button
                            variant="link"
                            className="text-muted p-0 text-decoration-none"
                            onClick={() =>
                              openReport(
                                post.id,
                                "post",
                                post.authorId,
                                post.authorName,
                                post.content
                              )
                            }
                          >
                            <Flag size={16} /> Report
                          </Button>
                        )}
                      </div>
                      <hr />
                      <div className="bg-light p-3 rounded mb-3">
                        <h6 className="fw-bold small text-muted">
                          Answers ({post.replies ? post.replies.length : 0})
                        </h6>
                        {post.replies &&
                          post.replies.map((reply, idx) => (
                            <div key={idx} className="mb-2 border-bottom pb-2">
                              <div className="d-flex justify-content-between">
                                <strong>{reply.authorName}</strong>
                                {/* Report Reply Button */}
                                {currentUser?.uid !== reply.authorId && (
                                  <Flag
                                    size={14}
                                    style={{ cursor: "pointer" }}
                                    className="text-muted"
                                    onClick={() =>
                                      openReport(
                                        post.id,
                                        "reply",
                                        reply.authorId,
                                        reply.authorName,
                                        reply.text
                                      )
                                    }
                                  />
                                )}
                              </div>
                              <p className="mb-1 small">{reply.text}</p>
                            </div>
                          ))}
                      </div>
                      {currentUser ? (
                        <Form
                          onSubmit={(e) => {
                            e.preventDefault();
                            handleReplySubmit(post.id);
                          }}
                        >
                          <Row>
                            <Col>
                              <Form.Control
                                size="sm"
                                placeholder="Write an answer..."
                                value={replyText[post.id] || ""}
                                onChange={(e) =>
                                  setReplyText({
                                    ...replyText,
                                    [post.id]: e.target.value,
                                  })
                                }
                              />
                            </Col>
                            <Col xs="auto">
                              <Button variant="primary" size="sm" type="submit">
                                Reply
                              </Button>
                            </Col>
                          </Row>
                        </Form>
                      ) : (
                        <small className="text-muted">Login to answer.</small>
                      )}
                    </Card.Body>
                  </Card>
                ))}
              </Col>
            </div>
          )}
        </Container>
      </div>

      {/* CREATE POST MODAL */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Create Post</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Form.Select
              className="mb-3"
              value={newPost.type}
              onChange={(e) => setNewPost({ ...newPost, type: e.target.value })}
            >
              <option value="event">Upcoming Event</option>
              <option value="question">Question</option>
            </Form.Select>
            <Form.Control
              className="mb-3"
              type="text"
              placeholder="Title"
              required
              value={newPost.title}
              onChange={(e) =>
                setNewPost({ ...newPost, title: e.target.value })
              }
            />
            <Form.Control
              className="mb-3"
              as="textarea"
              rows={4}
              placeholder="Details..."
              required
              value={newPost.content}
              onChange={(e) =>
                setNewPost({ ...newPost, content: e.target.value })
              }
            />
            <Button
              variant="danger"
              type="submit"
              className="w-100"
              disabled={loading}
            >
              Post
            </Button>
          </Form>
        </Modal.Body>
      </Modal>

      {/* REPORT MODAL */}
      <Modal
        show={showReportModal}
        onHide={() => setShowReportModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title className="text-danger">Report Content</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>
            You are reporting content by:
            <strong>{reportData.targetUserName}</strong>
          </p>
          <p className="text-muted fst-italic">
            &quot;{reportData.contentSnippet}...&quot;
          </p>
          <Form onSubmit={submitReport}>
            <Form.Label>Reason for reporting:</Form.Label>
            <Form.Select
              className="mb-3"
              value={reportData.reason}
              onChange={(e) =>
                setReportData({ ...reportData, reason: e.target.value })
              }
            >
              <option value="Spam">Spam / Advertising</option>
              <option value="Harassment">Harassment / Rude</option>
              <option value="Inappropriate">Inappropriate Content</option>
              <option value="False Info">False Information</option>
            </Form.Select>
            <Button variant="danger" type="submit" className="w-100">
              Submit Report
            </Button>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
}

export default Blog;
