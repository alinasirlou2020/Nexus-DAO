import { useState } from "react";
import { useAccount, useBlockNumber } from "wagmi";
import {
  useTokenData,
  useGovernorConstants,
  useProposalData,
  useHasVoted,
  useQuorumAtBlock,
} from "../hooks/useGovernanceData";
import { useCastVote } from "../hooks/useGovernanceActions";

const PROPOSAL_IDS: bigint[] = [1n, 2n, 3n, 4n, 5n];

const STATE_COLORS: Record<
  string,
  { border: string; bg: string; text: string; dot: string }
> = {
  Active: {
    border: "border-cyan-500/50",
    bg: "bg-cyan-500/10",
    text: "text-cyan-400",
    dot: "bg-cyan-400",
  },
  Pending: {
    border: "border-yellow-500/50",
    bg: "bg-yellow-500/10",
    text: "text-yellow-400",
    dot: "bg-yellow-400",
  },
  Succeeded: {
    border: "border-emerald-500/50",
    bg: "bg-emerald-500/10",
    text: "text-emerald-400",
    dot: "bg-emerald-400",
  },
  Executed: {
    border: "border-purple-500/50",
    bg: "bg-purple-500/10",
    text: "text-purple-400",
    dot: "bg-purple-400",
  },
  Defeated: {
    border: "border-red-500/50",
    bg: "bg-red-500/10",
    text: "text-red-400",
    dot: "bg-red-400",
  },
  Canceled: {
    border: "border-slate-500/50",
    bg: "bg-slate-500/10",
    text: "text-slate-400",
    dot: "bg-slate-400",
  },
  Queued: {
    border: "border-blue-500/50",
    bg: "bg-blue-500/10",
    text: "text-blue-400",
    dot: "bg-blue-400",
  },
  Expired: {
    border: "border-orange-500/50",
    bg: "bg-orange-500/10",
    text: "text-orange-400",
    dot: "bg-orange-400",
  },
};

function StatCard({
  label,
  value,
  sublabel,
  accent,
}: {
  label: string;
  value: string;
  sublabel?: string;
  accent?: "cyan" | "purple" | "emerald" | "blue";
}) {
  const accentMap = {
    cyan: {
      border: "border-cyan-500/30",
      glow: "shadow-cyan-500/20",
      text: "text-cyan-400",
      bg: "from-cyan-500/5 to-transparent",
    },
    purple: {
      border: "border-purple-500/30",
      glow: "shadow-purple-500/20",
      text: "text-purple-400",
      bg: "from-purple-500/5 to-transparent",
    },
    emerald: {
      border: "border-emerald-500/30",
      glow: "shadow-emerald-500/20",
      text: "text-emerald-400",
      bg: "from-emerald-500/5 to-transparent",
    },
    blue: {
      border: "border-blue-500/30",
      glow: "shadow-blue-500/20",
      text: "text-blue-400",
      bg: "from-blue-500/5 to-transparent",
    },
  };
  const c = accentMap[accent ?? "cyan"];
  return (
    <div
      className={`relative rounded-xl border ${c.border} bg-gradient-to-b ${c.bg} bg-[#0d0d2b] p-5 shadow-lg ${c.glow}`}
    >
      <p className="text-xs font-medium text-slate-500 uppercase tracking-widest mb-2">
        {label}
      </p>
      <p className={`text-2xl font-bold font-mono ${c.text}`}>{value}</p>
      {sublabel && <p className="text-xs text-slate-600 mt-1">{sublabel}</p>}
    </div>
  );
}

function ProposalCard({ proposalId }: { proposalId: bigint }) {
  const { address, isConnected } = useAccount();
  const { proposal, isLoading } = useProposalData(proposalId);
  const { hasVoted } = useHasVoted(proposalId, address);
  const { castVote, isPending, isConfirming } = useCastVote();
  const [voting, setVoting] = useState<"for" | "against" | null>(null);

  if (isLoading)
    return (
      <div className="rounded-xl border border-slate-800 bg-[#0d0d2b] p-5 animate-pulse h-32" />
    );

  if (!proposal) return null;

  const colors = STATE_COLORS[proposal.state] ?? STATE_COLORS["Pending"];
  const isVotingActive =
    proposal.state === "Active" && isConnected && !hasVoted;
  const isBusy = isPending || isConfirming;

  return (
    <div
      className={`rounded-xl border ${colors.border} bg-[#0d0d2b] p-5 transition-all`}
    >
      <div className="flex justify-between mb-4">
        <span className="text-xs font-mono text-slate-600">
          #{proposalId.toString()}
        </span>
        <span
          className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors.text} ${colors.bg}`}
        >
          {proposal.state}
        </span>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex justify-between text-xs text-slate-500 mb-1">
          <span>
            For:{" "}
            <span className="text-emerald-400 font-mono">
              {Number(proposal.forVotesFormatted).toFixed(2)}
            </span>
          </span>
          <span>
            Against:{" "}
            <span className="text-red-400 font-mono">
              {Number(proposal.againstVotesFormatted).toFixed(2)}
            </span>
          </span>
        </div>
        <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 transition-all duration-500"
            style={{ width: `${proposal.forPercent}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-slate-600">
          <span>{proposal.forPercent.toFixed(1)}% For</span>
          <span>{proposal.againstPercent.toFixed(1)}% Against</span>
        </div>
      </div>

      <p className="text-xs text-slate-600 mb-3">
        Ends block:{" "}
        <span className="font-mono text-slate-400">
          {proposal.endBlock.toString()}
        </span>
      </p>

      {isVotingActive && (
        <div className="flex gap-2">
          <button
            onClick={() => {
              setVoting("for");
              castVote(proposalId, 1);
            }}
            disabled={isBusy}
            className="flex-1 py-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-400 text-xs font-medium hover:bg-emerald-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isBusy && voting === "for" ? "Confirming…" : "✓ Vote For"}
          </button>
          <button
            onClick={() => {
              setVoting("against");
              castVote(proposalId, 0);
            }}
            disabled={isBusy}
            className="flex-1 py-2 rounded-lg border border-red-500/40 bg-red-500/10 text-red-400 text-xs font-medium hover:bg-red-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isBusy && voting === "against" ? "Confirming…" : "✗ Vote Against"}
          </button>
        </div>
      )}

      {hasVoted && (
        <p className="text-xs text-emerald-400 text-center mt-2">
          ✓ You have voted
        </p>
      )}

      {!isConnected && proposal.state === "Active" && (
        <p className="text-xs text-slate-600 text-center mt-2">
          Connect wallet to vote
        </p>
      )}
    </div>
  );
}

