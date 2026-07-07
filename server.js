const express = require('express');
const cors = require('cors');
const app = express();
const port = 3000;
const connectDB = require('./config/db');
require('dotenv').config();

const userRoutes = require('./controllers/UserController');
const paymentRoutes = require('./controllers/PaymentController');

// Connect to MongoDB
connectDB();

// Middlewares
app.use(cors());
app.use(express.json());

// Base Route
app.get('/', (req, res) => {
    res.send('Server is running !');
});

// Mount Routes
app.use('/users', userRoutes);
app.use('/payments', paymentRoutes);

app.listen(port, () => {
    console.log("Server is running on port ", port);
});