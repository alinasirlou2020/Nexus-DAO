// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import { Test } from "forge-std/Test.sol";
import { Governor } from "../src/Governor.sol";
import { AvengersToken } from "../src/AvengersToken.sol";

/**
 * @title Mock Target Contract (Box)
 * @notice A simple target contract used to verify that governance proposal execution works as intended.
 */
contract Box {
    uint256 public value;
    address public owner;

    constructor(address _owner) {
        owner = _owner;
    }

    function store(uint256 newValue) external {
        require(msg.sender == owner, "Box: only owner");
        value = newValue;
    }
}

/**
 * @title Governor Governance Flow Integration Test
 * @author Ali Nasirlou
 * @notice Integration test suite verifying the complete lifecycle of a DAO proposal using Foundry cheatcodes.
 */
contract GovernorTest is Test {
    Governor public governor;
    AvengersToken public token;
    Box public box;

    // Test environment accounts
    address public admin = address(0x1);
    address public treasury = address(0x2);
    address public voter = address(0x3);

    // Matches the voting period specified in the main Governor contract
    uint256 public constant VOTING_PERIOD = 50400;

    /**
     * @notice Initializes the test state by deploying tokens, the governor, and configuration checkpoints.
     */
    function setUp() public {
        // 1. Deploy governance token using the admin account
        vm.prank(admin);
        token = new AvengersToken(treasury, admin);

        // 2. Deploy the core Governor contract
        governor = new Governor(address(token));

        // 3. Deploy target contract making the Governor the exclusive owner
        box = new Box(address(governor));

        // 4. Distribute initial governance tokens from the treasury to the voter
        vm.prank(treasury);
        token.transfer(voter, 10_000_000 * 10 ** 18); // 10 Million tokens

        // 5. Activate voting checkpoints by self-delegating voting weight
        vm.prank(voter);
        token.delegate(voter);
    }

    /**
     * @notice Simulates a full successful governance flow: Propose -> Vote -> End Voting -> Execute
     */
    function test_FullGovernanceFlow() public {
        // Setup proposal low-level execution arrays (Targeting Box -> store(88))
        address[] memory targets = new address[](1);
        targets[0] = address(box);

        uint256[] memory values = new uint256[](1);
        values[0] = 0;

        bytes[] memory calldatas = new bytes[](1);
        calldatas[0] = abi.encodeWithSignature("store(uint256)", 88);

        string memory description = "Proposal #1: Store 88 in Box";

        // Step 1: Submit the proposal to the Governor contract
        vm.prank(voter);
        uint256 proposalId = governor.propose(targets, values, calldatas, description);

        // Verify the initial proposal state is Pending (waiting for voting delay)
        assertEq(uint256(governor.state(proposalId)), uint256(Governor.ProposalState.Pending));

        // Step 2: Warp blocks forward past the VOTING_DELAY to make voting Active
        vm.roll(block.number + 2);
        assertEq(uint256(governor.state(proposalId)), uint256(Governor.ProposalState.Active));

        // Step 3: Cast a supportive vote (1 = For) using the voter's checkpointed weight
        vm.prank(voter);
        governor.castVote(proposalId, 1);

        // Step 4: Warp blocks forward past the VOTING_PERIOD to conclude voting
        vm.roll(block.number + VOTING_PERIOD + 1);
        assertEq(uint256(governor.state(proposalId)), uint256(Governor.ProposalState.Succeeded));

        // Step 5: Execute the proposal actions through the Governor
        governor.execute(targets, values, calldatas, description);

        // Verify final state assertions
        assertEq(uint256(governor.state(proposalId)), uint256(Governor.ProposalState.Executed));
        assertEq(box.value(), 88); // Confirms underlying call was successfully executed on Box
    }
}
