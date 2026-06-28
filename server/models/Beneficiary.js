const mongoose = require("mongoose");

const BeneficiarySchema = new mongoose.Schema(
    {
        beneficiary: { type: String, index: true },
        willAddress: { type: String, index: true },
    },
    { timestamps: true }
);

// prevent duplicates
BeneficiarySchema.index(
    { beneficiary: 1, willAddress: 1 },
    { unique: true }
);

module.exports = mongoose.model("Beneficiary", BeneficiarySchema);
