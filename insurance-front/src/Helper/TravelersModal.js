import React, { useState, useEffect } from "react";
import { Modal, Button, Form, Row, Col, Tab, Nav } from "react-bootstrap";

const TravelersModal = ({ show, handleClose = () => {}, onSave = () => {} }) => {
  const [activeTab, setActiveTab] = useState("individual");
  const [primaryContact, setPrimaryContact] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });
  const [travelers, setTravelers] = useState([
    { relation: "Self", name: "", dob: "", passport: "" },
  ]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!show) {
      resetModal();
    }
  }, [show]);

  const validateField = (field, value) => {
    switch (field) {
      case "phone":
        if (!/^\d{10,13}$/.test(value)) return "Phone must be 10 to 13 digits";
        break;
      case "passport":
        if (value.length < 8) return "Min 8 characters required";
        break;
      default:
        if (!value) return "Required field";
    }
    return "";
  };

  // const handleContactChange = (e) => {
  //   const { name, value } = e.target;
  //   setPrimaryContact((prev) => ({ ...prev, [name]: value }));
  //   setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  // };
  const handleContactChange = (e) => {
    const { name, value } = e.target;
    setPrimaryContact((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  
    // Automatically update Full Name of "Self" traveler when Primary Contact's name changes
    if (name === "name") {
      const updatedTravelers = travelers.map((trav) => {
        if (trav.relation === "Self") {
          return { ...trav, name: value };  // Set the name of "Self" traveler
        }
        return trav;
      });
      setTravelers(updatedTravelers);
    }
  };
  
  // const handleTravelerChange = (index, field, value) => {
  //   const updated = [...travelers];
  //   updated[index][field] = value;
  //   setTravelers(updated);
  //   setErrors((prev) => ({
  //     ...prev,
  //     [`${field}-${index}`]: validateField(field, value),
  //   }));
  // };
  // const handleTravelerChange = (index, field, value) => {
  //   const updated = [...travelers];
  //   updated[index][field] = value;
  //   setTravelers(updated);
  //   setErrors((prev) => ({
  //     ...prev,
  //     [`${field}-${index}`]: validateField(field, value),
  //   }));
  // };
  const handleTravelerChange = (index, field, value) => {
    const updated = [...travelers];
    
    if (field === "relation" && value !== "Self") {
      // Clear the full name when the relation is not "Self"
      updated[index].name = ""; 
    } else if (field === "relation" && value === "Self") {
      // Populate the full name with primary contact's name when relation is "Self"
      updated[index].name = primaryContact.name;
    }
    
    updated[index][field] = value;
    setTravelers(updated);
    setErrors((prev) => ({
      ...prev,
      [`${field}-${index}`]: validateField(field, value),
    }));
  };
  

  const handleAddTraveler = () => {
    setTravelers((prev) => [
      ...prev,
      { relation: "", name: "", dob: "", passport: "" },
    ]);
  };

  const handleRemoveTraveler = (index) => {
    setTravelers((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    const newErrors = {};

    Object.entries(primaryContact).forEach(([key, val]) => {
      const err = validateField(key, val);
      if (err) newErrors[key] = err;
    });

    travelers.forEach((trav, i) => {
      Object.entries(trav).forEach(([key, val]) => {
        const err = validateField(key, val);
        if (err) newErrors[`${key}-${i}`] = err;
      });
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSave({ type: activeTab, primaryContact, travelers });
    handleClose();
  };

  const resetModal = () => {
    setPrimaryContact({ name: "", email: "", phone: "", address: "" });
    setTravelers([{ relation: "Self", name: "", dob: "", passport: "" }]);
    setErrors({});
    setActiveTab("individual");
  };

  const handleTabSelect = (k) => {
    setActiveTab(k);
    setTravelers([{ relation: "Self", name: "", dob: "", passport: "" }]);
  };
  

  return (
    <Modal show={show} onHide={handleClose} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Travellers Details</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Tab.Container activeKey={activeTab} onSelect={handleTabSelect}>
          <Nav variant="tabs">
            <Nav.Item>
              <Nav.Link eventKey="individual">Individual</Nav.Link>
            </Nav.Item>
            <Nav.Item>
              <Nav.Link eventKey="family">Family</Nav.Link>
            </Nav.Item>
          </Nav>

          <Tab.Content className="mt-3">
            <h5>Primary Contact</h5>
            <hr></hr>
            <Form>
              <Row>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Full Name *</Form.Label>
                    <Form.Control
                      name="name"
                      value={primaryContact.name}
                      onChange={handleContactChange}
                      isInvalid={!!errors.name}
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.name}
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Email *</Form.Label>
                    <Form.Control
                      name="email"
                      type="email"
                      value={primaryContact.email}
                      onChange={handleContactChange}
                      isInvalid={!!errors.email}
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.email}
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>
              </Row>
              <Row className="mt-3">
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Phone *</Form.Label>
                    <Form.Control
                      name="phone"
                      value={primaryContact.phone}
                      onChange={handleContactChange}
                      isInvalid={!!errors.phone}
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.phone}
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Address *</Form.Label>
                    <Form.Control
                      name="address"
                      value={primaryContact.address}
                      onChange={handleContactChange}
                      isInvalid={!!errors.address}
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.address}
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>
              </Row>

              <hr />
              <h5>Traveller's Info</h5>
              <hr></hr>
              {travelers.map((trav, i) => (
                <Row key={i} className="mb-2">
                  <Col md={2}>
                    <Form.Group>
                      <Form.Label>Relation *</Form.Label>
                      <Form.Select
                        value={trav.relation}
                        onChange={(e) =>
                          handleTravelerChange(i, "relation", e.target.value)
                        }
                      >
                        <option value="Self">Self</option>
                        <option value="Spouse">Spouse</option>
                        <option value="Child">Child</option>
                        <option value="Parent">Parent</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={3}>
                    <Form.Group>
                      <Form.Label>Full Name *</Form.Label>
                      <Form.Control
                        value={trav.name}
                        onChange={(e) =>
                          handleTravelerChange(i, "name", e.target.value)
                        }
                        isInvalid={!!errors[`name-${i}`]}
                      />
                      <Form.Control.Feedback type="invalid">
                        {errors[`name-${i}`]}
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                  <Col md={3}>
                    <Form.Group>
                      <Form.Label>Date of Birth *</Form.Label>
                      <Form.Control
                        type="date"
                        value={trav.dob}
                        onChange={(e) =>
                          handleTravelerChange(i, "dob", e.target.value)
                        }
                        isInvalid={!!errors[`dob-${i}`]}
                      />
                      <Form.Control.Feedback type="invalid">
                        {errors[`dob-${i}`]}
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                  <Col md={3}>
                    <Form.Group>
                      <Form.Label>Passport *</Form.Label>
                      <Form.Control
                        value={trav.passport}
                        onChange={(e) =>
                          handleTravelerChange(i, "passport", e.target.value)
                        }
                        isInvalid={!!errors[`passport-${i}`]}
                      />
                      <Form.Control.Feedback type="invalid">
                        {errors[`passport-${i}`]}
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                  {activeTab === "family" && (
                    <Col md={1} className="d-flex align-items-end">
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleRemoveTraveler(i)}
                      >
                        X
                      </Button>
                    </Col>
                  )}
                </Row>
              ))}
              {activeTab === "family" && (
                <Button className="mt-2" onClick={handleAddTraveler}>
                  + Add Traveler
                </Button>
              )}
            </Form>
          </Tab.Content>
        </Tab.Container>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose}>
          Cancel
        </Button>
        <Button variant="primary" onClick={handleSubmit}>
          Next
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default TravelersModal;