function TokenPanel() {
  const { isConnected } = useAccount();
  const {
    name,
    symbol,
    totalSupplyFormatted,
    maxSupplyFormatted,
    balanceFormatted,
    votesFormatted,
    selfDelegated,
  } = useTokenData();
  const { quorumPercent } = useGovernorConstants();
  const { data: blockNumber } = useBlockNumber();
  const { quorum } = useQuorumAtBlock(
    blockNumber ? blockNumber - 1n : undefined,
  );

  return (
    <div className="rounded-xl border border-purple-500/30 bg-[#0d0d2b] p-5">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-cyan-400 flex items-center justify-center text-xs font-bold text-[#0a0a1a]">
          {symbol?.[0] ?? "G"}
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-200">
            {name ?? "Loading…"}
          </p>
          <p className="text-xs text-slate-500">{symbol ?? "—"}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="rounded-lg bg-slate-900 p-2">
          <p className="text-[10px] text-slate-500">Total Supply</p>
          <p className="text-xs font-mono text-slate-200">
            {Number(totalSupplyFormatted).toLocaleString(undefined, {
              maximumFractionDigits: 0,
            })}
          </p>
        </div>
        <div className="rounded-lg bg-slate-900 p-2">
          <p className="text-[10px] text-slate-500">Max Supply</p>
          <p className="text-xs font-mono text-slate-200">
            {Number(maxSupplyFormatted).toLocaleString(undefined, {
              maximumFractionDigits: 0,
            })}
          </p>
        </div>
        <div className="rounded-lg bg-slate-900 p-2">
          <p className="text-[10px] text-slate-500">Quorum %</p>
          <p className="text-xs font-mono text-cyan-400">
            {quorumPercent ?? "—"}%
          </p>
        </div>
        <div className="rounded-lg bg-slate-900 p-2">
          <p className="text-[10px] text-slate-500">Min Votes</p>
          <p className="text-xs font-mono text-cyan-400">
            {quorum ? Number(quorum / BigInt(10 ** 18)).toLocaleString() : "—"}
          </p>
        </div>
      </div>

      {isConnected && (
        <div className="border-t border-slate-800 pt-3 space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-slate-500">Your Balance</span>
            <span className="font-mono text-slate-200">
              {Number(balanceFormatted).toLocaleString(undefined, {
                maximumFractionDigits: 4,
              })}{" "}
              {symbol}
            </span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-slate-500">Voting Power</span>
            <span className="font-mono text-purple-400">
              {Number(votesFormatted).toLocaleString(undefined, {
                maximumFractionDigits: 4,
              })}{" "}
              {symbol}
            </span>
          </div>
          {selfDelegated ? (
            <p className="text-xs text-emerald-400">✓ Voting power active</p>
          ) : (
            <p className="text-xs text-yellow-400">
              ⚠ Delegate to yourself to activate voting power
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default function GovernanceDashboard() {
  const { isConnected } = useAccount();
  const { data: blockNumber } = useBlockNumber();
  const { quorumPercent, votingDelay, votingPeriod, isLoading } =
    useGovernorConstants();

  return (
    <div id="dashboard" className="space-y-8 p-6 text-slate-200">
      <div className="text-center mb-4">
        <p className="text-xs text-slate-600">
          Polygon Amoy Testnet · Block{" "}
          <span className="font-mono text-slate-400">
            {blockNumber?.toString() ?? "…"}
          </span>
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Quorum"
          value={isLoading ? "…" : `${quorumPercent ?? 0}%`}
          sublabel="of total supply"
          accent="cyan"
        />
        <StatCard
          label="Delay"
          value={isLoading ? "…" : `${votingDelay ?? 0} blk`}
          sublabel="blocks after propose"
          accent="purple"
        />
        <StatCard
          label="Period"
          value={isLoading ? "…" : `${votingPeriod ?? 0} blk`}
          sublabel="blocks to vote"
          accent="blue"
        />
        <StatCard
          label="Proposals"
          value={PROPOSAL_IDS.length.toString()}
          sublabel="tracked on-chain"
          accent="emerald"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div id="proposals" className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-300">
              On-Chain Proposals
            </h3>
            <span className="text-xs text-slate-600 font-mono">IDs 1–5</span>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {PROPOSAL_IDS.map((id) => (
              <ProposalCard key={id.toString()} proposalId={id} />
            ))}
          </div>
          {!isConnected && (
            <div className="mt-4 rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4 text-center">
              <p className="text-sm text-cyan-400/70">
                Connect your wallet to vote on active proposals
              </p>
            </div>
          )}
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-300 mb-4">
            Governance Token
          </h3>
          <TokenPanel />
        </div>
      </div>
    </div>
  );
}
