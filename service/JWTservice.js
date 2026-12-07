const jwt = require("jsonwebtoken");
const encrypt = (key,value)=>{
    return jwt.sign({key:value},process.env.JWT_SECRET,{ expiresIn: "1d" })
}
const decrypt = (token)=>{
    try{
        jwt.verify(token,process.env.JWT_SECRET)
        return true
    }
    catch(err){return false}
}
module.exports = {encrypt,decrypt};