const express = require('express');
const router = express.Router();
const logger = require('../controllers/logger');

module.exports = (connection) => {
// For plan-data based on pt and des
router.post('/travelrefer-plan', (req, res) => {
    logger.connectionlogger.info("session",(req.session.user))
    if (!req.session.user) {
      logger.connectionlogger.error('Unauthorized access - no session');
      return res.status(401).json({ error: "Unauthorized - Please log in" });
    }
    const { policytype, Destination } = req.body;
    logger.connectionlogger.info("details",req.body.policytype,req.body.Destination);
  
    const query = `
      SELECT plan, Amount,benefits FROM travelrefer 
      WHERE policytype = ? AND Destination = ?
    `;
  
    connection.query(query, [policytype, Destination], (err, results) => {
      if (err) {
        logger.connectionlogger.error('Database error:', err);
        return res.status(500).json({ error: 'DB error' });
      }
      logger.connectionlogger.info("result",results);
      res.json(results);
     
    });
  });
//   General data for dropdowns
  router.get('/travelrefer', (req, res) => {
    if (!req.session.user) {
      return res.status(401).json({ error: "Unauthorized - Please log in" });
    }
  
    const sql = "SELECT * FROM travelrefer";
    connection.query(sql, (err, results) => {
      if (err) {
        logger.connectionlogger.error("Error fetching Travelrefer data", err);
        return res.status(500).json({ error: "Database error" });
      }
      return res.json(results);
    });
    
  });
//   insertion api for policy-creation
  router.post('/api/travel/create-policy', (req, res) => {
  
    const {
      policyType,
      destination,
      departureDate,
      arrivalDate,
      selectedPlan,
      quoteAmount,
      primaryName,
      primaryEmail,
      primaryPhone,
      travelers,
      selectedbenefits,
      policyId
    } = req.body;
  
    const username = req.session?.user?.Name;
    logger.connectionlogger.info("username",username)
    const insertQuery = `
      INSERT INTO travel_policies 
      (policyType, destination, departureDate, arrivalDate, selectedPlan, quoteAmount, primaryName, email,phone, travelers_json,username,benefits,policyId)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?,?,?,?)
    `;
  
    const values = [
      policyType,
      destination,
      departureDate,
      arrivalDate,
      selectedPlan,
      quoteAmount,
      primaryName,
      primaryEmail,
      primaryPhone,
      JSON.stringify(travelers),
      username,
      selectedbenefits || '',
      policyId
    ];
  
    connection.query(insertQuery, values, (err, result) => {
      if (err) {
        logger.connectionlogger.error("Error inserting travel policy", err);
        return res.status(500).json({ error: "Database insert error", details: err.message });
      }
      return res.status(200).json({ message: "Travel policy inserted", policyId: result.insertId });
    });
  });
//   For cart-details
  router.get("/travelcart", (req, res) => {
    if (!req.session.user || !req.session.user.Name) {
      return res.status(401).json({ message: "Unauthorized. Please login." });
    }
  
    const username = req.session.user.Name;
    logger.connectionlogger.info("username1",username);
  
    const sql = "SELECT * FROM travel_policies WHERE username = ?";
    connection.query(sql, [username], (err, results) => {
      if (err) {
        logger.connectionlogger.error("Database Error:", err);
        return res.status(500).json({ error: "Failed to fetch policies" });
      }
      logger.connectionlogger.info("cartdata",results);
      res.json(results);
    });
  });
  return router;
}