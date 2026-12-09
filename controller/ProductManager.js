const express = require("express");
const app = express.Router();
const Product = require("../model/Product");
app.post("/add",async(req,res)=>{
    try{const P = new Product({
        product_id:req.body.product_id,
        name:req.body.name,
        price:req.body.price,
        quantity:req.body.quantity,
        category:req.body.category,
        description:req.body.description,
        imageUrl:req.body.imageUrl
    })
    await P.save();
    res.json({
        success:true,
        reason:"Added"
    })
    }
    catch(err){
        return res.status(201).json({
            success:false,
            reason:"your DATA is not valid"
        })
    }

})
app.get("/delete/:id",async(req,res)=>{
    try{
        const P = await Product.deleteOne({product_id:req.params.id});
        if(!P || P.deletedCount === 0){
            return res.status(404).json({
                success:false,
                reason:"Product not found"
            })
        }
        res.json({
            success:true,
            reason:"Deleted"
        })
    }
    catch(err){
        return res.status(201).json({
            success:false,
            reason:"your DATA is not valid"
        })
    }

})
app.post("/update/:id",async(req,res)=>{
    try{
        const P = await Product.findOne({product_id:req.params.id});
        if(P==null){
            return res.status(404).json({
                success:false,
                reason:"Product not found"
            })
        }
        P.name=req.body.name;
        P.price=req.body.price;
        P.quantity=req.body.quantity;
        P.category=req.body.category;
        P.description=req.body.description;
        P.imageUrl=req.body.imageUrl;
        await P.save();
        res.json({
            success:true,
            reason:"Updated"
        })
    }
    catch(err){
        return res.status(201).json({
            success:false,
            reason:"your DATA is not valid"
        })
    }

})
module.exports=app;