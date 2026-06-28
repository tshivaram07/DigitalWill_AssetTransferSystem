const mongoose = require("mongoose");

const IndexerStateSchema = new mongoose.Schema({
    key: { type: String, unique: true },
    value: Number,
});

module.exports = mongoose.model("IndexerState", IndexerStateSchema);
