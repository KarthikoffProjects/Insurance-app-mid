import axios from "axios";
import React, { useEffect, useState } from "react";
import { Container, Form, Button, Card, Spinner, Row, Col, Navbar, Nav, ProgressBar } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import './Styles/Motor.css';
import { generateMotorPolicyPDF } from "../Helper/MotorpdfGenerator";

const MotorInsurance = () => {
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [vehicleDetails, setVehicleDetails] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [plan, Setplan] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [email, setEmail] = useState("");
  const [amount,setamount]=useState("");
  const[benefit,setbenefit]=useState("");
const [dob, setDob] = useState("");
const [phone, setPhone] = useState("");
const [agree, setAgree] = useState(false);
  const navigate = useNavigate();
  const vehicleOptions = [
    {
      ownername: "Sundar",
      brand: "Hyundai",
      model: "i20 Sportz",
      fuel: "Petrol",
      registrationDate: "2023-10-15",
    },
    {
      ownername: "Aadhya",
      brand: "Maruthi Suzuki",
      model: "Swift VXI 2020",
      fuel: "Petrol",
      registrationDate: "2020-08-26",
    },
  ];

  useEffect(() => {
    //fetching plandata
    axios.get("http://localhost:3000/MotorPlans", { withCredentials: true })
      .then(res => {
        Setplan(res.data);
        console.log("Plans fetched", res.data);
      })
      .catch(err => console.error(err));
      //payment-window
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      document.body.appendChild(script);
  }, []);

  // const handleFetchDetails = (e) => {
  //   e.preventDefault();
  //   if (!vehicleNumber.trim()) {
  //     alert("Please enter a valid vehicle number");
  //     return;
  //   }

  //   setLoading(true);
  //   setTimeout(() => {
  //     setVehicleDetails([{
  //       ownername: "Sundar",
  //       brand: "Hyundai",
  //       model: "i20 Sportz",
  //       fuel: "Petrol",
  //       registrationDate: "2019-06-15",
  //     },{
  //       ownername: "Aadhya",
  //       brand: "Maruthi Suzuki",
  //       model: "Swift VXI 2020",
  //       fuel: "Petrol",
  //       registrationDate: "2019-06-15",
  //     }]);
  //     setLoading(false);
  //     setCurrentStep(1); // After fetching, move to step 1
  //   }, 2000);
  // };
  const handleFetchDetails = (e) => {
    e.preventDefault();
    if (!vehicleNumber.trim()) {
      alert("Please enter a valid vehicle number");
      return;
    }
  
    setLoading(true);
    setTimeout(() => {
      // From the vehicleOptions picking random vehicleDetails
      const randomVehicle = vehicleOptions[Math.floor(Math.random() * vehicleOptions.length)];
      setVehicleDetails(randomVehicle);
      setLoading(false);
      setCurrentStep(1);
    }, 2000);
  };
  const handleContinueToPlanSelection = () => {
    setCurrentStep(2); // Move to plan selection
  };

  const handleBack = () => {
    navigate(-1);
  };

  const getProgress = () => {
    if (currentStep === 0) return 0;
    if (currentStep === 1) return 25;
    if (currentStep === 2) return 50;
    if (currentStep === 3) return 75;
    if (currentStep === 4) return 100;
    return 0;
  };
  // const handleamount = () => {
  //   const selected = plan.find(item => item.plan_name === selectedPlan);
  //   console.log("select",selected);
  //   if (selected) {
  //     setamount(selected.amount);
  //   } else {
  //     setamount(0); // or handle error gracefully
  //   }
  // };
  // const handleamount = () => {
  //   const selected = plan.find(p => p.plan_name.trim() === selectedPlan.trim());
  //   if (selected) {
  //     setamount(parseFloat(selected.amount)); // safely convert to number
  //   } else {
  //     setamount(0); // fallback if not found
  //   }
  // };
 


useEffect(() => {
  if (selectedPlan && plan.length > 0) {
    const selected = plan.find(p => p.plan_name.trim() === selectedPlan.trim());
    if (selected) {
      setamount(parseFloat(selected.amount));
      setbenefit(selected.benefits)
    } else {
      setamount(0);
      setbenefit("")
    }
  }
}, [selectedPlan, plan]);
const generatePolicyId = () => {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, ''); // 20250414
  const random = Math.random().toString(36).substring(2, 8).toUpperCase(); // e.g., ABC123
  return `MOTORP-${date}-${random}`;
};
  const handlePaymentSuccess = async () => {
    console.log("plan",selectedPlan)
    const policyid=generatePolicyId();
    try {
        // Extract required variables
        const motorPolicyData = {
            ownername: vehicleDetails?.ownername,          
            email: email,                              
            phone: phone,                                 
            dob: dob,                                     
            vehicle_number: vehicleNumber,                
            brand: vehicleDetails?.brand,                 
            model: vehicleDetails?.model,                 
            fuel_type: vehicleDetails?.fuel,               
            registration_date: vehicleDetails?.registrationDate,  
            plan_selected: selectedPlan,                  
            amount:amount,                               
            benefits:benefit  ,   
            policyId:policyid
        };

        const options = {
            key: "rzp_test_1DP5mmOlF5G5ag",
            amount: amount * 100, // Razorpay needs amount in paise
            currency: "INR",
            name: "Motor Insurance Payment",
            description: "Pay and complete your policy booking",
            theme: {
                color: "#3399cc",
            },
            handler: async function (response) {
                // This function runs AFTER successful payment
                try {
                    // Make the API call to store motor insurance policy data
                    const result = await axios.post('http://localhost:3000/MotorPolicy', motorPolicyData,{withCredentials:true});

                    if (result.status === 200) {
                        alert("Motor Insurance policy created successfully! 🎉");
                        generateMotorPolicyPDF(motorPolicyData);
                        navigate('/');
                    } else {
                        alert("Failed to create policy. Please contact support.");
                    }
                } catch (error) {
                    console.error("Error during saving policy:", error);
                    alert("Error saving policy data after payment.");
                }
            },
            prefill: {
                name: vehicleDetails?.ownername,           // Prefill with vehicle owner details
                email: email,                              // Prefill email
                contact: phone,                            // Prefill phone number
            },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();

    } catch (error) {
        console.error("Error during Razorpay payment initialization:", error);
        alert("Payment failed to start.");
    }
};

  

  return (
    <div style={{ backgroundColor: "grey", minHeight: "100vh" }}>
      {/* Navbar */}
      <Navbar bg="dark" variant="dark" expand="lg" className="shadow-sm">
        <Container>
          <Button variant="outline-light" onClick={handleBack} className="me-2">←</Button>
          <Navbar.Brand>MotorInsurance</Navbar.Brand>
          <Nav className="ms-auto">
            <Nav.Link href="/motor-cart" className="text-light">My Policies</Nav.Link>
          </Nav>
        </Container>
      </Navbar>

      {/* Main Content */}
      <Container className="py-5">
        <h2 className="motor-title">Motor Insurance</h2>

        {/* Progress Bar */}
        <ProgressBar now={getProgress()} label={`${getProgress()}%`} className="mb-4" style={{ height: '20px' }} />

        {/* Step Titles */}
        <Row className="text-center mb-5">
          <Col className={currentStep >= 0 ? 'fw-bold text-primary' : ''}>Vehicle Number</Col>
          <Col className={currentStep >= 1 ? 'fw-bold text-primary' : ''}>Vehicle Details</Col>
          <Col className={currentStep >= 2 ? 'fw-bold text-primary' : ''}>Plan Selection</Col>
          <Col className={currentStep >= 3 ? 'fw-bold text-primary' : ''}>Prepayment</Col>
          <Col className={currentStep >= 4 ? 'fw-bold text-primary' : ''}>Make Payment</Col>
        </Row>
      
        <Button variant="outline-dark back-btn me-2" onClick={()=>setCurrentStep(currentStep - 1)} className="me-2" disabled={currentStep===0}>←Back</Button>
        {/* Vehicle Number Form */}
        {currentStep === 0 && (
          <Card className="motor-card mx-auto" style={{ maxWidth: "500px" }}>
            <Form onSubmit={handleFetchDetails}>
              <Form.Group controlId="vehicleNumber">
                <Form.Label>Enter Vehicle Number</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="e.g. TN01AB1234"
                  value={vehicleNumber}
                  onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
                />
              </Form.Group>

              <div className="text-center mt-4">
                <Button type="submit" variant="primary" className="w-100">
                  {loading ? <Spinner animation="border" size="sm" /> : "Fetch Vehicle Details"}
                </Button>
              </div>
            </Form>
          </Card>
        )}

        {/* Vehicle Details Card */}
        {vehicleDetails && currentStep === 1 && (
          <Card className="motor-card mx-auto" style={{ maxWidth: "500px" }}>
            <h4 className="mb-3 text-center">Vehicle Details</h4>
            <Row><Col><strong>OwnerName:</strong> {vehicleDetails.ownername}</Col></Row>
            <Row><Col><strong>Brand:</strong> {vehicleDetails.brand}</Col></Row>
            <Row className="mt-2"><Col><strong>Model:</strong> {vehicleDetails.model}</Col></Row>
            <Row className="mt-2"><Col><strong>Fuel:</strong> {vehicleDetails.fuel}</Col></Row>
            <Row className="mt-2"><Col><strong>Registration Date:</strong> {vehicleDetails.registrationDate}</Col></Row>

            <div className="text-center mt-4">
              <Button variant="success" className="w-100" onClick={handleContinueToPlanSelection}>
                Continue to Plan Selection
              </Button>
            </div>
          </Card>
        )}

        {/* Plan Selection */}
        {currentStep === 2 && (
  <div className="d-flex flex-column align-items-center mt-4" style={{ width: '100%', maxWidth: '800px' }}>
    <h4 className="mb-4">Select Your Insurance Plan</h4>

    <div className="d-flex flex-wrap justify-content-center gap-4">
      {Array.isArray(plan) && plan.map((item, index) => (
        <Card
          key={index}
          className={`plan-card shadow${selectedPlan === item.plan_name ? 'border-primary border-3' : ''}`}
          style={{ cursor: 'pointer', borderRadius: '12px', transition: '0.3s', width: '250px' }}
          onClick={() => setSelectedPlan(item.plan_name)}
        >
          <div>
            <h5 className="text-center">{item.plan_name}</h5>
            <div className="text-muted text-center mb-2">₹{item.amount}</div>
            <ul className="text-start" style={{ fontSize: '14px', paddingLeft: '18px' }}>
              {item.benefits.split(',').map((benefit, i) => (
                <li key={i}>{benefit.trim()}</li>
              ))}
            </ul>
          </div>

          {selectedPlan === item.plan_name && (
            <span className="badge bg-success mt-3">Selected</span>
          )}
        </Card>
      ))}
    </div>

    <div className="text-end mt-4 w-100">
      <Button
        variant="primary"
        className="motor-btn"
        disabled={!selectedPlan}
        onClick={() => setCurrentStep(3)}
      >
        Continue to Payment
      </Button>
    </div>
  </div>
)}
{/* Prepayment Form */}
{currentStep === 3 && (
  <Card className="p-4 mx-auto shadow mt-4" style={{ maxWidth: "600px" }}>
    <h4 className="mb-4 text-center">Confirm Your Details</h4>
    <Form>

      {/* Owner Name (Prefilled and Disabled) */}
      <Form.Group controlId="ownerName" className="mb-3">
        <Form.Label>Owner Name</Form.Label>
        <Form.Control
          type="text"
          value={vehicleDetails?.ownername || ""}
          readOnly
        />
      </Form.Group>

      {/* Email Address */}
      <Form.Group controlId="email" className="mb-3">
        <Form.Label>Email Address</Form.Label>
        <Form.Control
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          isInvalid={email && !/\S+@\S+\.\S+/.test(email)}
        />
        <Form.Control.Feedback type="invalid">
          Please enter a valid email.
        </Form.Control.Feedback>
      </Form.Group>

      {/* Date of Birth */}
      <Form.Group controlId="dob" className="mb-3">
        <Form.Label>Date of Birth</Form.Label>
        <Form.Control
          type="date"
          value={dob}
          onChange={(e) => setDob(e.target.value)}
        />
      </Form.Group>

      {/* Phone Number */}
      <Form.Group controlId="phone" className="mb-3">
        <Form.Label>Phone Number</Form.Label>
        <Form.Control
          type="text"
          placeholder="Enter phone number"
          value={phone}
          onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} // Only allow numbers
          isInvalid={phone.length > 0 && phone.length < 10}
        />
        {phone.length > 0 && phone.length < 10 && (
          <Form.Text className="text-danger">
            Phone number must be at least 10 digits.
          </Form.Text>
        )}
      </Form.Group>

      {/* Terms and Conditions */}
      <Form.Group controlId="terms" className="mb-3">
        <Form.Check
          type="checkbox"
          label="I agree to the Terms and Conditions"
          checked={agree}
          onChange={(e) => setAgree(e.target.checked)}
        />
      </Form.Group>

      {/* Buy Now Button */}
      <div className="text-center mt-4">
        <Button
          variant="success"
          className="w-100"
          disabled={!email || !dob || phone.length < 10 || !agree}
          onClick={() => setCurrentStep(4)}
        >
          Buy Now
        </Button>
      </div>

    </Form>
  </Card>
)}
{/* Make Payment Window (Step 4) */}
{currentStep === 4 && (
  <Card className="p-4 mx-auto shadow mt-4" style={{ maxWidth: "600px" }}>
    <h4 className="mb-4 text-center">Make Payment</h4>

    {/* Display Vehicle Details */}
    <Row className="mb-3">
      <Col><strong>Owner Name:</strong> {vehicleDetails?.ownername}</Col>
    </Row>
    <Row className="mb-3">
      <Col><strong>Vehicle Brand:</strong> {vehicleDetails?.brand}</Col>
    </Row>
    <Row className="mb-3">
      <Col><strong>Model:</strong> {vehicleDetails?.model}</Col>
    </Row>
    <Row className="mb-3">
      <Col><strong>Fuel Type:</strong> {vehicleDetails?.fuel}</Col>
    </Row>
    <Row className="mb-3">
      <Col><strong>Registration Date:</strong> {vehicleDetails?.registrationDate}</Col>
    </Row>

    {/* Display Selected Plan and Amount */}
    <Row className="mb-3">
      <Col><strong>Selected Plan:</strong> {selectedPlan}</Col>
    </Row>
    <Row className="mb-3">
      <Col><strong>Amount:</strong> ₹{amount}</Col>
    </Row>
    <Row className="mb-3">
      <Col><strong>Benefit:</strong>{benefit}</Col>
    </Row>

    {/* Payment Button */}
    <div className="text-center mt-4">
      <Button
        variant="success"
        onClick={handlePaymentSuccess} // Handle payment logic here
        className="w-100"
      >
        Proceed to Payment
      </Button>
      {/* <button onClick={handleamount}>Amount</button> */}
    </div>
  </Card>
)}



      </Container>
    </div>
  );
};

export default MotorInsurance;
