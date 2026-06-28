const { ethers } = require("ethers");
const ENV = require("./env");

if (!ENV.RPC_HTTP) {
    throw new Error("RPC_HTTP missing in .env");
}

const provider = new ethers.JsonRpcProvider(ENV.RPC_HTTP);

provider.getBlockNumber()
    .then(b => console.log("Connected to chain. Block:", b))
    .catch(console.error);

module.exports = provider;
