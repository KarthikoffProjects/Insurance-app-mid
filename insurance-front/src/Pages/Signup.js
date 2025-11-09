import axios from 'axios';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import './Styles/Signup.css';

export default function Signup() {
  const [errors, setErrors] = useState({});
  const [data, setData] = useState({
    //Sending data to Table
    password: "",
    confirmPassword:"",
    Name: "",
    Age: 0,
    dob:""
  });
  const navigate=useNavigate();

  const handleBack = () => {
    navigate(-1); // This goes back to the previous page in the browser history
  };

  useEffect(() => {
    let newErrors = {};

    if (data.password.length > 0 && data.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }
  
    if (data.confirmPassword && data.password !== data.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
  
    setErrors(newErrors);
  }, [data.password, data.confirmPassword]);

  function x(evt) {
    setData({ ...data, [evt.target.name]: evt.target.value });
  }
  

  const handleSubmit = (e) => {
    e.preventDefault();
      axios
      .post('http://localhost:3000/loginusers', data)
      .then((res) => alert("Signup Successful,Now login with the Credentials!"))
      .then(navigate('/'))
      .catch((err) => console.log(err));
  };

  function calculateAge(dob) {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  }
  
  return (
    // <div id='SingupBody'>
    <div className="signup-container">
     <FaArrowLeft
       onClick={() => navigate(-1)}
        style={{ cursor: 'pointer', fontSize: '24px', marginBottom: '20px', color: '#333' }}
    />
      <h2>Create a New Account</h2>
      <form onSubmit={(e) => handleSubmit(e)} className="signup-form">
        <div className="form-group">
          <label htmlFor="Name">New User Name</label>
          <input
            type="text"
            id="Name"
            name="Name"
            value={data.Name}
            onChange={x}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            type="password"
            name="password"
            value={data.password}
            onChange={(e) => setData({ ...data, password: e.target.value })}
            required
          />
           {errors.password && <div style={{ color: 'red' }}>{errors.password}</div>}
        </div>

        <div className="form-group">
          <label htmlFor="Password">Confirm Password</label>
          <input
            type="password"
            id="Password"
            value={data.confirmPassword}
            onChange={(e) => setData({ ...data, confirmPassword: e.target.value })}
            required
          />
           {errors.confirmPassword && <div style={{ color: 'red' }}>{errors.confirmPassword}</div>}
        </div>

        <div className="form-group">
       <label htmlFor="dob">Date of Birth</label>
       <input
       type="date"
       name="dob"
       value={data.dob}
       onChange={(e) => {
      const dobValue = e.target.value;
      const calculatedAge = calculateAge(dobValue);
      setData({ ...data, dob: dobValue, Age: calculatedAge });
    }}
    required
  />
  </div>
  <div className="form-group">
          <label htmlFor="Age">Age</label>
          <input
            type="number"
            id="Age"
            name="Age"
            value={data.Age}
            required
            min="1"
            readOnly
          />
        </div>

      <button type="submit" className="submit-btn">Sign Up</button>
      </form>
    </div>
    // </div>
  );
}

