const mongo = require('mongoose');
const userSchema  = new mongo.Schema({
    name:{
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        default: {
            enum: ['cashier', 'owner']
        }
    },
    mobileNo: {
        type: String,
        required: true
    },
    Joindate:{
        type: Date,
        default: Date.now
    }
})
module.exports = mongo.model("User", userSchema)
