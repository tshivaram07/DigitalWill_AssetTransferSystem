const express = require("express");
const router = express.Router();

const Will = require("../models/Will");
const Beneficiary = require("../models/Beneficiary");

// 1️⃣ Get all wills claimable by beneficiary
router.get("/claims/:beneficiary", async (req, res) => {
    try {
        const beneficiary = req.params.beneficiary.toLowerCase();

        const records = await Beneficiary.find({ beneficiary });

        const wills = records.map(r => r.willAddress);

        res.json({
            beneficiary,
            wills,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
});

// 2️⃣ Get will details
router.get("/will/:address", async (req, res) => {
    try {
        const address = req.params.address.toLowerCase();

        const will = await Will.findOne({ willAddress: address });

        if (!will) {
            return res.status(404).json({ error: "Will not found" });
        }

        res.json(will);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
});

module.exports = router;
