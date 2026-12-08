const express = require("express");
const app = express.Router();
const JWTservice = require("../service/JWTservice");
const User = require("../model/User");
app.post("/add",async(req,res)=>{
    try{const U = new User({
        name:req.body.name,
        email:req.body.email,
        password:req.body.password,
        role:req.body.role,
        mobileNo:req.body.mobileNo,
        Joindate:req.body.Joindate
    })
    await U.save();
    }
    catch(err){
        return res.status(201).json({
            success:false,
            reason:"your DATA is not valid"
        })
    }

})
module.exports=app;