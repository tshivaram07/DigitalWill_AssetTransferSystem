import React, { useEffect, useState } from "react";
import { ethers } from "ethers";
import { getProvider } from "../utils/ethereum";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../config/contractConfig";

const RECENT_BLOCKS = 5000;

const History = ({ userAddress, limit = 5 }) => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userAddress) return;

    const loadHistory = async () => {
      try {
        setLoading(true);

        const provider = getProvider();
        const iface = new ethers.Interface(CONTRACT_ABI);

        const currentBlock = await provider.getBlockNumber();
        const fromBlock = Math.max(currentBlock - RECENT_BLOCKS, 0);

        /* -------- EVENT TOPICS -------- */

const ownerActivityTopic = 
  iface.getEvent("OwnerActivity").topicHash;

const scheduledTopic = 
  iface.getEvent("TransferScheduled").topicHash;

const claimedTopic = 
  iface.getEvent("TransferClaimed").topicHash;
        /* -------- FETCH LOGS -------- */

        const logs = await provider.getLogs({
          address: CONTRACT_ADDRESS,
          fromBlock,
          toBlock: "latest",
          topics: [[ownerActivityTopic, scheduledTopic, claimedTopic]],
        });

        let all = [];

        for (const log of logs) {
          const parsed = iface.parseLog(log);

          if (
            parsed.name === "OwnerActivity" &&
            parsed.args.owner.toLowerCase() === userAddress.toLowerCase()
          ) {
            all.push({
              type: "HEARTBEAT",
              block: log.blockNumber,
              tx: log.transactionHash,
            });
          }

          if (
            parsed.name === "TransferScheduled" &&
            parsed.args.sender.toLowerCase() === userAddress.toLowerCase()
          ) {
            all.push({
              type: "SCHEDULED",
              recipient: parsed.args.recipient,
              amount: ethers.formatEther(parsed.args.amount),
              delay: parsed.args.delayMinutes.toString(),
              block: log.blockNumber,
              tx: log.transactionHash,
            });
          }

          if (
            parsed.name === "TransferClaimed" &&
            parsed.args.recipient.toLowerCase() === userAddress.toLowerCase()
          ) {
            all.push({
              type: "CLAIMED",
              amount: ethers.formatEther(parsed.args.amount),
              block: log.blockNumber,
              tx: log.transactionHash,
            });
          }
        }

        /* -------- SORT + LIMIT -------- */

        all.sort((a, b) => b.block - a.block);
        const sliced = all.slice(0, limit);

        /* -------- ADD TIMESTAMPS -------- */

        const withTime = await Promise.all(
          sliced.map(async (e) => {
            const block = await provider.getBlock(e.block);
            return { ...e, time: block.timestamp };
          })
        );

        setEvents(withTime);
      } catch (err) {
        console.error("History error:", err);
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, [userAddress, limit]);

  if (loading) return <p>Loading activity…</p>;
  if (events.length === 0) return <p>No recent activity</p>;

  return (
    <div>
      <h3>Recent Activity</h3>

      {events.map((e, i) => (
        <div key={i} style={{ marginBottom: "12px" }}>
          <strong>{e.type}</strong>

          {e.amount && <span> · {e.amount} ETH</span>}

          {e.recipient && (
            <div style={{ fontSize: "12px", opacity: 0.7 }}>
              To: {e.recipient.slice(0, 6)}…{e.recipient.slice(-4)}
            </div>
          )}

          {e.delay && (
            <div style={{ fontSize: "12px", opacity: 0.7 }}>
              Delay: {e.delay} minutes
            </div>
          )}

          <div style={{ fontSize: "12px", opacity: 0.6 }}>
            {new Date(e.time * 1000).toLocaleString()}
          </div>

          <a
            href={`https://etherscan.io/tx/${e.tx}`}
            target="_blank"
            rel="noreferrer"
          >
            View Tx
          </a>
        </div>
      ))}
    </div>
  );
};

export default History;
