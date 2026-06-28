const { ethers } = require("ethers");
const provider = require("../config/provider");

const digitalWillAbi = require("../contracts/DigitalWill.json");

function getDigitalWillContract(address) {
    return new ethers.Contract(address, digitalWillAbi, provider);
}

module.exports = getDigitalWillContract;
