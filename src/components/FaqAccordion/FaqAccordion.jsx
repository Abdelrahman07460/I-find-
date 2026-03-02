import "./FaqAccordion.css";
import Accordion from "react-bootstrap/Accordion";

function FaqAccordion() {
  return (
    <div className="faq-section">
      <div className="container d-flex flex-column align-items-center">
        <h2 className="text-center text-capitalize mb-5">
          Frequently asked questions
        </h2>
        <p className="text-center mb-5">
        support students—especially new and international students—by providing quick, clear, and centralized answers to commonly asked questions about university life at UTM.
        </p>
        <Accordion defaultActiveKey="" flush>
          <Accordion.Item eventKey="0">
            <Accordion.Header>Where can I see the list of courses and credit hours required for my degree?</Accordion.Header>
            <Accordion.Body>
              Refe to UTM student logbook attached below
              
            </Accordion.Body>
          </Accordion.Item>
          <Accordion.Item eventKey="1">
            <Accordion.Header>How do I join student communities or cultural clubs at UTM?</Accordion.Header>
            <Accordion.Body>
              Answer
            </Accordion.Body>
          </Accordion.Item>
          <Accordion.Item eventKey="2">
            <Accordion.Header>How can I get my student ID card?</Accordion.Header>
            <Accordion.Body>
            Answer
            </Accordion.Body>
          </Accordion.Item>
          <Accordion.Item eventKey="3">
            <Accordion.Header>How do I access Wi-Fi on campus?</Accordion.Header>
            <Accordion.Body>
            Answer
            </Accordion.Body>
          </Accordion.Item>
        </Accordion>
      </div>
    </div>
  );
}

export default FaqAccordion;
