import {
  useReadContract,
  useReadContracts,
  useBlockNumber,
  useAccount,
} from "wagmi";
import { formatUnits } from "viem";
import { GOVERNOR_ADDRESS, TOKEN_ADDRESS } from "../config/contracts";
import governorAbi from "../abi/governor.json";
import tokenAbi from "../abi/token.json";

export type ProposalState =
  | "Pending"
  | "Active"
  | "Canceled"
  | "Defeated"
  | "Succeeded"
  | "Queued"
  | "Expired"
  | "Executed";

const STATE_MAP: Record<number, ProposalState> = {
  0: "Pending",
  1: "Active",
  2: "Canceled",
  3: "Defeated",
  4: "Succeeded",
  5: "Queued",
  6: "Expired",
  7: "Executed",
};

export interface ProposalData {
  id: bigint;
  proposer: string;
  startBlock: bigint;
  endBlock: bigint;
  forVotes: bigint;
  againstVotes: bigint;
  executed: boolean;
  state: ProposalState;
  forVotesFormatted: string;
  againstVotesFormatted: string;
  totalVotes: bigint;
  forPercent: number;
  againstPercent: number;
}

export function useGovernorConstants() {
  const { data, isLoading } = useReadContracts({
    contracts: [
      {
        address: GOVERNOR_ADDRESS,
        abi: governorAbi as any,
        functionName: "QUORUM_PERCENT",
      },
      {
        address: GOVERNOR_ADDRESS,
        abi: governorAbi as any,
        functionName: "VOTING_DELAY",
      },
      {
        address: GOVERNOR_ADDRESS,
        abi: governorAbi as any,
        functionName: "VOTING_PERIOD",
      },
    ],
  });
  return {
    quorumPercent: data?.[0]?.result
      ? Number(data[0].result as bigint)
      : undefined,
    votingDelay: data?.[1]?.result
      ? Number(data[1].result as bigint)
      : undefined,
    votingPeriod: data?.[2]?.result
      ? Number(data[2].result as bigint)
      : undefined,
    isLoading,
  };
}

export function useProposalData(proposalId: bigint | undefined) {
  const enabled = proposalId !== undefined;

  const {
    data: proposalRaw,
    isLoading: lp,
    isError: ep,
  } = useReadContract({
    address: GOVERNOR_ADDRESS,
    abi: governorAbi as any,
    functionName: "proposals",
    args: enabled ? [proposalId] : undefined,
    query: { enabled },
  });
  const {
    data: stateRaw,
    isLoading: ls,
    isError: es,
  } = useReadContract({
    address: GOVERNOR_ADDRESS,
    abi: governorAbi as any,
    functionName: "state",
    args: enabled ? [proposalId] : undefined,
    query: { enabled },
  });

  if (!proposalRaw || stateRaw === undefined)
    return { proposal: undefined, isLoading: lp || ls, isError: ep || es };

  const [id, proposer, startBlock, endBlock, forVotes, againstVotes, executed] =
    proposalRaw as [bigint, string, bigint, bigint, bigint, bigint, boolean];
  const state = STATE_MAP[Number(stateRaw as number)] ?? "Pending";
  const totalVotes = forVotes + againstVotes;
  const forPercent =
    totalVotes > 0n ? Number((forVotes * 10000n) / totalVotes) / 100 : 0;
  const againstPercent =
    totalVotes > 0n ? Number((againstVotes * 10000n) / totalVotes) / 100 : 0;

  return {
    proposal: {
      id,
      proposer,
      startBlock,
      endBlock,
      forVotes,
      againstVotes,
      executed,
      state,
      forVotesFormatted: formatUnits(forVotes, 18),
      againstVotesFormatted: formatUnits(againstVotes, 18),
      totalVotes,
      forPercent,
      againstPercent,
    },
    isLoading: lp || ls,
    isError: ep || es,
  };
}

export function useHasVoted(
  proposalId: bigint | undefined,
  voter: string | undefined,
) {
  const { data, isLoading } = useReadContract({
    address: GOVERNOR_ADDRESS,
    abi: governorAbi as any,
    functionName: "hasVoted",
    args: proposalId !== undefined && voter ? [proposalId, voter] : undefined,
    query: { enabled: proposalId !== undefined && !!voter },
  });
  return { hasVoted: data as boolean | undefined, isLoading };
}

export function useTokenData() {
  const { address } = useAccount();
  const { data: blockNumber } = useBlockNumber();
  const { data, isLoading } = useReadContracts({
    contracts: [
      { address: TOKEN_ADDRESS, abi: tokenAbi as any, functionName: "name" },
      { address: TOKEN_ADDRESS, abi: tokenAbi as any, functionName: "symbol" },
      {
        address: TOKEN_ADDRESS,
        abi: tokenAbi as any,
        functionName: "totalSupply",
      },
      {
        address: TOKEN_ADDRESS,
        abi: tokenAbi as any,
        functionName: "MAX_SUPPLY",
      },
      ...(address
        ? [
            {
              address: TOKEN_ADDRESS,
              abi: tokenAbi as any,
              functionName: "balanceOf",
              args: [address],
            },
            {
              address: TOKEN_ADDRESS,
              abi: tokenAbi as any,
              functionName: "getVotes",
              args: [address],
            },
            {
              address: TOKEN_ADDRESS,
              abi: tokenAbi as any,
              functionName: "delegates",
              args: [address],
            },
          ]
        : []),
    ],
  });

  const name = data?.[0]?.result as string | undefined;
  const symbol = data?.[1]?.result as string | undefined;
  const totalSupply = data?.[2]?.result as bigint | undefined;
  const maxSupply = data?.[3]?.result as bigint | undefined;
  const balance = address
    ? (data?.[4]?.result as bigint | undefined)
    : undefined;
  const votes = address ? (data?.[5]?.result as bigint | undefined) : undefined;
  const delegate = address
    ? (data?.[6]?.result as string | undefined)
    : undefined;
  const selfDelegated =
    delegate && address
      ? delegate.toLowerCase() === address.toLowerCase()
      : false;

  return {
    name,
    symbol,
    totalSupply,
    maxSupply,
    balance,
    votes,
    delegate,
    selfDelegated,
    totalSupplyFormatted: totalSupply ? formatUnits(totalSupply, 18) : "0",
    maxSupplyFormatted: maxSupply ? formatUnits(maxSupply, 18) : "0",
    balanceFormatted: balance ? formatUnits(balance, 18) : "0",
    votesFormatted: votes ? formatUnits(votes, 18) : "0",
    isLoading,
    blockNumber,
  };
}

export function useQuorumAtBlock(blockNumber: bigint | undefined) {
  const { data, isLoading } = useReadContract({
    address: GOVERNOR_ADDRESS,
    abi: governorAbi as any,
    functionName: "quorum",
    args: blockNumber !== undefined ? [blockNumber] : undefined,
    query: { enabled: blockNumber !== undefined },
  });
  return { quorum: data as bigint | undefined, isLoading };
}
