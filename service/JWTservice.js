const jwt = require("jsonwebtoken");
const encrypt = (key,value)=>{
    return jwt.sign({key:value},process.env.JWT_SECRET,{ expiresIn: "1d" })
}
const decrypt = (token)=>{
    try{
        
        return jwt.verify(token,process.env.JWT_SECRET);
    }
    catch(err){return false}
}
const decode = (token)=>{
    return jwt.verify(token,process.env.JWT_SECRET);
}
module.exports = {encrypt,decrypt};