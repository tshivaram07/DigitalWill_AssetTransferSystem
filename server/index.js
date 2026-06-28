const express = require("express");
const cors = require("cors");
const ENV = require("./config/env");
const connectDB = require("./config/db");
require("./config/provider");
const apiRoutes = require("./api/routes");
const indexEvents = require("./indexer/eventListener");



const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Digital Will Backend Running");
});
app.use("/api", apiRoutes);


async function start() {
    await connectDB();

    // 👇 start indexer AFTER db + provider
    await indexEvents();

    app.listen(ENV.PORT, () => {
        console.log(`Server running on port ${ENV.PORT}`);
    });
}

start();
