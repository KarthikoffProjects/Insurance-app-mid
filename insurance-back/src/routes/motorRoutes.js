const express=require('express');
const router=express.Router();
const logger=require('../controllers/logger');
module.exports=(connection)=>{
router.get('/MotorInsurance', (req, res) => {
    const sql = "SELECT * FROM MotorInsurance";
    connection.query(sql, (err, data) => {
      if (err) return res.status(500).json(err);
      return res.json(data);
    });
  });
  //fetching of plans
  router.get('/MotorPlans',(req,res)=>{
    if (!req.session.user || !req.session.user.Name) {
      return res.status(401).json({ message: "Unauthorized. Please login." });
    }
    const sql="SELECT * FROM MotorPlans";
    connection.query(sql,(err,data)=>{
      if(err) return res.status(500).json(err);
      return res.json(data)
    });
  });
  //policy creator and insert
  router.post('/MotorPolicy', (req, res) => {
    const {
      ownername,  // <- correct from frontend
      email,
      phone,
      dob,
      vehicle_number,
      brand,
      model,
      fuel_type,
      registration_date,
      plan_selected,
      amount,
      benefits,
      policyId
    } = req.body;
  const username=req.session?.user?.Name;
  logger.connectionlogger.info("user",username);
    const sql = `
      INSERT INTO MotorPolicy 
      (owner_name, email, phone, dob, vehicle_number, brand, model, fuel_type, registration_date, plan_selected, amount, benefits,policyid,username)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,?,?)
    `;
  
    connection.query(sql, [
      ownername, // use here
      email,
      phone,
      dob,
      vehicle_number,
      brand,
      model,
      fuel_type,
      registration_date,
      plan_selected,
      amount,
      benefits,
      policyId,
      username
    ], (err, result) => {
      if (err) {
        logger.connectionlogger.error("Error inserting motor policy:", err);
        res.status(500).send("Failed to create motor policy.");
      } else {
        res.status(200).send("Motor policy created successfully!");
      }
    });
  });
//cart api
router.get('/motorcart',(req,res)=>{
   if (!req.session.user || !req.session.user.Name) {
        return res.status(401).json({ message: "Unauthorized. Please login." });
      }
    
      const username = req.session.user.Name;
      logger.connectionlogger.info("username1",username);
    
      const sql = "SELECT * FROM MotorPolicy WHERE username = ?";
      connection.query(sql, [username], (err, results) => {
        if (err) {
          logger.connectionlogger.error("Database Error:", err);
          return res.status(500).json({ error: "Failed to fetch policies" });
        }
        logger.connectionlogger.info("cartdata",results);
        res.json(results);
      });
})
  
  return router;
}