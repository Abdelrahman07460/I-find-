import { Link } from "react-router-dom";
import PropTypes from "prop-types";
import { useState, useEffect } from "react";
import { ArrowRight, ArrowLeft } from "lucide-react";
import "./BackGround.css";

const Slide = ({ images }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) =>
        prevIndex === images.length - 1 ? 0 : prevIndex + 1
      );
    }, 5000);

    return () => clearInterval(interval);
  }, [images]);

  const goToPreviousSlide = () => {
    setCurrentImageIndex((prevIndex) =>
      prevIndex === 0 ? images.length - 1 : prevIndex - 1
    );
  };

  const goToNextSlide = () => {
    setCurrentImageIndex((prevIndex) =>
      prevIndex === images.length - 1 ? 0 : prevIndex + 1
    );
  };

  return (
    <div
      className="h-100 min-vh-100 d-flex align-items-center text-light"
      style={{
        backgroundImage: `linear-gradient(rgba(5, 10, 35, 0.75), rgba(5, 10, 35, 0.75)), url(${images[currentImageIndex]})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        transition: "background-image 0.5s ease-in-out",
      }}
    >
      <div className="container d-flex flex-column align-items-center text-center">
        <h1
          className="display-3 fw-bold"
          style={{ textShadow: "2px 2px 5px rgba(0,0,0,0.5)" }}
        >
          Navigate UTM Like Never Before
        </h1>

        <p className="lead my-4 w-75">
          Welcome to <span className="text-danger fw-bold">i-Find</span>, your
          all-in-one digital navigator for Universiti Teknologi Malaysia. Find
          buildings, connect with the community, and get answers instantly.
        </p>

        <div className="d-flex flex-column flex-sm-row align-items-center">
          <Link to="/map">
            <button
              type="button"
              className="btn btn-danger btn-lg mx-0 mx-sm-2 my-2 my-sm-0"
            >
              Launch Campus Map
            </button>
          </Link>

          {/* --- FIXED LINK HERE: Changed /blog to /events --- */}
          <Link to="/events">
            <button
              type="button"
              className="btn btn-outline-light btn-lg mx-0 mx-sm-2 my-2 my-sm-0"
            >
              Visit Events Hub
            </button>
          </Link>
        </div>
      </div>

      <div className="position-absolute bottom-0 start-0 m-3 m-md-5">
        <button
          type="button"
          className="btn btn-light mx-2"
          onClick={goToPreviousSlide}
        >
          <ArrowLeft size={28} color="#dc3545" />
        </button>
        <button
          type="button"
          className="btn btn-light mx-2"
          onClick={goToNextSlide}
        >
          <ArrowRight size={28} color="#dc3545" />
        </button>
      </div>
    </div>
  );
};

Slide.propTypes = {
  images: PropTypes.arrayOf(PropTypes.string).isRequired,
};

export { Slide };
