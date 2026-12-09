const express = require('express');
const dotenv = require('dotenv').config();
const cors = require('cors');
const DB = require('./Config/DBconnection');
const app = express();
const cookieParser = require('cookie-parser');

app.use(cookieParser());
app.use(cors({
  origin: "http://localhost:3000",
  credentials: true
}));
app.use(express.json());
// app.use("/",(req,res)=>{
//     res.json({
//         hey: "hey"
//     })
// })
app.use("/Login",require("./controller/Login"));
app.use(require("./middleware/auth"));
app.use(require("./middleware/authorization"));
app.use("/cashier",require("./controller/CashierManager"));
app.use("/product",require("./controller/ProductManager"));
DB().then(()=>{
    app.listen(5000,()=>{
    console.log(`http://localhost:${process.env.PORT}`);
    })
})
