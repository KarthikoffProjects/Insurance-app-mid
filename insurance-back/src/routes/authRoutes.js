const express = require('express');
const router = express.Router();
const logger = require('../controllers/logger');

module.exports = (connection) => {
  router.post('/login', (req, res) => {
    const { Name, password } = req.body;
    const sql = "SELECT * FROM loginusers WHERE Name = ? AND Password = ?";
    
    connection.query(sql, [Name, password], (err, results) => {
      if (err) {
        logger.connectionlogger.error("Login error", err);
        return res.status(500).json({ error: "Internal Server Error" });
      }
      if (results.length > 0) {
        req.session.user = { Name: results[0].Name };
        return res.json({ message: "Login successful", user: req.session.user });
      } else {
        return res.status(401).json({ error: "Invalid credentials" });
      }
    });
  });

  router.post('/logout', (req, res) => {
    req.session.destroy(err => {
      if (err) return res.status(500).json({ error: "Logout failed" });
      res.clearCookie('connect.sid');
      res.status(200).send('Logged out successfully');
    });
  });

  router.get('/session', (req, res) => {
    if (req.session.user) return res.json({ loggedIn: true, user: req.session.user });
    return res.json({ loggedIn: false });
  });

  router.post('/loginusers', (req, res) => {
    const sql = "INSERT INTO loginusers (Name, Password, Age) VALUES (?, ?, ?)";
    const values = [req.body.Name, req.body.password, req.body.Age];

    connection.query(sql, values, (err, data) => {
      if (err) {
        logger.connectionlogger.error("Insert error", err);
        return res.status(500).json(err);
      }
      return res.json({ message: "Insert successful", inserted: data });
    });
  });

  return router;
};
