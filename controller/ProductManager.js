const express = require("express");
const app = express.Router();
const Product = require("../model/Product");
app.post("/add", async (req, res) => {
    try {
        const P = new Product({
            product_id: req.body.product_id,
            name: req.body.name,
            price: req.body.price,
            quantity: req.body.quantity,
            category: req.body.category,
            description: req.body.description,
            imageUrl: req.body.imageUrl
        })
        await P.save();
        res.json({
            success: true,
            reason: "Added"
        })
    }
    catch (err) {
        return res.status(201).json({
            success: false,
            reason: "your DATA is not valid"
        })
    }

})
app.get("/delete/:id", async (req, res) => {
    try {
        const P = await Product.deleteOne({ product_id: req.params.id });
        if (!P || P.deletedCount === 0) {
            return res.status(404).json({
                success: false,
                reason: "Product not found"
            })
        }
        res.json({
            success: true,
            reason: "Deleted"
        })
    }
    catch (err) {
        return res.status(201).json({
            success: false,
            reason: "your DATA is not valid"
        })
    }

})
app.post("/update/:id", async (req, res) => {
    try {
        const P = await Product.findOne({ product_id: req.params.id });
        if (P == null) {
            return res.status(404).json({
                success: false,
                reason: "Product not found"
            })
        }
        P.name = req.body.name;
        P.price = req.body.price;
        P.quantity = req.body.quantity;
        P.category = req.body.category;
        P.description = req.body.description;
        P.imageUrl = req.body.imageUrl;
        await P.save();
        res.json({
            success: true,
            reason: "Updated"
        })
    }
    catch (err) {
        return res.status(201).json({
            success: false,
            reason: "your DATA is not valid"
        })
    }

})
app.get("/filter", async (req, res) => {
    try {
        const { product_id, name, minPrice, maxPrice, minQuantity, maxQuantity, category } = req.query;
        let filter = {};
        if (product_id) {
            filter.product_id = Number(product_id);
        }
        if (name) {
            filter.name = {
                $regex: name,
                $options: "i"
            };
        }
        if (category) {
            filter.category = {
                $regex: category,
                $options: "i"
            };
        }
        if (minPrice || maxPrice) {
            filter.price = {};
            if (minPrice) {
                filter.price.$gte = Number(minPrice);
            }
            if (maxPrice) {
                filter.price.$lte = Number(maxPrice);
            }
        }
        if (minQuantity || maxQuantity) {
            filter.quantity = {};
            if (minQuantity) {
                filter.quantity.$gte = Number(minQuantity);
            }
            if (maxQuantity) {
                filter.quantity.$lte = Number(maxQuantity);
            }
        }
        const products = await Product.find(filter);
        if (products.length > 0) {
            res.json({
                success: true,
                count: products.length,
                products
            });
        } else {
            res.json({
                success: true,
                count: products.length,
                products,
                reason: "No Item found...!"
            });
        }
    } catch (err) {
        res.status(500).json({
            success: false,
            reason: "Server Error"
        });
    }
})
app.get("/display",async(req,res)=>{
    try{
        const limit=3;
        const page=Math.max(1,Number(req.query.page)||1);
        const products=await Product.find().sort({product_id:1}).skip((page-1)*limit).limit(limit);
        const totalProducts=await Product.countDocuments();
        res.json({
            success:true,
            count:products.length,
            totalProducts,
            hasMore:products.length<totalProducts,
            products
        });
    }
    catch(err){
        res.status(500).json({
            success:false,
            reason: "Server Error"
        });
    }
})
module.exports = app;