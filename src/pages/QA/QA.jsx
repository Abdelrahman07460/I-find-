import React, { useState, useEffect } from "react";
import {
  Container,
  Card,
  Button,
  Modal,
  Form,
  Badge,
  Col,
  Row,
  Alert,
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
  deleteDoc,
  doc,
  updateDoc,
  arrayUnion,
  where,
  getDocs,
} from "firebase/firestore";
import {
  Flag,
  MessageCircle,
  Search,
  X,
  ArrowRight,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react";
import { sendNotification } from "../../utils/notificationService";

function QA() {
  const { currentUser, userRole } = useAuth();
  const [posts, setPosts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);

  // STATE: Search & Selection
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const [newPost, setNewPost] = useState({ title: "", content: "" });
  const [replyText, setReplyText] = useState("");

  // Reporting
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportData, setReportData] = useState({
    targetId: "",
    targetUser: "",
    targetUserName: "",
    contentSnippet: "",
    reason: "Spam",
  });

  // 1. Fetch Questions
  useEffect(() => {
    const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .filter((post) => post.type === "question");
      setPosts(postsData);
    });
    return unsubscribe;
  }, []);

  // 2. SEARCH LOGIC
  const filteredPosts = posts.filter((post) => {
    if (searchTerm === "") return true;
    const lowerSearch = searchTerm.toLowerCase();
    return (
      post.title.toLowerCase().includes(lowerSearch) ||
      post.content.toLowerCase().includes(lowerSearch)
    );
  });

  // 3. Derive Selected Post
  const selectedPost = posts.find((p) => p.id === selectedPostId);

  // --- VOTE LOGIC ---
  const handleVote = async (post, voteType) => {
    if (!currentUser) return alert("Please Login to vote.");

    const postRef = doc(db, "posts", post.id);
    const currentVotes = post.votes || {};
    const myVote = currentVotes[currentUser.uid];

    let newVotes = { ...currentVotes };

    if (myVote === voteType) {
      delete newVotes[currentUser.uid];
    } else {
      newVotes[currentUser.uid] = voteType;
    }

    try {
      await updateDoc(postRef, { votes: newVotes });
    } catch (err) {
      console.error("Error voting:", err);
    }
  };

  const getVoteCounts = (votes) => {
    if (!votes) return { likes: 0, dislikes: 0 };
    const values = Object.values(votes);
    return {
      likes: values.filter((v) => v === "like").length,
      dislikes: values.filter((v) => v === "dislike").length,
    };
  };

  // 4. Submit Question
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) return alert("Please Login first!");
    setLoading(true);
    try {
      await addDoc(collection(db, "posts"), {
        title: newPost.title,
        content: newPost.content,
        type: "question",
        authorName: currentUser.name || "Anonymous",
        authorId: currentUser.uid,
        createdAt: new Date().toISOString(),
        replies: [],
        votes: {},
      });
      setShowModal(false);
      setNewPost({ title: "", content: "" });
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  // 5. Submit Reply
  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!replyText || !currentUser || !selectedPost) return;
    try {
      const postRef = doc(db, "posts", selectedPost.id);
      const newReply = {
        id: Date.now(),
        text: replyText,
        authorName: currentUser.name || "User",
        authorId: currentUser.uid,
        createdAt: new Date().toISOString(),
      };
      await updateDoc(postRef, { replies: arrayUnion(newReply) });
      if (selectedPost.authorId !== currentUser.uid) {
        await sendNotification(
          selectedPost.authorId,
          `${currentUser.name} replied to "${selectedPost.title}"`,
          "reply",
          "/qa",
        );
      }
      setReplyText("");
    } catch (error) {
      alert("Failed to send reply");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this question?")) {
      await deleteDoc(doc(db, "posts", id));
      if (selectedPostId === id) setSelectedPostId(null);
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

  return (
    <div
      style={{
        paddingTop: "80px",
        minHeight: "100vh",
        backgroundColor: "#e9ecef",
      }}
    >
      {/* CSS FOR HOVER EFFECTS */}
      <style>
        {`
          .action-icon { transition: color 0.2s ease, transform 0.2s ease; }
          .action-icon:hover { transform: scale(1.1); }
          .hover-like:hover { color: #0d6efd !important; } /* Bootstrap Primary Blue */
          .hover-dislike:hover { color: #dc3545 !important; } /* Bootstrap Danger Red */
          .hover-comment:hover { color: #0d6efd !important; }
        `}
      </style>

      {/* HEADER */}
      <div className="bg-white py-4 shadow-sm mb-4">
        <Container>
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
            {/* TITLE */}
            <div className="flex-shrink-0 text-center text-md-start">
              <h2 className="fw-bold mb-0 text-primary text-nowrap">
                Student Q&A
              </h2>
              <p className="mb-0 small text-muted">Ask, Search, and Solve.</p>
            </div>

            {/* SEARCH */}
            <div className="flex-grow-1 mx-md-4 w-100">
              <InputGroup>
                <InputGroup.Text className="bg-light border-end-0">
                  <Search size={18} className="text-muted" />
                </InputGroup.Text>
                <Form.Control
                  placeholder="Search questions..."
                  className="bg-light border-start-0 shadow-none"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </InputGroup>
            </div>

            {/* BUTTON */}
            <div className="flex-shrink-0">
              {currentUser ? (
                <Button
                  variant="primary"
                  className="fw-bold text-nowrap"
                  onClick={() => setShowModal(true)}
                >
                  Ask Question
                </Button>
              ) : (
                <small className="bg-light text-primary px-3 py-1 rounded text-nowrap">
                  Login to ask
                </small>
              )}
            </div>
          </div>
        </Container>
      </div>

      <Container fluid className="px-md-5 pb-5">
        <Row style={{ height: "75vh" }}>
          {/* --- LEFT SIDE: LIST --- */}
          <Col
            md={selectedPostId ? 5 : 8}
            className={`h-100 overflow-auto transition-all ${
              selectedPostId ? "pe-md-0" : "mx-auto"
            }`}
          >
            <div className="d-flex flex-column gap-3 pb-5">
              {filteredPosts.map((post) => {
                const counts = getVoteCounts(post.votes);
                const myVote =
                  post.votes && currentUser
                    ? post.votes[currentUser.uid]
                    : null;

                return (
                  <Card
                    key={post.id}
                    className={`shadow-sm border-0 transition-all ${
                      selectedPostId === post.id
                        ? "border-primary border-start border-5 bg-light"
                        : ""
                    }`}
                  >
                    <Card.Body>
                      <div className="d-flex justify-content-between mb-1">
                        <small className="text-primary fw-bold">
                          {post.authorName}
                        </small>
                        <small className="text-muted">
                          {new Date(post.createdAt).toLocaleDateString()}
                        </small>
                      </div>
                      <h5 className="fw-bold mb-2 text-dark">{post.title}</h5>
                      <p
                        className="text-muted mb-3"
                        style={{ fontSize: "0.95rem" }}
                      >
                        {post.content.length > 100
                          ? post.content.substring(0, 100) + "..."
                          : post.content}
                      </p>

                      <div className="d-flex justify-content-between align-items-center mt-3 border-top pt-2">
                        {/* VOTES & ANSWERS COUNT (WITH HOVER EFFECTS) */}
                        <div className="d-flex gap-3 text-muted small align-items-center">
                          {/* LIKE */}
                          <span className="d-flex align-items-center gap-1">
                            <ThumbsUp
                              size={16}
                              className={`cursor-pointer action-icon hover-like ${
                                myVote === "like"
                                  ? "text-primary fill-primary"
                                  : ""
                              }`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleVote(post, "like");
                              }}
                            />
                            {counts.likes}
                          </span>

                          {/* DISLIKE */}
                          <span className="d-flex align-items-center gap-1">
                            <ThumbsDown
                              size={16}
                              className={`cursor-pointer action-icon hover-dislike ${
                                myVote === "dislike"
                                  ? "text-danger fill-danger"
                                  : ""
                              }`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleVote(post, "dislike");
                              }}
                            />
                            {counts.dislikes}
                          </span>

                          {/* COMMENT */}
                          <span
                            className="d-flex align-items-center gap-1 ms-2 cursor-pointer action-icon hover-comment"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedPostId(post.id);
                            }}
                            title="Click to comment"
                          >
                            <MessageCircle size={16} />
                            {post.replies ? post.replies.length : 0}
                          </span>
                        </div>

                        <Button
                          variant={
                            selectedPostId === post.id
                              ? "primary"
                              : "outline-primary"
                          }
                          size="sm"
                          className="text-nowrap"
                          onClick={() => setSelectedPostId(post.id)}
                        >
                          {selectedPostId === post.id ? "Viewing" : "View"}{" "}
                          <ArrowRight size={14} className="ms-1" />
                        </Button>
                      </div>
                    </Card.Body>
                  </Card>
                );
              })}
              {filteredPosts.length === 0 && (
                <div className="text-center mt-5 text-muted">
                  <h4>No questions found.</h4>
                </div>
              )}
            </div>
          </Col>

          {/* --- RIGHT SIDE: DETAILS --- */}
          {selectedPostId && (
            <Col
              md={7}
              className="h-100 ps-md-4 d-none d-md-block animation-fade-in"
            >
              <div className="h-100 bg-white shadow rounded-3 p-4 overflow-auto position-relative">
                <Button
                  variant="light"
                  className="position-absolute top-0 end-0 m-3 rounded-circle p-2"
                  onClick={() => setSelectedPostId(null)}
                >
                  <X size={20} />
                </Button>

                {selectedPost ? (
                  <>
                    <div className="d-flex justify-content-between align-items-start mb-3 pe-5">
                      <div>
                        <h3 className="fw-bold text-primary">
                          {selectedPost.title}
                        </h3>
                        <div className="text-muted small">
                          Asked by{" "}
                          <span className="fw-bold text-dark">
                            {selectedPost.authorName}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-light p-4 rounded mb-4 border">
                      <p style={{ whiteSpace: "pre-wrap", fontSize: "1.1rem" }}>
                        {selectedPost.content}
                      </p>

                      <div className="d-flex justify-content-between align-items-center mt-3">
                        <div className="d-flex gap-3">
                          {/* UPDATED BUTTONS TO USE OUTLINE-PRIMARY/DANGER FOR HOVER EFFECTS */}
                          <Button
                            variant={
                              selectedPost.votes?.[currentUser?.uid] === "like"
                                ? "primary"
                                : "outline-primary"
                            }
                            size="sm"
                            onClick={() => handleVote(selectedPost, "like")}
                          >
                            <ThumbsUp size={16} className="me-1" /> Like (
                            {getVoteCounts(selectedPost.votes).likes})
                          </Button>
                          <Button
                            variant={
                              selectedPost.votes?.[currentUser?.uid] ===
                              "dislike"
                                ? "danger"
                                : "outline-danger"
                            }
                            size="sm"
                            onClick={() => handleVote(selectedPost, "dislike")}
                          >
                            <ThumbsDown size={16} className="me-1" /> Dislike (
                            {getVoteCounts(selectedPost.votes).dislikes})
                          </Button>
                        </div>

                        <div className="d-flex gap-2">
                          {currentUser?.uid === selectedPost.authorId ||
                          userRole === "admin" ? (
                            <Button
                              variant="outline-danger"
                              size="sm"
                              onClick={() => handleDelete(selectedPost.id)}
                            >
                              Delete Post
                            </Button>
                          ) : (
                            <Button
                              variant="link"
                              className="text-muted p-0 text-decoration-none"
                              onClick={() =>
                                openReport(
                                  selectedPost.id,
                                  selectedPost.authorId,
                                  selectedPost.authorName,
                                  selectedPost.content,
                                )
                              }
                            >
                              <Flag size={16} className="me-1" /> Report
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>

                    <hr />
                    <h5 className="mb-3">
                      Discussion (
                      {selectedPost.replies ? selectedPost.replies.length : 0})
                    </h5>
                    <div className="mb-4 d-flex flex-column gap-3">
                      {selectedPost.replies &&
                        selectedPost.replies.map((reply, idx) => (
                          <div key={idx} className="d-flex gap-3">
                            <div
                              className="bg-secondary text-white rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                              style={{
                                width: "35px",
                                height: "35px",
                                fontSize: "14px",
                              }}
                            >
                              {reply.authorName.charAt(0)}
                            </div>
                            <div className="flex-grow-1">
                              <div className="bg-light p-3 rounded-3">
                                <div className="d-flex justify-content-between mb-1">
                                  <strong>{reply.authorName}</strong>
                                  <div className="d-flex align-items-center gap-2">
                                    <small
                                      className="text-muted"
                                      style={{ fontSize: "0.75rem" }}
                                    >
                                      {new Date(
                                        reply.createdAt,
                                      ).toLocaleDateString()}
                                    </small>
                                    {currentUser?.uid !== reply.authorId && (
                                      <Flag
                                        size={12}
                                        style={{ cursor: "pointer" }}
                                        className="text-muted hover-danger"
                                        onClick={() =>
                                          openReport(
                                            selectedPost.id,
                                            reply.authorId,
                                            reply.authorName,
                                            reply.text,
                                          )
                                        }
                                      />
                                    )}
                                  </div>
                                </div>
                                <p className="mb-0 text-dark">{reply.text}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      {(!selectedPost.replies ||
                        selectedPost.replies.length === 0) && (
                        <p className="text-muted text-center my-4">
                          No answers yet.
                        </p>
                      )}
                    </div>

                    {currentUser ? (
                      <div className="mt-4 pt-3 border-top sticky-bottom bg-white">
                        <Form onSubmit={handleReplySubmit}>
                          <Form.Group className="mb-2">
                            <Form.Label className="fw-bold small">
                              Your Answer:
                            </Form.Label>
                            <Form.Control
                              as="textarea"
                              rows={3}
                              placeholder="Type your answer..."
                              value={replyText}
                              onChange={(e) => setReplyText(e.target.value)}
                            />
                          </Form.Group>
                          <div className="d-flex justify-content-end">
                            <Button
                              variant="primary"
                              type="submit"
                              disabled={!replyText.trim()}
                            >
                              Post Answer
                            </Button>
                          </div>
                        </Form>
                      </div>
                    ) : (
                      <Alert variant="warning" className="mt-4 text-center">
                        Please login to join the discussion.
                      </Alert>
                    )}
                  </>
                ) : null}
              </div>
            </Col>
          )}
        </Row>
      </Container>

      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Ask Question</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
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
              variant="primary"
              type="submit"
              className="w-100"
              disabled={loading}
            >
              Submit
            </Button>
          </Form>
        </Modal.Body>
      </Modal>

      <Modal
        show={showReportModal}
        onHide={() => setShowReportModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title className="text-danger">Report</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={submitReport}>
            <p>
              Reporting: <strong>{reportData.targetUserName}</strong>
            </p>
            <Form.Select
              className="mb-3"
              value={reportData.reason}
              onChange={(e) =>
                setReportData({ ...reportData, reason: e.target.value })
              }
            >
              <option value="Spam">Spam</option>
              <option value="Harassment">Harassment</option>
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

export default QA;
