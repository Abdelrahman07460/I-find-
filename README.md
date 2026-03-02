# 📍 i-Find: UTM International Student Web App Navigator

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Firebase](https://img.shields.io/badge/firebase-ffca28?style=for-the-badge&logo=firebase&logoColor=black)
![Bootstrap](https://img.shields.io/badge/Bootstrap-563D7C?style=for-the-badge&logo=bootstrap&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Google%20Gemini-8E75B2?style=for-the-badge&logo=google&logoColor=white)

**i-Find** is a centralized, responsive web application designed as a Final Year Project for Universiti Teknologi Malaysia (UTM). It aims to solve the spatial disorientation and information fragmentation faced by new and international students by providing an interactive campus map, a vibrant community hub, and an intelligent AI assistant.

---

## 🚀 Features

### 1. Interactive Campus Map

- Navigate UTM Johor Bahru effortlessly.
- Search for specific faculties, lecture halls (e.g., N28), and amenities.
- Dynamic location rendering with "fly-to" camera animations.

### 2. Community Hub (Events & Q&A)

- **Events:** Browse upcoming campus activities, RSVP ("Count Me In"), and leave feedback.
- **Q&A Forum:** A split-screen discussion board to ask questions, reply to peers, and upvote helpful answers.

### 3. Intelligent AI Assistant (UTM Helper)

- Integrated **Google Gemini AI** accessible via a floating chat widget.
- Provides instant, natural-language answers to university-related queries.

### 4. Secure Admin Dashboard

- Role-Based Access Control (RBAC) protecting administrative routes.
- **Content Moderation:** Approve or reject student-submitted events.
- **User Management:** Ban/Unban users based on community reports.
- **Map Manager:** Add new building coordinates to the database dynamically.

---

## 🛠️ Technology Stack

**Frontend:**

- [React.js](https://reactjs.org/) (Built with Vite for fast performance)
- [React-Bootstrap](https://react-bootstrap.github.io/) (Responsive UI design)
- [React-Leaflet](https://react-leaflet.js.org/) (Interactive mapping)
- [Lucide React](https://lucide.dev/) (Modern iconography)

**Backend & Database:**

- [Google Firebase](https://firebase.google.com/)
  - **Authentication:** Secure email/password login.
  - **Cloud Firestore:** Real-time NoSQL database for posts, users, and locations.

**Artificial Intelligence:**

- [Google Gemini API](https://ai.google.dev/) (`gemini-1.5-flash-latest`)

---

## ⚙️ Local Setup & Installation

To run this project locally on your machine, follow these steps:

### Prerequisites

- Node.js (v18 or higher)
- A Firebase Project (with Authentication and Firestore enabled)
- A Google Gemini API Key

### 1. Clone the repository

```bash
git clone https://github.com/YOUR-USERNAME/i-find-webapp.git
cd i-find-webapp

### Install dependencies
npm install

### Setup Environment Variables
Create a .env file in the root directory and add your Gemini API key:
VITE_GEMINI_API_KEY=your_google_gemini_api_key_here

## Run the Development Server
npm run dev
The application will be available at http://localhost:5173.

## 🛡️ Administrative Access
* To access the Admin Dashboard locally:
* Register a new user account through the web interface.
* Open your Firebase Console -> Firestore Database -> users collection.
* Find your user document and change the role field from "user" to "admin".
* Refresh the application to see the "Admin Panel" button in the navigation bar.

## 👨‍💻 Author
* Abdelrahman Rashad Ali Ahmed Elbarakawi
* Bachelor of Computer Science (Software Engineering)
* Universiti Teknologi Malaysia (UTM)
```
