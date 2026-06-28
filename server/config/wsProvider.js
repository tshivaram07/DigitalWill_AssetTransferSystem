const { ethers } = require("ethers");
const ENV = require("./env");

let wsProvider;

function getWsProvider() {
    if (!ENV.RPC_WS) {
        throw new Error("RPC_WS not set in .env");
    }

    if (!wsProvider) {
        wsProvider = new ethers.WebSocketProvider(ENV.RPC_WS);
        console.log("🟢 WebSocketProvider initialized");
    }

    return wsProvider;
}

module.exports = getWsProvider;
