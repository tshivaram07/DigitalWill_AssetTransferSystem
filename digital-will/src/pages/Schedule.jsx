import React, { useState } from "react";
import { ethers } from "ethers";
import { CONTRACT_ABI } from "../config/contractConfig";
import { getProviderSigner } from "../utils/wallet";
import "../styles/schedule.css";
import toast from "react-hot-toast";
const Schedule = () => {
  const [beneficiaries, setBeneficiaries] = useState([
    { address: "", share: "" },
  ]);
  const [delay, setDelay] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  /* ---------------- HELPERS ---------------- */

  const addBeneficiary = () => {
    setBeneficiaries([...beneficiaries, { address: "", share: "" }]);
  };

  const updateBeneficiary = (index, field, value) => {
    const copy = [...beneficiaries];
    copy[index][field] = value;
    setBeneficiaries(copy);
  };

  const removeBeneficiary = (index) => {
    setBeneficiaries(beneficiaries.filter((_, i) => i !== index));
  };

  const getContract = async () => {
    const { signer } = await getProviderSigner();
    if (!signer) {
      toast.error(" Please connect MetaMask");
      return null;
    }

    const willAddress = localStorage.getItem("willAddress");
    if (!willAddress || willAddress === ethers.ZeroAddress) {
      toast.error(" No Digital Will found. Deploy first.");
      return null;
    }

    return new ethers.Contract(willAddress, CONTRACT_ABI, signer);
  };

  /* ---------------- SCHEDULE WILL ---------------- */

  const scheduleWill = async () => {
    try {
      if (!delay || !amount) {
        toast.error(" Delay and amount are required");
        return;
      }

      if (Number(delay) <= 0 || Number(amount) <= 0) {
        toast.error(" Delay and amount must be greater than 0");
        return;
      }

      const wallets = [];
      const shares = [];
      let totalShare = 0;

      for (const b of beneficiaries) {
        if (!ethers.isAddress(b.address)) {
          toast.error(" Invalid beneficiary address");
          return;
        }

        const share = Number(b.share);
        if (share <= 0) {
          toast.error(" Share must be greater than 0");
          return;
        }

        wallets.push(b.address);
        shares.push(share);
        totalShare += share;
      }

      if (totalShare !== 100) {
        toast.error(" Total percentage must equal 100");
        return;
      }

      const contract = await getContract();
      if (!contract) return;

      setLoading(true);
      toast.loading(" Confirm Digital Will scheduling in MetaMask", { id: "schedule" });

      const tx = await contract.scheduleWill(wallets, shares, delay, {
        value: ethers.parseEther(amount),
      });

      await tx.wait();
      toast.success(" Digital Will scheduled successfully!", { id: "schedule" });
    } catch (err) {
      console.error(err);
      toast.error(err?.reason || err?.message || "Scheduling failed", { id: "schedule" });
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- UI ---------------- */

  // return (
  //   <div>
  //     <h2>📝 Schedule Digital Will</h2>

  //     {beneficiaries.map((b, i) => (
  //       <div key={i} style={{ marginBottom: "8px" }}>
  //         <input
  //           placeholder="Beneficiary Address"
  //           value={b.address}
  //           onChange={(e) => updateBeneficiary(i, "address", e.target.value)}
  //         />

  //         <input
  //           placeholder="% Share"
  //           type="number"
  //           value={b.share}
  //           onChange={(e) => updateBeneficiary(i, "share", e.target.value)}
  //           style={{ width: "90px", marginLeft: "8px" }}
  //         />

  //         {beneficiaries.length > 1 && (
  //           <button
  //             onClick={() => removeBeneficiary(i)}
  //             style={{ marginLeft: "6px" }}
  //           >
  //             ❌
  //           </button>
  //         )}
  //       </div>
  //     ))}

  //     <button onClick={addBeneficiary}>➕ Add Beneficiary</button>

  //     <br />
  //     <br />

  //     <input
  //       placeholder="Total Amount (ETH)"
  //       value={amount}
  //       onChange={(e) => setAmount(e.target.value)}
  //     />

  //     <input
  //       placeholder="Delay (minutes)"
  //       type="number"
  //       value={delay}
  //       onChange={(e) => setDelay(e.target.value)}
  //       style={{ marginLeft: "8px" }}
  //     />

  //     <br />
  //     <br />

  //     <button onClick={scheduleWill} disabled={loading}>
  //       {loading ? "Scheduling..." : "Schedule Will"}
  //     </button>
  //   </div>
  // );
  return (
    <div className="schedule-container">
      <h2 className="schedule-title">📝 Schedule Digital Will</h2>

      {beneficiaries.map((b, i) => (
        <div key={i} className="beneficiary-row">
          <input
            className="beneficiary-input"
            placeholder="Beneficiary Address"
            value={b.address}
            onChange={(e) => updateBeneficiary(i, "address", e.target.value)}
          />

          <input
            className="share-input"
            placeholder="% Share"
            type="number"
            value={b.share}
            onChange={(e) => updateBeneficiary(i, "share", e.target.value)}
          />

          {beneficiaries.length > 1 && (
            <button className="remove-btn" onClick={() => removeBeneficiary(i)}>
              ❌
            </button>
          )}
        </div>
      ))}

      <button className="add-btn" onClick={addBeneficiary}>
        ➕ Add Beneficiary
      </button>

      <div className="form-section">
        <input
          className="main-input"
          placeholder="Total Amount (ETH)"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

        <input
          className="main-input small"
          placeholder="Delay (minutes)"
          type="number"
          value={delay}
          onChange={(e) => setDelay(e.target.value)}
        />
      </div>

      <button
        className="schedule-btn"
        onClick={scheduleWill}
        disabled={loading}
      >
        {loading ? "Scheduling..." : "Schedule Will"}
      </button>
    </div>
  );

};

export default Schedule;
