import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Card,
  Container,
  Row,
  Col,
  Badge,
  Spinner,
  Button,
  Modal,
} from "react-bootstrap";
import { generateMotorPolicyPDF } from "./MotorpdfGenerator";

const MotorCart = () => {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPolicy, setSelectedPolicy] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    axios
      .get("http://localhost:3000/motorcart", { withCredentials: true })
      .then((res) => {
        setPolicies(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching motor policies:", err);
        setLoading(false);
      });
  }, []);

  const getPlanBadge = (plan) => {
    switch (plan?.toLowerCase()) {
      case "Basic Plan":
        return <Badge bg="secondary">🛠️ Basic Plan</Badge>;
      case "Comprehensive Plan":
        return <Badge bg="primary">🚗 Comprehensive Paln</Badge>;
      case "Premium Plan":
        return <Badge bg="warning text-dark">🚀Premium Plan</Badge>;
      default:
        return <Badge bg="dark">{plan}</Badge>;
    }
  };
  
  const handleCardClick = (policy) => {
    setSelectedPolicy(policy);
    setShowModal(true);
  };

  if (loading)
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" />
      </div>
    );
    const handleDownloadPDF = (policy) => {
        generateMotorPolicyPDF(policy); // 👈 send the entire policy object
      };
    

  return (
    <Container className="my-4">
      <h2 className="mb-4 text-center bg-dark text-light">🚗 My Motor Policies</h2>

      {policies.length === 0 ? (
        <p className="text-center text-muted">No motor policies found.</p>
      ) : (
        <div className="d-flex overflow-auto gap-4 px-2">
          {policies.map((policy, index) => (
            <Card
              key={index}
              style={{ minWidth: "320px", cursor: "pointer" }}
              className="shadow-sm bg-secondary"
              onClick={() => handleCardClick(policy)}
            >
              <Card.Body>
                <Card.Title>{getPlanBadge(policy.plan_selected)}</Card.Title>
                <Card.Subtitle className="mb-2 text-light">
                  Policy ID: {policy.policyid}
                </Card.Subtitle>
                <p className="mb-1 text-light">
                  <strong>Owner:</strong> {policy.owner_name}
                </p>
                <p className="mb-1 text-light">
                  <strong>Vehicle:</strong> {policy.vehicle_number}
                </p>
                <p className="mb-1 text-light">
                  <strong>Amount:</strong> ₹{policy.amount}
                </p>
              </Card.Body>
            </Card>
          ))}
        </div>
      )}

      {/* Modal for Policy Details */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>🔍 Motor Policy Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedPolicy && (
            <>
              <Row className="mb-2">
                <Col><strong>Policy ID:</strong></Col>
                <Col>{selectedPolicy.policyid}</Col>
              </Row>
              <Row className="mb-2">
                <Col><strong>Plan:</strong></Col>
                <Col>{getPlanBadge(selectedPolicy.plan_selected)}</Col>
              </Row>
              <Row className="mb-2">
                <Col><strong>Owner:</strong></Col>
                <Col>{selectedPolicy.owner_name}</Col>
              </Row>
              <Row className="mb-2">
                <Col><strong>Vehicle No:</strong></Col>
                <Col>{selectedPolicy.vehicle_number}</Col>
              </Row>
              <Row className="mb-2">
                <Col><strong>Brand/Model:</strong></Col>
                <Col>{selectedPolicy.brand} {selectedPolicy.model}</Col>
              </Row>
              <Row className="mb-2">
                <Col><strong>Fuel:</strong></Col>
                <Col>{selectedPolicy.fuel_type}</Col>
              </Row>
              <Row className="mb-2">
                <Col><strong>Reg Date:</strong></Col>
                <Col>{selectedPolicy.registration_date}</Col>
              </Row>
              <Row className="mb-2">
                <Col><strong>Benefits:</strong></Col>
                <Col>{selectedPolicy.benefits}</Col>
              </Row>
              <Row>
                <Col><strong>Amount:</strong></Col>
                <Col>₹{selectedPolicy.amount}</Col>
              </Row>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
        <Button variant="warning" onClick={() => handleDownloadPDF(selectedPolicy)}>
            Download Pdf Again
          </Button>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default MotorCart;
