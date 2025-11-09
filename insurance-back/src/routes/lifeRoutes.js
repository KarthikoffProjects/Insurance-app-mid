const express=require('express');
const router=express.Router();
const logger=require('../controllers/logger');
module.exports=(connection)=>{
    router.get('/LifeInsurance', (req, res) => {
        const sql = "SELECT * FROM Lifeinsurance";
        connection.query(sql, (err, data) => {
          if (err) return res.status(500).json(err);
          return res.json(data);
        });
      });
    return router;
}