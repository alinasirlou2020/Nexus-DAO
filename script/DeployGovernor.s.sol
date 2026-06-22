// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import { Script, console } from "forge-std/Script.sol";
import { Governor } from "../src/Governor.sol";

/**
 * @title Governor Deployment Script
 * @author Ali Nasirlou
 * @notice Deploys only the Governor contract linked to a pre-existing Governance Token.
 */
contract DeployGovernor is Script {
    // Real deployed AvengersToken address on the network
    address public tokenAddress = 0xe3223D5100499C10fa3A2a3a0126619Dd6274723;

    /**
     * @notice Executes the deployment sequence using the private key configured in environment variables.
     */
    function run() external returns (Governor) {
        console.log("--------------------------------------------------");
        console.log("Starting deployment sequence for Governor contract...");
        console.log("Target Governance Token Address:", tokenAddress);

        // Fetch deployment private key securely from systemic environment configuration (.env)
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");

        // Derive and log the deployer account address for transaction origin verification
        address deployerAddress = vm.addr(deployerPrivateKey);
        console.log("Deployer Account Address:", deployerAddress);
        console.log("--------------------------------------------------");

        // Broadcast real on-chain transactions using the specified account
        vm.startBroadcast(deployerPrivateKey);

        // Deploy the standalone Governor contract
        Governor governor = new Governor(tokenAddress);

        vm.stopBroadcast();

        console.log("--------------------------------------------------");
        console.log("Deployment Successful!");
        console.log("Governor Contract deployed at:", address(governor));
        console.log("--------------------------------------------------");

        return governor;
    }
}
