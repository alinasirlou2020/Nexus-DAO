// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

/**
 * @dev Interface for the governance token, compatible with OpenZeppelin v5.
 * Used by the Governor to fetch voting weights and total supply at specific checkpoints.
 */
interface IGovernanceToken {
    function getPastVotes(address account, uint256 timepoint) external view returns (uint256);
    function getPastTotalSupply(uint256 timepoint) external view returns (uint256);
    function totalSupply() external view returns (uint256);
}

/**
 * @title Decentralized Governance Contract (Governor)
 * @author Ali Nasirlou
 * @notice Manages proposal creation, voting mechanisms, quorum validation, and execution.
 */
contract Governor {
    // States representing the lifecycle of a proposal
    enum ProposalState {
        Pending,
        Active,
        Defeated,
        Succeeded,
        Executed
    }

    // Storage structure for proposal details
    struct Proposal {
        uint256 id;
        address proposer;
        uint256 startBlock;
        uint256 endBlock;
        uint256 forVotes;
        uint256 againstVotes;
        bool executed;
    }

    // The governance token instance - declared immutable to clear Slither warning and save gas
    IGovernanceToken public immutable token;

    mapping(uint256 => Proposal) public proposals;
    mapping(uint256 => mapping(address => bool)) public hasVoted;

    // Governance voting parameters
    uint256 public constant VOTING_DELAY = 1; // Delay before voting starts (in blocks)
    uint256 public constant VOTING_PERIOD = 50400; // Duration of the voting period (~7 days)
    uint256 public constant QUORUM_PERCENT = 4; // Minimum % of total supply required to vote 'For'

    // Events for tracking governance activities on the frontend
    event ProposalCreated(
        uint256 indexed proposalId,
        address proposer,
        address[] targets,
        uint256[] values,
        string[] signatures,
        bytes[] calldatas,
        uint256 startBlock,
        uint256 endBlock,
        string description
    );
    event VoteCast(address indexed voter, uint256 proposalId, uint8 support, uint256 weight);
    event ProposalExecuted(uint256 proposalId);

    constructor(address _token) {
        require(_token != address(0), "Governor: token zero address");
        token = IGovernanceToken(_token);
    }

    /**
     * @notice Creates a new governance proposal
     * @param targets Target addresses where the low-level calls will be executed
     * @param values Amount of ETH (in wei) sent with each call
     * @param calldatas Hex-encoded function signatures and arguments to be executed
     * @param description Markdown or plaintext description of the proposal
     * @return proposalId The uniquely calculated ID of the newly created proposal
     */
    function propose(
        address[] memory targets,
        uint256[] memory values,
        bytes[] memory calldatas,
        string memory description
    ) public returns (uint256) {
        require(
            targets.length == values.length && targets.length == calldatas.length,
            "Governor: invalid proposal length"
        );
        require(targets.length > 0, "Governor: empty proposal");

        // Calculate a unique proposal ID based on execution parameters and description hash
        uint256 proposalId = uint256(
            keccak256(abi.encode(targets, values, calldatas, keccak256(bytes(description))))
        );
        require(proposals[proposalId].proposer == address(0), "Governor: proposal already exists");

        uint256 startBlock = block.number + VOTING_DELAY;
        uint256 endBlock = startBlock + VOTING_PERIOD;

        proposals[proposalId] = Proposal({
            id: proposalId,
            proposer: msg.sender,
            startBlock: startBlock,
            endBlock: endBlock,
            forVotes: 0,
            againstVotes: 0,
            executed: false
        });

        emit ProposalCreated(
            proposalId,
            msg.sender,
            targets,
            values,
            new string[](targets.length), // Compatibility with Compound's GovernorAlpha standards
            calldatas,
            startBlock,
            endBlock,
            description
        );

        return proposalId;
    }

    /**
     * @notice Casts a vote on an active proposal
     * @param proposalId The ID of the proposal being voted on
     * @param support The vote option: 0 = Against, 1 = For
     * @return weight The voting weight allocated to this vote
     */
    function castVote(uint256 proposalId, uint8 support) public returns (uint256) {
        require(state(proposalId) == ProposalState.Active, "Governor: voting is not active");
        require(support == 0 || support == 1, "Governor: invalid support value");
        require(!hasVoted[proposalId][msg.sender], "Governor: vote already cast");

        Proposal storage proposal = proposals[proposalId];

        // Security check: Query voting weight at proposal start block to prevent Flash Loan attacks
        uint256 weight = token.getPastVotes(msg.sender, proposal.startBlock);
        require(weight > 0, "Governor: no voting weight");

        hasVoted[proposalId][msg.sender] = true;

        if (support == 1) {
            proposal.forVotes += weight;
        } else {
            proposal.againstVotes += weight;
        }

        emit VoteCast(msg.sender, proposalId, support, weight);

        return weight;
    }

    /**
     * @notice Returns the current state of a proposal
     * @param proposalId The ID of the proposal to check
     */
    function state(uint256 proposalId) public view returns (ProposalState) {
        Proposal storage proposal = proposals[proposalId];
        require(proposal.proposer != address(0), "Governor: proposal unknown");

        if (proposal.executed) {
            return ProposalState.Executed;
        }
        if (block.number <= proposal.startBlock) {
            return ProposalState.Pending;
        }
        if (block.number <= proposal.endBlock) {
            return ProposalState.Active;
        }
        // Proposal fails if 'For' votes do not strictly exceed 'Against' votes
        if (proposal.forVotes <= proposal.againstVotes) {
            return ProposalState.Defeated;
        }
        // Proposal fails if 'For' votes do not reach the required quorum threshold
        if (proposal.forVotes < quorum(proposal.startBlock)) {
            return ProposalState.Defeated;
        }

        return ProposalState.Succeeded;
    }

    /**
     * @notice Executes the transactions contained within a successful proposal
     * @dev Reentrancy protection: State is updated to 'executed' before trigger calls.
     * slither-disable-next-line arbitrary-send-eth,calls-loop,low-level-calls,reentrancy-events
     */
    function execute(
        address[] memory targets,
        uint256[] memory values,
        bytes[] memory calldatas,
        string memory description
    ) public payable returns (uint256) {
        uint256 proposalId = uint256(
            keccak256(abi.encode(targets, values, calldatas, keccak256(bytes(description))))
        );
        require(state(proposalId) == ProposalState.Succeeded, "Governor: proposal not succeeded");

        Proposal storage proposal = proposals[proposalId];
        proposal.executed = true;

        // Sequentially execute low-level calls to target contracts
        for (uint256 i = 0; i < targets.length; i++) {
            (bool success,) = targets[i].call{ value: values[i] }(calldatas[i]);
            require(success, "Governor: underlying transaction execution reverted");
        }

        emit ProposalExecuted(proposalId);

        return proposalId;
    }

    /**
     * @notice Calculates the required quorum weight (4% of total supply) at a specific block
     * @param blockNumber The historical block number to check total supply against
     */
    function quorum(uint256 blockNumber) public view returns (uint256) {
        // Tries past supply first; falls back to current total supply if token history is unavailable
        try token.getPastTotalSupply(blockNumber) returns (uint256 pastSupply) {
            return (pastSupply * QUORUM_PERCENT) / 100;
        } catch {
            return (token.totalSupply() * QUORUM_PERCENT) / 100;
        }
    }
}
