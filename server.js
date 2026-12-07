const express = require('express');
const dotenv = require('dotenv').config();
const cors = require('cors');
const DB = require('./Config/DBconnection');
const app = express();
app.use(cors());
app.use(express.json());
// app.use("/",(req,res)=>{
//     res.json({
//         hey: "hey"
//     })
// })
app.use("/Login",require("./controller/Login"));
DB().then(()=>{
    app.listen(5000,()=>{
    console.log(`http://localhost:${process.env.PORT}`);
    })
})
