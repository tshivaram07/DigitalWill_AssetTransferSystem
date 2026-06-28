// src/config/contractConfig.js

export const CONTRACT_ABI = [
  /* ========== EVENTS ========== */
  "event WillScheduled(uint256 indexed cycleId, uint256 amount, uint256 delayMinutes)",
  "event WillScheduledIndexed(address indexed willAddress, address[] beneficiaries, uint256 indexed cycleId)",
  "event WillCancelled(uint256 indexed cycleId, uint256 refundedAmount)",
  "event OwnerActivity(address indexed owner, uint256 time)",
  "event WillExecuted(uint256 indexed cycleId, uint256 totalAmount)",
  "event AssetTransferred(uint256 indexed cycleId, address indexed to, uint256 amount)",

  /* ========== OWNER ACTIONS ========== */
  "function heartbeat() external",
  "function scheduleWill(address[] wallets, uint256[] shares, uint256 delayMinutes) external payable",
  "function cancelWillByRecipients(address[] recipients) external",

  /* ========== BENEFICIARY ACTIONS ========== */
  "function claim() external",

  /* ========== VIEW FUNCTIONS ========== */
  "function lastOwnerActivity() view returns (uint256)",
  "function currentCycle() view returns (uint256)",
];
