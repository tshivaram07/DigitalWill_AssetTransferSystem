const { ethers } = require("ethers");

const factory = require("./factory"); // HTTP provider (queryFilter)
const getDigitalWillContract = require("./DigitalWill"); // HTTP provider
const getWsProvider = require("../config/wsProvider"); // WS provider (lazy)

const Will = require("../models/Will");
const Beneficiary = require("../models/Beneficiary");
const IndexerState = require("../models/IndexerState");
const provider = require("../config/provider"); // HTTP provider

const STATE_KEY = "FACTORY_LAST_BLOCK";
const BLOCK_CHUNK = 10;

// prevent duplicate WS listeners
const attachedWills = new Set();

/* ===================== STATE HELPERS ===================== */

async function getLastProcessedBlock() {
    const state = await IndexerState.findOne({ key: STATE_KEY });
    return state ? state.value : null;
}

async function setLastProcessedBlock(block) {
    await IndexerState.updateOne(
        { key: STATE_KEY },
        { value: block },
        { upsert: true }
    );
}

/* ===================== WS LISTENERS ===================== */

function attachDigitalWillListener(willAddress) {
    if (attachedWills.has(willAddress)) return;
    attachedWills.add(willAddress);

    const wsProvider = getWsProvider(); // ✅ MUST call

    const willContract = new ethers.Contract(
        willAddress,
        require("../contracts/DigitalWill.json"),
        wsProvider
    );

    willContract.on("WillScheduledIndexed", async (willAddr, beneficiaries) => {
        try {
            console.log("📌 Live WillScheduledIndexed:", willAddr);

            for (const b of beneficiaries) {
                await Beneficiary.updateOne(
                    {
                        beneficiary: b.toLowerCase(),
                        willAddress: willAddr.toLowerCase(),
                    },
                    {
                        beneficiary: b.toLowerCase(),
                        willAddress: willAddr.toLowerCase(),
                    },
                    { upsert: true }
                );
            }
        } catch (err) {
            console.error("WillScheduledIndexed listener error:", err);
        }
    });
}

function attachFactoryListener() {
    const wsProvider = getWsProvider(); // ✅ WS provider ONLY

    const factoryWS = new ethers.Contract(
        process.env.FACTORY_ADDRESS,
        require("../contracts/Factory.json"),
        wsProvider
    );

    factoryWS.on("WillCreated", async (owner, willAddress, event) => {
        try {
            console.log("🔥 Live WillCreated:", willAddress);

            await Will.updateOne(
                { willAddress: willAddress.toLowerCase() },
                {
                    owner: owner.toLowerCase(),
                    willAddress: willAddress.toLowerCase(),
                    createdBlock: event.blockNumber,
                },
                { upsert: true }
            );

            // immediately listen to the new will
            attachDigitalWillListener(willAddress.toLowerCase());
        } catch (err) {
            console.error("WillCreated listener error:", err);
        }
    });
}

/* ===================== MAIN INDEXER ===================== */

async function indexEvents() {
    console.log("Indexer started");

    const latestBlock = await provider.getBlockNumber();
    let fromBlock = await getLastProcessedBlock();

    if (!fromBlock) {
        fromBlock = latestBlock - 500;
    }

    /* ---------- FACTORY BACKFILL ---------- */
    for (let start = fromBlock; start <= latestBlock; start += BLOCK_CHUNK) {
        const end = Math.min(start + BLOCK_CHUNK - 1, latestBlock);

        const createdEvents = await factory.queryFilter(
            factory.filters.WillCreated(),
            start,
            end
        );

        for (const e of createdEvents) {
            await Will.updateOne(
                { willAddress: e.args.willAddress.toLowerCase() },
                {
                    owner: e.args.owner.toLowerCase(),
                    willAddress: e.args.willAddress.toLowerCase(),
                    createdBlock: e.blockNumber,
                },
                { upsert: true }
            );
        }
    }

    /* ---------- WILL BACKFILL ---------- */
    const wills = await Will.find();

    for (const w of wills) {
        const willContract = getDigitalWillContract(w.willAddress);

        for (let start = fromBlock; start <= latestBlock; start += BLOCK_CHUNK) {
            const end = Math.min(start + BLOCK_CHUNK - 1, latestBlock);

            const scheduledEvents = await willContract.queryFilter(
                willContract.filters.WillScheduledIndexed(),
                start,
                end
            );

            for (const e of scheduledEvents) {
                for (const b of e.args.beneficiaries) {
                    await Beneficiary.updateOne(
                        {
                            beneficiary: b.toLowerCase(),
                            willAddress: w.willAddress,
                        },
                        {
                            beneficiary: b.toLowerCase(),
                            willAddress: w.willAddress,
                        },
                        { upsert: true }
                    );
                }
            }
        }
    }

    await setLastProcessedBlock(latestBlock);

    /* ---------- REAL-TIME ---------- */
    for (const w of wills) {
        attachDigitalWillListener(w.willAddress);
    }

    attachFactoryListener();

    console.log("🚀 Real-time listeners attached");
}

module.exports = indexEvents;
