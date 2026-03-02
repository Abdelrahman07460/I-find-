import React, { useState, useEffect } from "react";
import "./Home.css";
import { Link } from "react-router-dom";
import ChooseSection from "../../components/ChooseSection/ChooseSection";
import StartCoursesImg from "../../utils/images/start-courses-img.jpg";
import FaqAccordion from "../../components/FaqAccordion/FaqAccordion";
import { Card, Spinner } from "react-bootstrap";
import { Slide } from "./BackGround";

import { db } from "../../config/firebase";
import {
  collection,
  query,
  orderBy,
  limit,
  onSnapshot,
} from "firebase/firestore";

// Image Imports
import DefaultEventImg from "../../utils/images/blog1-img.jpg"; // Default for Events
import DefaultQAImg from "../../utils/images/blog2-img.jpg"; // Default for Questions

function Home() {
  const [bgImages, setBgImages] = useState([]);
  const [currentBgIndex, setCurrentBgIndex] = useState(0);
  const [latestBlogs, setLatestBlogs] = useState([]);
  const [loadingBlogs, setLoadingBlogs] = useState(true);

  useEffect(() => {
    setBgImages(["pic1.jpeg", "pic2.jpeg", "pic3.jpeg"]);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBgIndex((prevIndex) =>
        prevIndex === bgImages.length - 1 ? 0 : prevIndex + 1
      );
    }, 5000);
    return () => clearInterval(interval);
  }, [bgImages]);

  useEffect(() => {
    const q = query(
      collection(db, "posts"),
      orderBy("createdAt", "desc"),
      limit(3)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const blogsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setLatestBlogs(blogsData);
      setLoadingBlogs(false);
    });
    return unsubscribe;
  }, []);

  return (
    <div className="home-page">
      <Slide images={bgImages} currentIndex={currentBgIndex} />

      <div className="py-5">
        <ChooseSection />
      </div>

      <div className="py-5 bg-light">
        <div className="container">
          <div className="row d-flex align-items-center justify-content-around">
            <div className="col-lg-5">
              <h2 className="text-capitalize text-danger fw-bold">
                Explore UTM's Premier Courses
              </h2>
              <p className="text-muted">
                Access a comprehensive and dynamically updated list of academic
                programs at UTM. From Software Engineering to Business, find all
                the information you need to plan your future.
              </p>
              <Link to="/courses">
                <button
                  type="button"
                  className="btn btn-danger btn-lg mx-0 mx-sm-2 my-2 my-sm-0"
                >
                  View All Courses
                </button>
              </Link>
            </div>
            <div className="col-lg-5 mt-5 mt-lg-0">
              <img
                src={StartCoursesImg}
                className="img-fluid"
                alt="UTM Courses"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="py-5">
        <FaqAccordion />
      </div>

      <div className="blog-section text-light py-5">
        <div className="container d-flex flex-column align-items-center">
          <h2 className="text-center text-capitalize mb-5">
            Latest Activities & News
          </h2>
          <div className="row g-4 w-100">
            {loadingBlogs && (
              <div className="text-center">
                <Spinner animation="border" variant="light" />
              </div>
            )}

            {latestBlogs.map((blog) => {
              // --- NEW IMAGE LOGIC ---
              let displayImg;
              if (blog.imageUrl) {
                displayImg = blog.imageUrl; // Use uploaded image if exists
              } else {
                // If no upload, use static default based on type
                displayImg =
                  blog.type === "question" ? DefaultQAImg : DefaultEventImg;
              }
              // -----------------------

              return (
                <div key={blog.id} className="col-md-6 col-lg-4">
                  <Link
                    to={blog.type === "question" ? "/qa" : "/events"}
                    className="text-decoration-none h-100 d-block"
                  >
                    <Card className="h-100 shadow scale-hover-effect bg-dark text-light border-0">
                      <Card.Img
                        variant="top"
                        src={displayImg} // <--- Uses logic above
                        style={{ height: "200px", objectFit: "cover" }}
                      />
                      <Card.Body className="d-flex flex-column p-4">
                        <h5
                          className="card-title text-danger fw-bold"
                          style={{ minHeight: "50px" }}
                        >
                          {blog.title}
                        </h5>
                        <p className="card-text small text-secondary flex-grow-1">
                          {blog.content
                            ? blog.content.substring(0, 100)
                            : "No description available."}
                          ...
                        </p>
                        <div className="mt-auto pt-3">
                          <span className="text-danger fw-bold">
                            Read More &rarr;
                          </span>
                        </div>
                      </Card.Body>
                    </Card>
                  </Link>
                </div>
              );
            })}
          </div>

          <Link to="/events">
            <button type="button" className="btn btn-danger btn-lg mt-5">
              Check Campus Events
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Home;
