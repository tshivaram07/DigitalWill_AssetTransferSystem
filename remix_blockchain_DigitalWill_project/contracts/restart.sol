// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/// @title Cycle-based Digital Will with Global Heartbeat, Claim & Cancel
contract DigitalWill {

    /* ---------------- STATE ---------------- */

    address public owner;
    uint256 public lastOwnerActivity;
    uint256 public currentCycle;

    struct Beneficiary {
        address wallet;
        uint256 share;
    }

    struct WillCycle {
        uint256 inactivityDelayMinutes;
        uint256 totalETH;
        bool executed;
        bool cancelled;
        Beneficiary[] beneficiaries;
    }

    mapping(uint256 => WillCycle) private cycles;
    mapping(address => uint256[]) private beneficiaryCycles;

    /* ---------------- MODIFIERS ---------------- */

    modifier onlyOwner() {
        require(msg.sender == owner, "Not contract owner");
        _;
    }

    modifier validCycle(uint256 cycleId) {
        require(cycleId > 0 && cycleId <= currentCycle, "Invalid cycle");
        _;
    }

    /* ---------------- EVENTS ---------------- */

    event WillScheduled(
        uint256 indexed cycleId,
        uint256 amount,
        uint256 delayMinutes
    );

    /// 🔥 EVENT FOR BACKEND INDEXING
    event WillScheduledIndexed(
        address indexed willAddress,
        address[] beneficiaries,
        uint256 indexed cycleId
    );

    event WillCancelled(uint256 indexed cycleId, uint256 refundedAmount);
    event OwnerActivity(address indexed owner, uint256 time);
    event WillExecuted(uint256 indexed cycleId, uint256 totalAmount);
    event AssetTransferred(uint256 indexed cycleId, address indexed to, uint256 amount);

    /* ---------------- CONSTRUCTOR ---------------- */

    constructor(address _owner) {
        require(_owner != address(0), "Invalid owner");
        owner = _owner;
        lastOwnerActivity = block.timestamp;
    }

    /* ---------------- HEARTBEAT ---------------- */

    function heartbeat() external onlyOwner {
        lastOwnerActivity = block.timestamp;
        emit OwnerActivity(msg.sender, block.timestamp);
    }

    /* ---------------- SCHEDULE ---------------- */

    function scheduleWill(
        address[] calldata wallets,
        uint256[] calldata shares,
        uint256 delayMinutes
    ) external payable onlyOwner {

        require(msg.value > 0, "No ETH sent");
        require(delayMinutes > 0, "Invalid delay");
        require(wallets.length == shares.length, "Length mismatch");
        require(wallets.length > 0, "No beneficiaries");

        currentCycle++;
        WillCycle storage wc = cycles[currentCycle];

        uint256 total;
        for (uint i = 0; i < wallets.length; i++) {
            require(wallets[i] != address(0), "Invalid address");
            require(shares[i] > 0, "Zero share");

            total += shares[i];
            wc.beneficiaries.push(Beneficiary(wallets[i], shares[i]));
            beneficiaryCycles[wallets[i]].push(currentCycle);
        }

        require(total == 100, "Shares must total 100");

        wc.inactivityDelayMinutes = delayMinutes;
        wc.totalETH = msg.value;
        lastOwnerActivity = block.timestamp;

        emit WillScheduled(currentCycle, msg.value, delayMinutes);

        /// 🔥 BACKEND INDEX EVENT
        emit WillScheduledIndexed(address(this), wallets, currentCycle);
    }

    /* ---------------- CLAIM ---------------- */

    function claim() external {
        uint256[] storage cyclesList = beneficiaryCycles[msg.sender];
        require(cyclesList.length > 0, "No inheritance found");

        bool claimedAny;

        for (uint i = 0; i < cyclesList.length; i++) {
            uint256 cycleId = cyclesList[i];
            WillCycle storage wc = cycles[cycleId];

            if (wc.executed || wc.cancelled) continue;

            uint256 unlockAt =
                lastOwnerActivity +
                (wc.inactivityDelayMinutes * 1 minutes);

            if (block.timestamp < unlockAt) continue;

            wc.executed = true;
            uint256 balance = wc.totalETH;

for (uint j = 0; j < wc.beneficiaries.length; j++) {
    uint256 amount =
        (balance * wc.beneficiaries[j].share) / 100;

    (bool success, ) =
        payable(wc.beneficiaries[j].wallet)
            .call{value: amount}("");

    require(success, "ETH transfer failed");

    emit AssetTransferred(
        cycleId,
        wc.beneficiaries[j].wallet,
        amount
    );
}


            emit WillExecuted(cycleId, balance);
            claimedAny = true;
        }

        require(claimedAny, "Nothing claimable yet");
    }

    /* ---------------- CANCEL WILL (OWNER ONLY) ---------------- */

function cancelWillByRecipients(address[] calldata recipients)
    external
    onlyOwner
{
    require(recipients.length > 0, "No recipients");

    // Step 1: Find candidate cycles using first recipient
    uint256[] storage possibleCycles =
        beneficiaryCycles[recipients[0]];

    bool cancelledAny;

    for (uint i = 0; i < possibleCycles.length; i++) {
        uint256 cycleId = possibleCycles[i];
        WillCycle storage wc = cycles[cycleId];

        if (wc.executed || wc.cancelled) continue;

        // Step 2: Check claimable time (must NOT be claimable yet)
        uint256 unlockAt =
            lastOwnerActivity +
            (wc.inactivityDelayMinutes * 1 minutes);

        if (block.timestamp >= unlockAt) continue;

        // Step 3: Verify ALL recipients match this cycle
        bool allMatch = true;

        if (wc.beneficiaries.length != recipients.length) {
            allMatch = false;
        } else {
            for (uint r = 0; r < recipients.length; r++) {
                bool found;
                for (uint b = 0; b < wc.beneficiaries.length; b++) {
                    if (wc.beneficiaries[b].wallet == recipients[r]) {
                        found = true;
                        break;
                    }
                }
                if (!found) {
                    allMatch = false;
                    break;
                }
            }
        }

        if (!allMatch) continue;

        // Step 4: Cancel cycle
        wc.cancelled = true;

        uint256 refund = wc.totalETH;
        wc.totalETH = 0;

        (bool success, ) =
            payable(owner).call{value: refund}("");
        require(success, "Refund failed");

        emit WillCancelled(cycleId, refund);

        cancelledAny = true;
        break;
    }

    require(cancelledAny, "No matching active will found");
}

}
