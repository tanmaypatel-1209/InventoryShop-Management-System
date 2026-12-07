const mongoose = require('mongoose');
const DB = async ()=>{
    await mongoose.connect(process.env.MONGO_URI);
}
module.exports = DB;