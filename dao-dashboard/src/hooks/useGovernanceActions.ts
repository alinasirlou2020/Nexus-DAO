import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { toast } from "sonner";
import { GOVERNOR_ADDRESS, TOKEN_ADDRESS } from "../config/contracts";
import governorAbi from "../abi/governor.json";
import tokenAbi from "../abi/token.json";

const explorer = (hash: string) => `https://www.oklink.com/amoy/tx/${hash}`;

export function useCastVote() {
  const {
    writeContract,
    data: hash,
    isPending,
    error,
    reset,
  } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const castVote = (proposalId: bigint, support: 0 | 1 | 2) => {
    const labels: Record<number, string> = {
      0: "Against",
      1: "For",
      2: "Abstain",
    };
    writeContract(
      {
        address: GOVERNOR_ADDRESS,
        abi: governorAbi as any,
        functionName: "castVote",
        args: [proposalId, support],
      },
      {
        onSuccess: (h) =>
          toast.success(`Vote submitted`, {
            description: `Your "${labels[support]}" vote is being confirmed.`,
            action: {
              label: "View Tx",
              onClick: () => window.open(explorer(h), "_blank"),
            },
          }),
        onError: (err) =>
          toast.error("Vote failed", { description: err.message }),
      },
    );
  };

  return { castVote, hash, isPending, isConfirming, isSuccess, error, reset };
}

export function usePropose() {
  const {
    writeContract,
    data: hash,
    isPending,
    error,
    reset,
  } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const propose = (
    targets: `0x${string}`[],
    values: bigint[],
    calldatas: `0x${string}`[],
    description: string,
  ) => {
    writeContract(
      {
        address: GOVERNOR_ADDRESS,
        abi: governorAbi as any,
        functionName: "propose",
        args: [targets, values, calldatas, description],
      },
      {
        onSuccess: (h) =>
          toast.success("Proposal submitted!", {
            action: {
              label: "View Tx",
              onClick: () => window.open(explorer(h), "_blank"),
            },
          }),
        onError: (err) =>
          toast.error("Proposal failed", { description: err.message }),
      },
    );
  };

  return { propose, hash, isPending, isConfirming, isSuccess, error, reset };
}

export function useExecuteProposal() {
  const {
    writeContract,
    data: hash,
    isPending,
    error,
    reset,
  } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const executeProposal = (
    targets: `0x${string}`[],
    values: bigint[],
    calldatas: `0x${string}`[],
    description: string,
  ) => {
    writeContract(
      {
        address: GOVERNOR_ADDRESS,
        abi: governorAbi as any,
        functionName: "execute",
        args: [targets, values, calldatas, description],
        value: 0n,
      },
      {
        onSuccess: (h) =>
          toast.success("Execution submitted!", {
            action: {
              label: "View Tx",
              onClick: () => window.open(explorer(h), "_blank"),
            },
          }),
        onError: (err) =>
          toast.error("Execution failed", { description: err.message }),
      },
    );
  };

  return {
    executeProposal,
    hash,
    isPending,
    isConfirming,
    isSuccess,
    error,
    reset,
  };
}

export function useDelegateVotes() {
  const {
    writeContract,
    data: hash,
    isPending,
    error,
    reset,
  } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const delegateTo = (delegatee: `0x${string}`) => {
    writeContract(
      {
        address: TOKEN_ADDRESS,
        abi: tokenAbi as any,
        functionName: "delegate",
        args: [delegatee],
      },
      {
        onSuccess: (h) =>
          toast.success("Delegation submitted!", {
            action: {
              label: "View Tx",
              onClick: () => window.open(explorer(h), "_blank"),
            },
          }),
        onError: (err) =>
          toast.error("Delegation failed", { description: err.message }),
      },
    );
  };

  return { delegateTo, hash, isPending, isConfirming, isSuccess, error, reset };
}
