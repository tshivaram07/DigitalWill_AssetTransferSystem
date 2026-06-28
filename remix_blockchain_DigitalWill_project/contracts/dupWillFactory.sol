// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./duprestart.sol";

contract DigitalWillFactory {

    /* ---------------- STATE ---------------- */

    // Oracle = Factory deployer (backend)
    address public oracle;

    mapping(address => address) public ownerToWill;
    address[] public allWills;

    /* ---------------- EVENTS ---------------- */

    event WillCreated(
        address indexed owner,
        address indexed willAddress
    );

    /* ---------------- CONSTRUCTOR ---------------- */

    constructor() {
        // The account deploying factory becomes oracle
        oracle = msg.sender;
    }

    /* ---------------- CREATE WILL ---------------- */

    function createWill() external returns (address) {

        require(
            ownerToWill[msg.sender] == address(0),
            "Owner already has a will"
        );

        DigitalWill will = new DigitalWill(msg.sender, oracle);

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