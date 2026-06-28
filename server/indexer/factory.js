const { ethers } = require("ethers");
const provider = require("../config/provider");

const factoryAbi = require("../contracts/Factory.json");
const FACTORY_ADDRESS = process.env.FACTORY_ADDRESS;

module.exports = new ethers.Contract(
    FACTORY_ADDRESS,
    factoryAbi,
    provider
);
