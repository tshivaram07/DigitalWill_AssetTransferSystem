// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./restart.sol";

/// @title Digital Will Factory
/// @notice Deploys one DigitalWill contract per owner
contract DigitalWillFactory {

    /* ---------------- STATE ---------------- */

    // Owner address => their DigitalWill contract
    mapping(address => address) public ownerToWill;

    // List of all deployed DigitalWill contracts
    address[] public allWills;

    /* ---------------- EVENTS ---------------- */

    event WillCreated(
        address indexed owner,
        address indexed willAddress
    );

    /* ---------------- CREATE WILL ---------------- */

    /**
     * @notice Deploy a new DigitalWill
     * @dev msg.sender becomes the OWNER of the deployed will
     */
    function createWill() external returns (address) {
        require(
            ownerToWill[msg.sender] == address(0),
            "Owner already has a will"
        );

        // msg.sender is passed as the owner
        DigitalWill will = new DigitalWill(msg.sender);

        address willAddress = address(will);

        ownerToWill[msg.sender] = willAddress;
        allWills.push(willAddress);

        emit WillCreated(msg.sender, willAddress);

        return willAddress;
    }

    /* ---------------- VIEW FUNCTIONS ---------------- */

    function getMyWill() external view returns (address) {
        return ownerToWill[msg.sender];
    }

    function getWillByOwner(address owner)
        external
        view
        returns (address)
    {
        return ownerToWill[owner];
    }

    function getAllWills() external view returns (address[] memory) {
        return allWills;
    }
}
