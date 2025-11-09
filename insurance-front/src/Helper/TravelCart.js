import React, { useEffect, useState } from "react";
import axios from "axios";
import { Card, Container, Modal, Button, Row, Col, Badge } from "react-bootstrap";
import {generateSimplePDF} from "../Helper/pdfGenerator"; 

const TravelCart = () => {
  const [policies, setPolicies] = useState([]);
  const [selectedPolicy, setSelectedPolicy] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    axios
      .get("http://localhost:3000/travelcart", { withCredentials: true })
      .then((res) => setPolicies(res.data))
      .catch((err) => console.error("Error fetching cart data:", err));
  }, []);

  const handleCardClick = (policy) => {
    setSelectedPolicy(policy);
    setShowModal(true);
  };

  const getPlanBadge = (plan) => {
    switch (plan.toLowerCase()) {
      case "economic":
        return <Badge bg="secondary">🪙 Economic</Badge>;
      case "premium":
        return <Badge bg="primary">💎 Premium</Badge>;
      case "ultra premium":
        return <Badge bg="warning text-dark">👑 Ultra Premium</Badge>;
      default:
        return <Badge bg="dark">{plan}</Badge>;
    }
  };

  const handleDownloadPDF = () => {
    if (selectedPolicy) {
      const formData = {
        policyType: selectedPolicy.policyType,
        destination: selectedPolicy.destination,
        departureDate: selectedPolicy.departureDate,
        arrivalDate: selectedPolicy.arrivalDate,
        primaryContact: {
          name: selectedPolicy.primaryName, // or fetch if available
          email: selectedPolicy.email,
          phone: selectedPolicy.phone,
        },
        travelers: selectedPolicy.travelers, // optional, only if stored
      };
      generateSimplePDF(formData, selectedPolicy.selectedPlan, selectedPolicy.quoteAmount,selectedPolicy.benefits,selectedPolicy.policyId);
    }
  };

  return (
    <Container className="my-4">
      <h2 className="mb-4 text-center">🧾 My Travel Policies</h2>

      <div className="d-flex overflow-auto gap-4 px-2">
        {policies.map((policy, index) => (
          <Card
            key={index}
            style={{ minWidth: "320px", cursor: "pointer" }}
            className="shadow-sm"
            onClick={() => handleCardClick(policy)}
          >
            <Card.Body>
              <Card.Title>{policy.policyType}</Card.Title>
              <Card.Subtitle className="mb-2 text-muted">
                {policy.destination}
              </Card.Subtitle>
              <p className="mb-1"><strong>Plan:</strong> {getPlanBadge(policy.selectedPlan)}</p>
              <p className="mb-1"><strong>Quote:</strong> ₹{policy.quoteAmount}</p>
            </Card.Body>
          </Card>
        ))}
      </div>

      {policies.length === 0 && (
        <p className="text-center text-muted mt-4">
          No policies yet. Purchase one to view here.
        </p>
      )}

      {/* Modal for Details */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>📄 Policy Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedPolicy && (
            <>
            <Row className="mb-2">
            <Col><strong>Policy Id:</strong></Col>
            <Col>{selectedPolicy.policyId}</Col>
            </Row>
              <Row className="mb-2">
                <Col><strong>Policy Type:</strong></Col>
                <Col>{selectedPolicy.policyType}</Col>
              </Row>
              <Row className="mb-2">
                <Col><strong>Destination:</strong></Col>
                <Col>{selectedPolicy.destination}</Col>
              </Row>
              <Row className="mb-2">
                <Col><strong>Departure:</strong></Col>
                <Col>{selectedPolicy.departureDate}</Col>
              </Row>
              <Row className="mb-2">
                <Col><strong>Arrival:</strong></Col>
                <Col>{selectedPolicy.arrivalDate}</Col>
              </Row>
              <Row className="mb-2">
                <Col><strong>Plan:</strong></Col>
                <Col>{getPlanBadge(selectedPolicy.selectedPlan)}</Col>
              </Row>
              <Row className="mb-2">
                <Col><strong>Quote:</strong></Col>
                <Col>₹{selectedPolicy.quoteAmount}</Col>
              </Row>
              <hr />
              <Row className="mb-2">
                <Col><strong>Phone:</strong></Col>
                <Col>{selectedPolicy.phone}</Col>
              </Row>
              <Row className="mb-2">
                <Col><strong>Email:</strong></Col>
                <Col>{selectedPolicy.email}</Col>
              </Row>
              <Row>
                <Col><strong>Created:</strong></Col>
                <Col>{new Date(selectedPolicy.createdAt).toLocaleString()}</Col>
              </Row>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="primary" onClick={handleDownloadPDF}>
            📥 Download PDF Again
          </Button>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default TravelCart;
