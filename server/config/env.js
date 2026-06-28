const dotenv = require("dotenv");
dotenv.config();

module.exports = {
    PORT: process.env.PORT,
    MONGO_URI: process.env.MONGO_URI,
    RPC_HTTP: process.env.RPC_HTTP,
    RPC_WS: process.env.RPC_WS,
    FACTORY_ADDRESS: process.env.FACTORY_ADDRESS,
};

