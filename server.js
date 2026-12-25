require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const userRoutes = require("./routes/userRoutes");


const {connectRedis} = require("./config/redis");
const app = express();

app.use(cors());
app.use(express.json());

async function startServer() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB Connected");

        await connectRedis();

        app.listen(process.env.PORT || 5000, () => {
            console.log("Server running on port 5000");
        });

    } catch (error) {
        console.log("Server Error:", error);
        process.exit(1);
    }
}

app.use("/users", userRoutes);
startServer();