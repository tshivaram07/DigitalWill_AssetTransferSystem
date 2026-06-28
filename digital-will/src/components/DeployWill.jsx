import { ethers } from "ethers";
import { FACTORY_ADDRESS, FACTORY_ABI } from "../config/factoryConfig";
// import { getSigner } from "../utils/ethersHelper";

const DeployWill = ({ walletAddress }) => {
  const handleCreateWill = async () => {
    if (!walletAddress) {
      alert("Connect wallet");
      return;
    }

    try {
      const signer = await getSigner();
      const factory = new ethers.Contract(FACTORY_ADDRESS, FACTORY_ABI, signer);

      const tx = await factory.createWill();
      await tx.wait();

      alert("Digital Will created successfully");
    } catch (err) {
      alert(err.reason || err.message);
    }
  };

  return <button onClick={handleCreateWill}>Create Digital Will</button>;
};

export default DeployWill;
