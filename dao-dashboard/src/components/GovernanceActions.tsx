import { useState } from "react";
import { useAccount } from "wagmi";
import { usePropose, useExecuteProposal } from "../hooks/useGovernanceActions";
import { GOVERNOR_ADDRESS } from "../config/contracts";

function NeonInput({
  label,
  value,
  onChange,
  placeholder,
  rows,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  const base =
    "w-full bg-[#080818] border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/70 focus:ring-1 focus:ring-cyan-500/30 transition-all font-mono";
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">
        {label}
      </label>
      {rows ? (
        <textarea
          className={`${base} resize-none`}
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
      ) : (
        <input
          className={base}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
      )}
    </div>
  );
}

function ProposalForm() {
  const { isConnected } = useAccount();
  const { propose, isPending, isConfirming, isSuccess, error, reset } =
    usePropose();
  const [targets, setTargets] = useState("");
  const [values, setValues] = useState("");
  const [calldatas, setCalldatas] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    propose(
      targets.split(",").map((t) => t.trim() as `0x${string}`),
      values.split(",").map((v) => BigInt(v.trim() || "0")),
      calldatas.split(",").map((c) => c.trim() as `0x${string}`),
      description,
    );
  };

  if (isSuccess) {
    return (
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-6 text-center space-y-3">
        <p className="text-emerald-400 font-semibold">✅ Proposal Submitted!</p>
        <p className="text-xs text-slate-500">
          Your proposal is confirmed on-chain and pending the voting delay.
        </p>
        <button
          onClick={() => {
            reset();
            setTargets("");
            setValues("");
            setCalldatas("");
            setDescription("");
          }}
          className="text-xs text-cyan-400 hover:text-cyan-300 underline"
        >
          Submit another
        </button>
      </div>
    );
  }

  const isBusy = isPending || isConfirming;
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-3 text-xs text-yellow-400/80">
        <p className="font-medium mb-1">Requirements</p>
        <p>
          You must hold governance tokens with active voting power to submit
          proposals.
        </p>
      </div>
      <NeonInput
        label="Target Addresses"
        value={targets}
        onChange={setTargets}
        placeholder={GOVERNOR_ADDRESS}
      />
      <NeonInput
        label="Values (wei, comma-separated)"
        value={values}
        onChange={setValues}
        placeholder="0"
      />
      <NeonInput
        label="Calldata (hex, comma-separated)"
        value={calldatas}
        onChange={setCalldatas}
        placeholder="0x"
      />
      <NeonInput
        label="Description"
        value={description}
        onChange={setDescription}
        placeholder="Describe your proposal..."
        rows={4}
      />
      <button
        type="submit"
        disabled={!isConnected || isBusy || !description || !targets}
        className="w-full py-3 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-semibold text-sm hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {!isConnected
          ? "Connect Wallet to Propose"
          : isPending
            ? "Awaiting Signature…"
            : isConfirming
              ? "Confirming On-Chain…"
              : "Submit Proposal"}
      </button>
      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-xs">
          {error.message}
        </div>
      )}
    </form>
  );
}

