const express = require('express');
const cors = require('cors');
const session = require('express-session');
const sql = require('mysql2');
const logger = require('./logger');
const app = express();


app.use(cors({
  origin: "http://localhost:3001",
  credentials: true
}));
app.use(express.json());
app.use(session({
  secret: 'your_secret_key',
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false, httpOnly: true }
}));

const connection = sql.createConnection({
  host: "localhost",
  user: "root",
  password: "password",
  database: "insur"
});
connection.connect((err) => {
  if (err) {
    logger.connectionlogger.error("MySQL connection error", err);
  } else {
    logger.connectionlogger.info("Connected to MySQL");
  }
});
const authRoutes = require('../routes/authRoutes')(connection);
const travelRoutes = require('../routes/travelRoutes')(connection);
const motorRoutes = require('../routes/motorRoutes')(connection);
const lifeRoutes = require('../routes/lifeRoutes')(connection);
// Mount route files
app.use('/', authRoutes);
app.use('/',travelRoutes);
app.use('/', lifeRoutes);
app.use('/', motorRoutes);

app.listen(3000, () => {
  logger.connectionlogger.info("🚀 Server is running on http://localhost:3000");
});
