const mongoose = require("mongoose");

const WillSchema = new mongoose.Schema(
    {
        owner: { type: String, index: true },
        willAddress: { type: String, unique: true, index: true },
        createdBlock: Number,
    },
    { timestamps: true }
);

module.exports = mongoose.model("Will", WillSchema);
