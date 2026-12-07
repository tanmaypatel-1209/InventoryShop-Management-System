const express = require("express");
const app = express.Router();
const JWTservice = require("../service/JWTservice");
const User = require("../model/User");
app.post("/",async (req,res)=>{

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
    res.cookie("email",JWTservice.encrypt("email",email),{httpOnly: true});
    res.cookie("role",JWTservice.encrypt("role",user.role),{httpOnly: true});
    return res.status(200).json({message: "Login successful", user: user});
})
module.exports = app;