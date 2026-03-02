import React, { useState, useEffect } from "react";
import "./Courses.css";
import { Card, Spinner } from "react-bootstrap";
import FaqAccordion from "../../components/FaqAccordion/FaqAccordion";

// Firebase
import { db } from "../../config/firebase";
import { collection, getDocs } from "firebase/firestore";

// Images (Keep these imports!)
import ArtCourseImg from "../../utils/images/art-course.jpg";
import BusinessCourseImg from "../../utils/images/business-course.jpg";
import ComputerScienceCourseImg from "../../utils/images/computer-science-course.jpg";
import EducationCourseImg from "../../utils/images/education-course.jpg";
import HealthcareCourseImg from "../../utils/images/healthcare-course.jpg";
import LawCourseImg from "../../utils/images/law-course.jpg";
import MusicCourseImg from "../../utils/images/music-course.jpg";
import SportCourseImg from "../../utils/images/sport-course.jpg";

// SMART MAPPING: Map the text string to the actual image file
const imageMap = {
  Art: ArtCourseImg,
  Business: BusinessCourseImg,
  Computer: ComputerScienceCourseImg,
  Education: EducationCourseImg,
  Healthcare: HealthcareCourseImg,
  Law: LawCourseImg,
  Music: MusicCourseImg,
  Sport: SportCourseImg,
};

function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch Courses from Firebase
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "courses"));
        const courseList = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setCourses(courseList);
      } catch (error) {
        console.error("Error fetching courses:", error);
      }
      setLoading(false);
    };

    fetchCourses();
  }, []);

  return (
    <div className="courses-page">
      <header className="height-75">
        <div className="container h-100 d-flex flex-column align-items-center justify-content-center text-light">
          <h1 className="text-center fw-semibold">Our Courses</h1>
          <p className="text-center w-75 mb-5">
            Explore the wide variety of academic programs available at UTM. Find
            detailed information about subjects, credit hours, and lecturers.
          </p>
        </div>
      </header>

      <div className="container py-5">
        {/* Loading Spinner */}
        {loading && (
          <div className="text-center">
            <Spinner animation="border" variant="danger" />
          </div>
        )}

        {/* Empty State */}
        {!loading && courses.length === 0 && (
          <div className="text-center">
            <h3>No courses added yet.</h3>
            <p>Check back later or ask the Admin to update the list.</p>
          </div>
        )}

        {/* Dynamic Course Grid */}
        <div className="row g-4">
          {courses.map((course) => (
            <div key={course.id} className="col-lg-6">
              <Card className="text-white shadow scale-hover-effect border-0">
                {/* Use the Map to pick the right image */}
                <Card.Img
                  src={imageMap[course.imgType] || ComputerScienceCourseImg}
                />
                <Card.ImgOverlay
                  className="d-flex flex-column align-items-center justify-content-center p-md-5"
                  style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
                >
                  <Card.Title className="fs-1 text-danger fw-bold shadow-text">
                    {course.title}
                  </Card.Title>
                  <Card.Text className="text-center fw-light">
                    {course.description}
                  </Card.Text>
                </Card.ImgOverlay>
              </Card>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-dark text-light py-5">
        <FaqAccordion />
      </div>
    </div>
  );
}

export default Courses;
