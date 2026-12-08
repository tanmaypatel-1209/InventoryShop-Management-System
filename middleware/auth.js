const express = require("express");
const app = express.Router();
const JWTservice = require("../service/JWTservice");
app.use((req,res,next)=>{
    const email = req.cookies.email;
    const role = req.cookies.role;
    if(!JWTservice.decrypt(email) || !JWTservice.decrypt(role)){
        return res.json({
            success:false,
            reason:"Unauthenticated"
        })
    }
    next();
})
module.exports = app;