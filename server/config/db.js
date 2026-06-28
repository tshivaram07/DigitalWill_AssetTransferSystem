const mongoose = require("mongoose");
const ENV = require("./env");

async function connectDB() {
    try {
        await mongoose.connect(ENV.MONGO_URI);
        console.log("MongoDB connected");
    } catch (err) {
        console.error("MongoDB error:", err);
        process.exit(1);
    }
}

module.exports = connectDB;
