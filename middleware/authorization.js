const express = require("express");
const app = express.Router();
const JWTservice = require("../service/JWTservice");
const C = "cashier"
const O = "owner"
function hasRole(url,role){
    if(url.startsWith("/cashier")){
        return role==O;
    }else if(url.startsWith("/product")){
        return role==O;
    }
    return false;

}
app.use((req,res,next)=>{
    const role = JWTservice.decrypt(req.cookies.role).key;
    if(hasRole(req.url,role)){
        return next();
    }
    return res.json({
        success:false,
        reason:"Unauthorized"
    })
    
})
module.exports = app;