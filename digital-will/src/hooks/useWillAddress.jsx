import { useEffect, useState } from "react";
import { ethers } from "ethers";
import { FACTORY_ADDRESS, FACTORY_ABI } from "../config/factoryConfig";
import { getProvider } from "../utils/wallet";

export const useWillAddress = (owner) => {
  const [willAddress, setWillAddress] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!owner || !ethers.isAddress(owner)) {
      setWillAddress(null);
      return;
    }

    let active = true;

    const load = async () => {
      try {
        setLoading(true);
        const provider = getProvider();
        const factory = new ethers.Contract(
          FACTORY_ADDRESS,
          FACTORY_ABI,
          provider
        );

        const addr = await factory.getWill(owner);
        if (active) {
          setWillAddress(addr === ethers.ZeroAddress ? null : addr);
        }
      } catch {
        if (active) setWillAddress(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [owner]);

  return { willAddress, loading };
};
