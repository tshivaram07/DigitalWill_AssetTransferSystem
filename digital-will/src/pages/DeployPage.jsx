import React, { useEffect, useState } from "react";
import { ethers } from "ethers";
import { FACTORY_ADDRESS, FACTORY_ABI } from "../config/factoryConfig";
import { useNavigate } from "react-router-dom";
import "../styles/deploy.css";
import toast from "react-hot-toast";
const Deploy = () => {
  const [loading, setLoading] = useState(false);
  const [account, setAccount] = useState(null);
  const navigate = useNavigate();

  // Connect wallet
  const connectWallet = async () => {
    if (!window.ethereum) {
      toast.error("MetaMask not found");
      return;
    }

    const provider = new ethers.BrowserProvider(window.ethereum);
    const accounts = await provider.send("eth_requestAccounts", []);
    setAccount(accounts[0]);
  };

  // Check if will already exists
  const checkExistingWill = async () => {
    if (!window.ethereum) return;

    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const factory = new ethers.Contract(FACTORY_ADDRESS, FACTORY_ABI, signer);

    const willAddress = await factory.getMyWill();

    if (willAddress !== ethers.ZeroAddress) {
      localStorage.setItem("willAddress", willAddress);
      navigate("/dashboard"); // redirect
    }
  };

  // Deploy will
  const deployWill = async () => {
    try {
      setLoading(true);

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();

      const factory = new ethers.Contract(FACTORY_ADDRESS, FACTORY_ABI, signer);

      const tx = await factory.createWill();
      const receipt = await tx.wait();

      // ✅ ethers v6: get return value via static call
      const willAddress = await factory.getMyWill();

      localStorage.setItem("willAddress", willAddress);
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      toast.error("Deployment failed");
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    connectWallet();
  }, []);

  useEffect(() => {
    if (account) {
      checkExistingWill();
    }
  }, [account]);

  return (
    <div className="deploy-container">
      <h1>Create Your Digital Will</h1>

      <p>
        This action can be performed <b>only once</b> per wallet.
      </p>

      <button onClick={deployWill} disabled={loading} className="deploy-btn">
        {loading ? "Deploying..." : "Deploy Will Contract"}
      </button>
    </div>
  );
};

export default Deploy;
