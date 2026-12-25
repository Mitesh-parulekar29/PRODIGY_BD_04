const express = require("express");
const router = express.Router();

const User = require("../models/Users");
const {redisClient} = require("../config/redis")


router.get("/",async(req,res)=>
{
    try
    {
        const cachedUsers = await redisClient.get("users");

        if(cachedUsers)
        {
            console.log("Cache HIT..!!");

            return res.json({
                source : "Redis",
                users:JSON.parse(cachedUsers)
            });
        }

        console.log("Cache MISS..!");

        const users = await User.find().select("-password");

        await redisClient.setEx(
            "users",
            60,
            JSON.stringify(users)
        );

        res.json(
            {
                source : "MONGODB",
                users
            }
        );

        
    } catch(error)
    {
        res.status(500).json(
            {
                message : error.message
            }
        );
    }
});


router.post("/",async(req,res)=>
{
    try{
        const user = await User.create(req.body);
        await redisClient.del("users");

        res.status(201).json({
            message : "User created sucessfully..!!!",
            user
        });
    }catch(error)
    {
        res.status(500).json({ message : error.message});
    }
});

router.put("/:id", async(req,res)=>
{
    try{
        const user = await User.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new : true, runvalidators : true}
        );

        if(!user)
        {
            return res.status(404).json({
                message : "User not found..!!"
            });
        }

        await redisClient.del("users");

        res.json({
            message : "User Updated Sucessfully..!!",
            user
        });
    }catch(error)
    {
        res.status(500).json({
            message : error.message
        });
    }
});


router.delete("/:id",async(req,res)=>
{
    try
    {
        const user = await User.findByIdAndDelete(req.params.id);

        if(!user)
        {
            return res.status(404).json({ message : "User not found..!!"});
        }

        await redisClient.del("users");
        res.json({
            message : "User deleted sucessfully..!!"
        })

    } catch(error)
    {   
        res.status(500).json(
            {
                message : error.message
            }
        );
    }
})

module.exports = router;