// src/config/factoryConfig.js

export const FACTORY_ADDRESS = "0x25Ba37d01a510893a889B5d9b52F6D95f6c5A891";

export const FACTORY_ABI = [
  /* ========== EVENTS ========== */
  "event WillCreated(address indexed owner, address indexed willAddress)",

  /* ========== FUNCTIONS ========== */

  // Deploy a new DigitalWill (msg.sender becomes owner)
  "function createWill() external returns (address)",

  // Get caller's will
  "function getMyWill() external view returns (address)",

  // Get will by owner address (admin / lookup / UI)
  "function getWillByOwner(address owner) external view returns (address)",
];
