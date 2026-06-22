import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";
import { useState } from "react";

export default function WalletConnect() {
  const { isConnected } = useAccount();
  const [open, setOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-cyan-500/20 bg-[#0a0a1a]/90 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-400 to-purple-600 flex items-center justify-center">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="w-5 h-5 text-white"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5" />
                  <line x1="12" y1="22" x2="12" y2="15.5" />
                  <polyline points="22 8.5 12 15.5 2 8.5" />
                </svg>
              </div>
              <div className="absolute inset-0 rounded-lg bg-cyan-400/30 blur-md -z-10" />
            </div>
            <div>
              <span className="text-lg font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                NexusDAO
              </span>
              <p className="text-xs text-cyan-500/70 -mt-0.5 hidden sm:block">
                Polygon Amoy Testnet
              </p>
            </div>
          </div>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            <a
              href="#dashboard"
              className="text-sm text-slate-400 hover:text-cyan-400 transition-colors"
            >
              Dashboard
            </a>
            <a
              href="#proposals"
              className="text-sm text-slate-400 hover:text-cyan-400 transition-colors"
            >
              Proposals
            </a>
            <a
              href="#actions"
              className="text-sm text-slate-400 hover:text-cyan-400 transition-colors"
            >
              Actions
            </a>
            {isConnected && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs text-emerald-400">Live</span>
              </div>
            )}
          </div>

          {/* Wallet + hamburger */}
          <div className="flex items-center gap-3">
            <ConnectButton
              chainStatus="icon"
              showBalance={false}
              accountStatus={{ smallScreen: "avatar", largeScreen: "full" }}
            />
            <button
              className="md:hidden text-slate-400 hover:text-cyan-400"
              onClick={() => setOpen(!open)}
            >
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d={open ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"}
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-cyan-500/20 bg-[#0a0a1a]/95 px-4 py-4 space-y-3">
          <a
            href="#dashboard"
            onClick={() => setOpen(false)}
            className="block text-sm text-slate-400 hover:text-cyan-400 py-2"
          >
            Dashboard
          </a>
          <a
            href="#proposals"
            onClick={() => setOpen(false)}
            className="block text-sm text-slate-400 hover:text-cyan-400 py-2"
          >
            Proposals
          </a>
          <a
            href="#actions"
            onClick={() => setOpen(false)}
            className="block text-sm text-slate-400 hover:text-cyan-400 py-2"
          >
            Actions
          </a>
        </div>
      )}
    </nav>
  );
}
