import React, { useState, useEffect } from 'react';
import axios from "axios";
import { Link } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
// import plansData from '../Helper/PlanDetails.json';
import pdfGenerate, { GenerateSimplePDF, generateSimplePDF } from '../Helper/pdfGenerator';
import {
  Container, Row, Col, Form, Navbar, Nav,
  ProgressBar, Button, Card
} from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import './Styles/Travel.css'
import { jsPDF } from "jspdf";
import TravelersModal from '../Helper/TravelersModal';

const TravelInsurance = () => {
  const [showModal, setShowModal] = useState(false);
  const [policyId, setPolicyId] = useState(null);
  const [formData, setFormData] = useState({
    policyType: '',
    primaryContact: {},
    travelers: [],
    destination: '',
    departureDate: '',
    arrivalDate: ''
  });
  const [currentStep, setCurrentStep] = useState(0);
  const [touched, setTouched] = useState({});
  const [quoteAmount, setQuoteAmount] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState('');
  const [travelData, setTravelData] = useState([]);
  const [planOptions, setPlanOptions] = useState([]);
  const[CartData,setCartData]=useState([]);
  const[selectedbenefits,setSelectedbenefits]=useState([]);

  const navigate = useNavigate();
  // 1) Fetch full Travelrefer for dropdowns
  useEffect(() => {
    axios.get("http://localhost:3000/travelrefer", { withCredentials: true })
      .then(res => setTravelData(res.data))
      .then(console.log(travelData))
      .catch(err => console.error(err));
  }, []);

  // 2) Whenever policyType+destination chosen, fetch matching plans
  useEffect(() => {
    if (formData.policyType && formData.destination) {
      axios.post('http://localhost:3000/travelrefer-plan', 
        {
          policytype: formData.policyType,
          Destination: formData.destination
        },
        {
         withCredentials: true
        })
      .then(res => {console.log("plans",res.data)
        setPlanOptions(res.data)})
      .catch(err => console.error(err));
    } else {
      setPlanOptions([]);
    }
  }, [formData.policyType, formData.destination]);

  // Fill‑Details change handler
  const handleChange = e => {
    const { name, value } = e.target;
    let updated = { ...formData, [name]: value };
    if (name === 'policyType' && value === 'Yearly') {
      updated.departureDate = '';
      updated.arrivalDate = '';
    }
    if (name === 'departureDate' && formData.policyType === 'Yearly') {
      const d = new Date(value);
      d.setFullYear(d.getFullYear() + 1);
      updated.arrivalDate = d.toISOString().split('T')[0];
    }
    setFormData(updated);
    setTouched(prev => ({ ...prev, [name]: true }));
  };

  // Step logic + default quote = Economic
  useEffect(() => {
    //Automatic movement of step1
    const validStep1 =
      formData.policyType &&
      formData.travelers.length > 0 &&
      formData.destination &&
      formData.departureDate &&
      formData.arrivalDate;
    setCurrentStep(validStep1 ? 1 : 0);

    // Default quote = Economic amount from planOptions
    const econ = planOptions.find(p => p.plan.toLowerCase() === 'economic');
    setQuoteAmount(econ ? econ.Amount : null);
    // payment window
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
  }, [formData, planOptions]);

  const getProgress = () => {
    if (currentStep === 0) return 0;
    if (currentStep === 1) return 50;
    if (currentStep === 2) return 75;
    return 100;
  };

  // // PDF download
  // const generateSimplePDF = (fd, plan, amount) => {
  //   const doc = new jsPDF();
  //   doc.setFontSize(16);
  //   doc.text("Travel Insurance Policy Details", 20, 20);
  //   doc.setFontSize(12);
  //   doc.text(`Policy Type: ${fd.policyType}`, 20, 40);
  //   doc.text(`# Travellers: ${fd.travelers.length}`, 20, 50);
  //   doc.text(`Destination: ${fd.destination}`, 20, 60);
  //   doc.text(`Departure: ${fd.departureDate}`, 20, 70);
  //   doc.text(`Arrival: ${fd.arrivalDate}`, 20, 80);
  //   doc.text(`Selected Plan: ${plan}`, 20, 90);
  //   doc.text(`Amount: Rs.${amount}`, 20, 100);
  //   doc.save("Travel_Insurance_Policy.pdf");
  // };
  const generatePolicyId = () => {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, ''); // 20250414
    const random = Math.random().toString(36).substring(2, 8).toUpperCase(); // e.g., ABC123
    return `TI-${date}-${random}`;
  };
  
  const handlePayment = async () => {
    const planRow = planOptions.find(p => p.plan === selectedPlan);
    // const planbeni = planOptions.find(p => p.benefits === selectedbenefits);
    const amount = planRow ? planRow.Amount : quoteAmount;
    const policyId=generatePolicyId();
  
    try {
      // Razorpay Options
      const options = {
        key: "rzp_test_1DP5mmOlF5G5ag",
        amount: amount * 100,
        currency: "INR",
        name: "Travel Insurance Payment",
        description: "Pay and complete your policy booking",
  
        handler: async function (response) {
          try {
            // 1️⃣ After Payment Success → Save Data to Backend
            const createRes = await axios.post(
              "http://localhost:3000/api/travel/create-policy",
              {
                policyType: formData.policyType,
                destination: formData.destination,
                departureDate: formData.departureDate,
                arrivalDate: formData.arrivalDate,
                selectedPlan: selectedPlan || 'Economic',
                quoteAmount: amount,
                primaryName: formData.primaryContact.name,
                primaryEmail: formData.primaryContact.email,
                primaryPhone: formData.primaryContact.phone,
                travelers: formData.travelers,
                selectedbenefits:selectedbenefits||'basic details',
                policyId:policyId
              },
              { withCredentials: true }
            );
  
            const newPolicyId = createRes.data.policyId;
            setPolicyId(newPolicyId);
  
            // 2️⃣ Only now → Generate and Download PDF
            generateSimplePDF(formData, selectedPlan || 'Economic', amount,selectedbenefits,policyId);
            
  
            alert("Payment successful and policy saved!");
            await fetchUserCart();
            console.log("travelers data",{travelers: formData.travelers})
            navigate('/')

          } catch (err) {
            console.error("Data Saving Error:", err.response?.data || err.message);
            alert("Payment succeeded, but saving policy failed.");
          }
        },
  
        prefill: {
          name: formData.primaryContact?.name || "Guest",
          email: formData.primaryContact?.email || "",
          contact: formData.primaryContact?.phone || "",
        },
  
        theme: {
          color: "#3399cc",
        },
      };
  
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error("Payment Setup Error:", error);
      alert("Something went wrong. Please try again.");
    }
  };
  
  const fetchUserCart = async () => {
    try {
      const cartRes = await axios.get('http://localhost:3000/travelcart', { withCredentials: true });
      // Assuming you store cart data in a state
      setCartData(cartRes.data);
    } catch (err) {
      console.error("Error fetching cart data:", err);
      alert("Error fetching cart data.");
    }
  };
  // Modal save
  const handleTravelerSave = ({ primaryContact, travelers }) => {
    setFormData(prev => ({
      ...prev,
      primaryContact,
      travelers
    }));
    setShowModal(false);
  };

  // dropdown lists
  const uniquePolicyTypes = [...new Set(travelData.map(i => i.policytype))];
  const uniqueDestinations = [...new Set(travelData.map(i => i.Destination))];
  // const uniqueBenifits = [...new Set(plansData.map(i => i.be))];
  // const filteredPlanOptions = planOptions.filter(
  //   (p) =>
  //     p.policyType === formData.policyType &&
  //     p.destination === formData.destination
  // );
  
  

  return (
    <>
      <Navbar bg="success" variant="success" expand="lg">
        <Container>
        <FaArrowLeft
            onClick={() => navigate(-1)}
            style={{ cursor: 'pointer', fontSize: '24px', marginBottom: '20px', color: '#333' }}
        />
          <Navbar.Brand>Travel Insurance</Navbar.Brand>
          <Navbar.Toggle/>
          <Navbar.Collapse className="ms-auto">
            <Nav><Nav.Link as={Link} to="/travel-cart">My Policies</Nav.Link></Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <Container className="my-4">
        <h4>Travel Quote</h4>
        <ProgressBar now={getProgress()} label={`${getProgress()}%`} className="mb-3"/>
        <div className="d-flex justify-content-between mb-4">
          <span className={currentStep>=0?'fw-bold text-primary':''}>Fill details</span>
          <span className={currentStep>=1?'fw-bold text-primary':''}>Get Quote</span>
          <span className={currentStep>=2?'fw-bold text-primary':''}>Select Plan</span>
          <span className={currentStep>=3?'fw-bold text-primary':''}>Make Payment</span>
        </div>
    <Button 
  variant="outline-primary" 
  onClick={() => setCurrentStep(currentStep - 1)} 
  className="mt-3"
  disabled={currentStep === 0} // Disable the button if already at the first step
>
  Back
</Button>
 {/* <FaArrowLeft
            onClick={() => setCurrentStep(currentStep - 1)}
            className='mt-3'
            style={{ cursor: 'pointer', fontSize: '24px', marginBottom: '20px', color: 'orange' }}
        /> */}
        {/* Fill Details */}
        {currentStep===0 && (
          <Form>
            <Row className="mb-3">
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Policy Type</Form.Label>
                  <Form.Select
                    name="policyType"
                    value={formData.policyType}
                    onChange={handleChange}
                  >
                    <option value="">Select</option>
                    {uniquePolicyTypes.map((t,i)=><option key={i}>{t}</option>)}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Who All?</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Click to Add Traveller"
                    readOnly
                    value={formData.travelers.length>0?`${formData.travelers.length} Traveller(s)`:""}
                    onClick={()=>setShowModal(true)}
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row className="mb-3">
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Which Destination?</Form.Label>
                  <Form.Select
                    name="destination"
                    value={formData.destination}
                    onChange={handleChange}
                  >
                    <option value="">Select Country</option>
                    {uniqueDestinations.map((d,i)=><option key={i}>{d}</option>)}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label>Departure Date</Form.Label>
                  <Form.Control
                    type="date"
                    name="departureDate"
                    value={formData.departureDate}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label>Arrival Date</Form.Label>
                  <Form.Control
                    type="date"
                    name="arrivalDate"
                    value={formData.arrivalDate}
                    onChange={handleChange}
                    disabled={formData.policyType==='Yearly'}
                  />
                </Form.Group>
              </Col>
            </Row>
          </Form>
        )}

        {/* Quote Summary */}
        {currentStep===1 && (
          <Card className="p-4">
            <h5>Quote Summary</h5>
            <p><strong>Policy Type:</strong> {formData.policyType}</p>
            {formData.travelers.length>0 && (
              <>
                <p><strong>Travellers:</strong></p>
                <ul>
                  {formData.travelers.map((t,i)=>
                    <li key={i}>{t.relation} - {t.name}, DOB: {t.dob}, Passport: {t.passport}</li>
                  )}
                </ul>
              </>
            )}
            <p><strong>Destination:</strong> {formData.destination}</p>
            <p><strong>Departure:</strong> {formData.departureDate}</p>
            <p><strong>Arrival:</strong> {formData.arrivalDate}</p>
            <p><strong>Estimated Quote (Economic):</strong> ₹{quoteAmount}</p>
            <Button className="mt-3" onClick={()=>setCurrentStep(2)}>
              Continue to Select Plan
            </Button>
          </Card>
        )}

        {/* Select Plan */}
        {currentStep===2 && (
          <div className="mt-4">
            <h5>Select Your Plan</h5>
            <div className="d-flex flex-row gap-3">
              {planOptions.map((p,idx) => (
                <Card
                  key={idx}
                  className={`select-plan-card px-4 py-3 d-flex flex-column justify-content-between align-items-center ${selectedPlan===p.plan?'border-primary border-3':''}`}
                  style={{ cursor:'pointer', borderRadius:'12px', transition:'0.3s'}}
                  onClick={()=>{setSelectedPlan(p.plan)
                    setSelectedbenefits(p.benefits)
                  }
                  }
                >

                  <div>
                    <h6>{p.plan}</h6>
                    <div className="text-muted">₹{p.Amount}</div>
                    <ul className="mt-2 text-start" >
                    {p.benefits.split(',').map((item, index) => (
                    <li key={index}>{item.trim()}</li>))}
                    </ul>
                  </div>
                  
                  {selectedPlan===p.plan && <span className="badge bg-success">Selected</span>}
                </Card>
              ))}
            </div>
            <div className="text-end mt-4">
              <Button
                variant="primary"
                disabled={!selectedPlan}
                onClick={()=>setCurrentStep(3)}
              >
                Continue to Payment
              </Button>
            </div>
          </div>
        )}

        {/* “Payment” = PDF + DB insert */}
        {currentStep===3 && selectedPlan && (
          <Card className="p-4">
            <h5>Make Payment</h5>
            <p><strong>Selected Plan:</strong> {selectedPlan}</p>
            <p><strong>Amount:</strong> ₹{planOptions.find(p=>p.plan===selectedPlan).Amount}</p>
            <Button variant="success" onClick={handlePayment}>Pay Now</Button>
          </Card>
        )}
      </Container>
      
      {/* Travelers Modal */}
      <TravelersModal
        show={showModal}
        handleClose={()=>setShowModal(false)}
        onSave={handleTravelerSave}
      />
    </>
  );
};

export default TravelInsurance;
