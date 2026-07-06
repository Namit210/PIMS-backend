const express = require('express');
const app = express();
const port = 3000;
const connectDB = require('./config/db');
require('dotenv').config();

connectDB();

app.use(express.json());

app.get('/',(req,res)=>{
    res.send('Server is running !');
})

app.listen(port,()=>{
    console.log("Server is running on port ",port);
    
})