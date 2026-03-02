// src/utils/notificationService.js
import { db } from "../config/firebase";
import { collection, addDoc } from "firebase/firestore";

export const sendNotification = async (
  recipientId,
  message,
  type,
  link = "/"
) => {
  // Don't notify yourself
  // (We will handle the check in the component calling this, but safety check here is good too)
  if (!recipientId) return;

  try {
    await addDoc(collection(db, "notifications"), {
      recipientId: recipientId,
      message: message,
      type: type, // 'reply', 'event', 'admin'
      link: link,
      read: false,
      createdAt: new Date().toISOString(),
    });
    console.log("Notification sent!");
  } catch (error) {
    console.error("Error sending notification:", error);
  }
};