function ExecuteForm() {
  const { isConnected } = useAccount();
  const { executeProposal, isPending, isConfirming, isSuccess, error, reset } =
    useExecuteProposal();
  const [targets, setTargets] = useState("");
  const [values, setValues] = useState("");
  const [calldatas, setCalldatas] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeProposal(
      targets.split(",").map((t) => t.trim() as `0x${string}`),
      values.split(",").map((v) => BigInt(v.trim() || "0")),
      calldatas.split(",").map((c) => c.trim() as `0x${string}`),
      description,
    );
  };

  if (isSuccess) {
    return (
      <div className="rounded-xl border border-purple-500/30 bg-purple-500/5 p-6 text-center space-y-3">
        <p className="text-purple-400 font-semibold">⚡ Proposal Executed!</p>
        <button
          onClick={reset}
          className="text-xs text-cyan-400 hover:text-cyan-300 underline"
        >
          Execute another
        </button>
      </div>
    );
  }

  const isBusy = isPending || isConfirming;
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-lg border border-blue-500/20 bg-blue-500/5 p-3 text-xs text-blue-400/80">
        <p className="font-medium mb-1">Execution Conditions</p>
        <p>
          Proposal must be in "Succeeded" state. Use the exact same parameters
          as the original proposal.
        </p>
      </div>
      <NeonInput
        label="Target Addresses"
        value={targets}
        onChange={setTargets}
        placeholder={GOVERNOR_ADDRESS}
      />
      <NeonInput
        label="Values (wei, comma-separated)"
        value={values}
        onChange={setValues}
        placeholder="0"
      />
      <NeonInput
        label="Calldata (hex, comma-separated)"
        value={calldatas}
        onChange={setCalldatas}
        placeholder="0x"
      />
      <NeonInput
        label="Original Description"
        value={description}
        onChange={setDescription}
        placeholder="Must match original exactly…"
        rows={3}
      />
      <button
        type="submit"
        disabled={!isConnected || isBusy || !description || !targets}
        className="w-full py-3 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold text-sm hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {!isConnected
          ? "Connect Wallet"
          : isPending
            ? "Awaiting Signature…"
            : isConfirming
              ? "Executing…"
              : "Execute Proposal"}
      </button>
      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-xs">
          {error.message}
        </div>
      )}
    </form>
  );
}

export default function GovernanceActions() {
  const [tab, setTab] = useState<"propose" | "execute">("propose");

  return (
    <div id="actions" className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-purple-500/50 to-transparent" />
        <h3 className="text-xs font-semibold text-purple-400 uppercase tracking-[0.2em]">
          Governance Actions
        </h3>
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-purple-500/50 to-transparent" />
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0d0d2b] overflow-hidden">
        <div className="flex border-b border-slate-800">
          <button
            onClick={() => setTab("propose")}
            className={`flex-1 py-3.5 text-sm font-medium transition-all ${tab === "propose" ? "text-purple-400 border-b-2 border-purple-500 bg-purple-500/5" : "text-slate-500 hover:text-slate-300"}`}
          >
            Submit Proposal
          </button>
          <button
            onClick={() => setTab("execute")}
            className={`flex-1 py-3.5 text-sm font-medium transition-all ${tab === "execute" ? "text-blue-400 border-b-2 border-blue-500 bg-blue-500/5" : "text-slate-500 hover:text-slate-300"}`}
          >
            Execute Proposal
          </button>
        </div>
        <div className="p-6">
          {tab === "propose" ? <ProposalForm /> : <ExecuteForm />}
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0d0d2b] p-5">
        <h4 className="text-sm font-semibold text-slate-300 mb-4">
          Contract Registry
        </h4>
        <div className="space-y-3">
          {[
            {
              label: "Governor",
              addr: "0xecFb39EacB64DB0C3690a97bF79cb6aA0f5dD041",
              color: "text-cyan-400",
            },
            {
              label: "Token",
              addr: "0xe3223D5100499C10fa3A2a3a0126619Dd6274723",
              color: "text-purple-400",
            },
          ].map(({ label, addr, color }) => (
            <div key={label} className="flex items-center gap-3">
              <span className="text-xs text-slate-500 w-16">{label}</span>
              <span className={`text-xs font-mono ${color} truncate flex-1`}>
                {addr}
              </span>
              <button
                onClick={() => navigator.clipboard.writeText(addr)}
                title="Copy"
                className="text-slate-600 hover:text-slate-400 flex-shrink-0"
              >
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <rect
                    x="9"
                    y="9"
                    width="13"
                    height="13"
                    rx="2"
                    strokeWidth={2}
                  />
                  <path
                    d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"
                    strokeWidth={2}
                  />
                </svg>
              </button>
              <a
                href={`https://www.oklink.com/amoy/address/${addr}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-600 hover:text-slate-400 flex-shrink-0"
              >
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                  />
                </svg>
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
