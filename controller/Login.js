const express = require("express");
const app = express.Router();
const JWTservice = require("../service/JWTservice");
const User = require("../model/User");
app.post("/",async (req,res)=>{

    if(req.cookies.role && req.cookies.email && JWTservice.decrypt(req.cookies.email) && JWTservice.decrypt(req.cookies.role)){
        return res.status(200).json({message: "Login successful"});
    }
    const email = req.body.email;
    const password = req.body.password;
    if(!email || !password){
        return res.status(400).json({message: "Please fill all the fields"});
    }
    const user = await User.findOne({email: email});
    if(!user){
        return res.status(400).json({message: "User not found"});
    }
    if(user.password !== password){
        return res.status(400).json({message: "Invalid password"});
    }
    res.cookie("email",await JWTservice.encrypt("email",email),{
        maxAge: 1000 * 60 * 60 * 24 * 7,
        httpOnly: true
    
    });
    res.cookie("role",await JWTservice.encrypt("role",user.role),{
        maxAge: 1000 * 60 * 60 * 24 * 7,
        httpOnly: true
    });
    return res.status(200).json({message: "Login successful"});
})
module.exports = app;