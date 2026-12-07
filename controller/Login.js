const express = require("express");
const app = express.Router();
app.post("/",async (req,res)=>{

    const email = req.body.email;
    const password = req.body.password;
    if(!email || !password){
        return res.status(400).json({message: "Please fill all the fields"});
    }
    const User = require("../model/User");
    const user = await User.findOne({email: email});
    if(!user){
        return res.status(400).json({message: "User not found"});
    }
    if(user.password !== password){
        return res.status(400).json({message: "Invalid password"});
    }
    return res.status(200).json({message: "Login successful", user: user});
})
module.exports = app;