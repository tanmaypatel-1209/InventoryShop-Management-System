const mongo = require('mongoose');
const productSchema  = new mongo.Schema({
    product_id:{
        type: Number,
        required: true
    },
    name:{
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    quantity: {
        type: Number,
        required: true
    },
    category: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    imageUrl: {
        type: String,
        required: true
    }
})
module.exports = mongo.model("Product", productSchema)