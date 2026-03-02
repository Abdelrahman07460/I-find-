/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import Container from "react-bootstrap/Container";
import Form from "react-bootstrap/Form";
import ListGroup from "react-bootstrap/ListGroup";
import Button from "react-bootstrap/Button";
import Spinner from "react-bootstrap/Spinner";

// Firebase Imports
import { db } from "../../config/firebase";
import { collection, getDocs } from "firebase/firestore";

// Fix for default Leaflet marker icons
import L from "leaflet";
import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

// Helper Component to fly map
function FlyToLocation({ activeLocation }) {
  const map = useMap();
  if (activeLocation) {
    map.flyTo([activeLocation.lat, activeLocation.lng], 17, {
      duration: 1.5,
    });
  }
  return null;
}

const MapPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeLocation, setActiveLocation] = useState(null);
  const [locations, setLocations] = useState([]); // <--- Data from DB
  const [loading, setLoading] = useState(true);

  // FETCH LOCATIONS FROM FIREBASE
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "locations"));
        const locList = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setLocations(locList);
      } catch (error) {
        console.error("Error fetching map data:", error);
      }
      setLoading(false);
    };

    fetchLocations();
  }, []);

  // Search Logic
  const filteredLocations = locations.filter((loc) =>
    loc.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleLocationClick = (loc) => {
    setActiveLocation(loc);
    setSearchTerm(loc.name);
  };

  return (
    <div
      className="map-page"
      style={{ paddingTop: "80px", paddingBottom: "50px" }}
    >
      <Container>
        <h2 className="text-center mb-4 text-danger fw-bold">
          UTM Campus Navigator
        </h2>

        {/* Loading Spinner */}
        {loading && (
          <div className="text-center mb-4">
            <Spinner animation="border" variant="danger" />
          </div>
        )}

        {/* Search Section */}
        <div className="row mb-3">
          <div className="col-md-8 mx-auto position-relative">
            <Form.Control
              type="text"
              placeholder="Search for a building (e.g. N28)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="shadow-sm"
              disabled={loading}
            />

            {/* Suggestions */}
            {searchTerm && filteredLocations.length > 0 && !activeLocation && (
              <ListGroup
                className="position-absolute w-100"
                style={{ zIndex: 1000, maxHeight: "200px", overflowY: "auto" }}
              >
                {filteredLocations.map((loc) => (
                  <ListGroup.Item
                    key={loc.id}
                    action
                    onClick={() => handleLocationClick(loc)}
                  >
                    {loc.name}{" "}
                    <small className="text-muted">({loc.type})</small>
                  </ListGroup.Item>
                ))}
              </ListGroup>
            )}
          </div>
        </div>

        {/* Map Section */}
        <div
          style={{
            height: "600px",
            width: "100%",
            border: "4px solid #dc3545",
            borderRadius: "15px",
            overflow: "hidden",
            position: "relative",
          }}
        >
          <MapContainer
            center={[1.5601, 103.6422]}
            zoom={15}
            style={{ height: "100%", width: "100%" }}
          >
            <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <FlyToLocation activeLocation={activeLocation} />

            {/* Markers from Database */}
            {locations.map((loc) => (
              <Marker
                key={loc.id}
                position={[loc.lat, loc.lng]}
                eventHandlers={{
                  click: () => setActiveLocation(loc),
                }}
              >
                <Popup>
                  <b style={{ color: "#dc3545" }}>{loc.name}</b>
                  <br />
                  Type: {loc.type}
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        <div className="text-center mt-3">
          <Button
            variant="outline-danger"
            onClick={() => setActiveLocation(null) || setSearchTerm("")}
          >
            Reset Map
          </Button>
        </div>
      </Container>
    </div>
  );
};

export default MapPage;
