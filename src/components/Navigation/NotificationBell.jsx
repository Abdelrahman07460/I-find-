import React, { useState, useEffect } from "react";
import { Dropdown, Badge } from "react-bootstrap";
import { Bell } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { db } from "../../config/firebase";
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  doc,
  updateDoc,
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";

const NotificationBell = () => {
  const { currentUser } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const navigate = useNavigate();

  // 1. Listen for Notifications in Real-Time
  useEffect(() => {
    if (!currentUser) return;

    const q = query(
      collection(db, "notifications"),
      where("recipientId", "==", currentUser.uid),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const notifs = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setNotifications(notifs);
    });

    return unsubscribe;
  }, [currentUser]);

  // Count unread
  const unreadCount = notifications.filter((n) => !n.read).length;

  // 2. Mark as Read & Navigate
  const handleNotificationClick = async (notif) => {
    // Mark as read in database
    if (!notif.read) {
      const notifRef = doc(db, "notifications", notif.id);
      await updateDoc(notifRef, { read: true });
    }
    // Go to the link (e.g., /qa or /events)
    navigate(notif.link);
  };

  if (!currentUser) return null;

  return (
    <Dropdown align="end">
      <Dropdown.Toggle
        variant="link"
        className="text-decoration-none p-0 mx-3 position-relative"
        id="dropdown-notif"
      >
        {/* Dynamic Color based on background will be handled by parent, here we default to inherit */}
        <Bell size={24} style={{ color: "inherit" }} />

        {/* RED DOT BADGE */}
        {unreadCount > 0 && (
          <span
            className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
            style={{ fontSize: "0.6rem" }}
          >
            {unreadCount}
          </span>
        )}
      </Dropdown.Toggle>

      <Dropdown.Menu
        style={{ width: "300px", maxHeight: "400px", overflowY: "auto" }}
      >
        <Dropdown.Header>Notifications</Dropdown.Header>
        {notifications.length === 0 ? (
          <Dropdown.Item disabled>No notifications yet.</Dropdown.Item>
        ) : (
          notifications.map((notif) => (
            <Dropdown.Item
              key={notif.id}
              onClick={() => handleNotificationClick(notif)}
              className={!notif.read ? "bg-light fw-bold" : ""}
              style={{ whiteSpace: "normal" }} // Allow text wrapping
            >
              <small
                className="d-block text-muted"
                style={{ fontSize: "10px" }}
              >
                {new Date(notif.createdAt).toLocaleDateString()}
              </small>
              {notif.message}
            </Dropdown.Item>
          ))
        )}
      </Dropdown.Menu>
    </Dropdown>
  );
};

export default NotificationBell;
