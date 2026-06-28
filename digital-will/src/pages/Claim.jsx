// import React, { useEffect, useState } from "react";
// import { ethers } from "ethers";
// import { CONTRACT_ABI } from "../config/contractConfig";
// import { getProviderSigner } from "../utils/wallet";
// import { getConnectedAccount } from "../utils/ethereum";
// import "../styles/claim.css";
// import toast from "react-hot-toast";

// const Claim = () => {
//   const [account, setAccount] = useState(null);
//   const [wills, setWills] = useState([]);
//   const [selectedWill, setSelectedWill] = useState(null);
//   const [loading, setLoading] = useState(false);

//   useEffect(() => {
//     getConnectedAccount().then(setAccount);
//   }, []);

//   useEffect(() => {
//     if (!account) return;

//     fetch(`http://localhost:5000/api/claims/${account}`)
//       .then((res) => res.json())
//       .then((data) => setWills(data.wills || []));
//   }, [account]);

//   const claim = async () => {
//     try {
//       if (!selectedWill) {
//         toast.error("Select a will first");
//         return;
//       }

//       const { signer } = await getProviderSigner();
//       const contract = new ethers.Contract(selectedWill, CONTRACT_ABI, signer);

//       setLoading(true);
//       toast.loading(" Confirm claim in MetaMask", { id: "claim" });

//       const tx = await contract.claim();
//       await tx.wait();

//       toast.success(" Inheritance claimed successfully!", { id: "claim" });
//     } catch (err) {
//       console.error(err);
//       toast.error(err?.reason || err?.message || "Claim failed", { id: "claim" });
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="claim-container">
//       <h2 className="claim-title">💸 Claim Inheritance</h2>

//       {wills.length === 0 && (
//         <p className="no-will-text">📭 No wills available</p>
//       )}

//       {wills.length > 0 && (
//         <div className="claim-form">
//           <select
//             className="claim-select"
//             onChange={(e) => setSelectedWill(e.target.value)}
//           >
//             <option>Select Will</option>

//             {wills.map((w) => (
//               <option key={w} value={w}>
//                 {w}
//               </option>
//             ))}
//           </select>

//           <button className="claim-btn" onClick={claim} disabled={loading}>
//             {loading ? "Claiming..." : "Claim Inheritance"}
//           </button>
//         </div>
//       )}
//     </div>
//   );

// };

// export default Claim;
import React, { useEffect, useState } from "react";
import { ethers } from "ethers";
import { CONTRACT_ABI } from "../config/contractConfig";
import { getProviderSigner } from "../utils/wallet";
import { getConnectedAccount } from "../utils/ethereum";
import "../styles/claim.css";
import toast from "react-hot-toast";

const Claim = () => {
  const [account, setAccount] = useState(null);
  const [wills, setWills] = useState([]);
  const [selectedWill, setSelectedWill] = useState(null);
  const [loading, setLoading] = useState(false);
  const [certificateFile, setCertificateFile] = useState(null);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    getConnectedAccount().then(setAccount);
  }, []);

  useEffect(() => {
    if (!account) return;

    fetch(`http://localhost:5000/api/claims/${account}`)
      .then((res) => res.json())
      .then((data) => setWills(data.wills || []));
  }, [account]);

  // ✅ Normal Claim
  const claim = async () => {
    try {
      if (!selectedWill) {
        toast.error("Select a will first");
        return;
      }

      const { signer } = await getProviderSigner();
      const contract = new ethers.Contract(selectedWill, CONTRACT_ABI, signer);

      setLoading(true);
      toast.loading("Confirm claim in MetaMask...", { id: "claim" });

      const tx = await contract.claim();
      await tx.wait();

      toast.success("Inheritance claimed successfully!", { id: "claim" });
    } catch (err) {
      console.error(err);
      toast.error(err?.reason || err?.message || "Claim failed", {
        id: "claim",
      });
    } finally {
      setLoading(false);
    }
  };

  // 🔥 Demo Verification Only
  const verifyCertificate = () => {
    if (!selectedWill) {
      toast.error("Select a will first");
      return;
    }

    if (!certificateFile) {
      toast.error("Upload death certificate first");
      return;
    }

    toast.loading("Verifying certificate...", { id: "verify" });

    // Simulate small delay for realism
    setTimeout(() => {
      setVerified(true);
      toast.error("Death certificate not verified ", {
        id: "verify",
      });
    }, 5000);
  };

  return (
    <div className="claim-container">
      <h2 className="claim-title">💸 Claim Inheritance</h2>

      {wills.length === 0 && (
        <p className="no-will-text">📭 No wills available</p>
      )}

      {wills.length > 0 && (
        <div className="claim-form">
          <select
            className="claim-select"
            onChange={(e) => {
              setSelectedWill(e.target.value);
              setVerified(false);
            }}
          >
            <option value="">Select Will</option>
            {wills.map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </select>

          {/* 🔹 Upload Section */}
          <div className="file-upload-wrapper">
            <input
              type="file"
              id="deathCertificate"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => {
                setCertificateFile(e.target.files[0]);
                setVerified(false);
              }}
              hidden
            />

            <label htmlFor="deathCertificate" className="custom-file-btn">
              {certificateFile
                ? `📄 ${certificateFile.name}`
                : "📂 Upload Death Certificate"}
            </label>
          </div>

          <button
            className={`verify-btn ${verified ? "verified-state" : ""}`}
            onClick={verifyCertificate}
            disabled={verified}
          >
            {verified ? "Incorect Certificate Provided" : "Verify Certificate"}
          </button>

          {/* 🔹 Claim Button */}

          <button
            className={verified ? "emergency-claim-btn" : "claim-btn"}
            onClick={claim}
            disabled={loading}
          >
            {loading
              ? "Processing..."
              : verified
                ? " No Emergency Claim wait for time to elapse"
                : "Claim Inheritance"}
          </button>
        </div>
      )}
    </div>
  );
};

export default Claim;