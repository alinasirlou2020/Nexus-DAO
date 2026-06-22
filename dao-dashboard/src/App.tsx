import Web3Provider from "./components/Web3Provider";
import WalletConnect from "./components/WalletConnect";
import GovernanceDashboard from "./components/GovernanceDashboard";
import GovernanceActions from "./components/GovernanceActions";
import { Toaster } from "sonner";

function Footer() {
  return (
    <footer className="border-t border-slate-800/60 py-8 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-gradient-to-br from-cyan-400 to-purple-600 flex items-center justify-center">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-3.5 h-3.5 text-white"
                stroke="currentColor"
                strokeWidth={2}
              >
                <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5" />
              </svg>
            </div>
            <span className="text-xs text-slate-500">
              NexusDAO · Polygon Amoy Testnet
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-600">
            <a
              href="https://www.oklink.com/amoy/address/0xecFb39EacB64DB0C3690a97bF79cb6aA0f5dD041"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-cyan-400 transition-colors"
            >
              Governor
            </a>
            <span>·</span>
            <a
              href="https://www.oklink.com/amoy/address/0xe3223D5100499C10fa3A2a3a0126619Dd6274723"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-purple-400 transition-colors"
            >
              Token
            </a>
            <span>·</span>
            <a
              href="https://amoy.polygonscan.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-blue-400 transition-colors"
            >
              Explorer
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function AppContent() {
  return (
    <div className="min-h-screen grid-bg scanlines">
      <WalletConnect />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/5 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-xs font-medium text-cyan-400 tracking-wider">
              Governance Protocol Live
            </span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-500 bg-clip-text text-transparent neon-cyan">
              NexusDAO
            </span>
          </h1>
          <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto">
            Decentralized governance on Polygon Amoy. Propose, vote, and execute
            protocol decisions on-chain.
          </p>
        </div>
        <div className="space-y-16">
          <GovernanceDashboard />
          <div className="relative">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-purple-500/50 to-transparent" />
            <div className="pt-10">
              <GovernanceActions />
            </div>
          </div>
        </div>
      </main>
      <Footer />
      <Toaster
        position="bottom-right"
        theme="dark"
        toastOptions={{
          style: {
            background: "#0d0d2b",
            border: "1px solid rgba(0, 245, 255, 0.2)",
            color: "#e2e8f0",
          },
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <Web3Provider>
      <AppContent />
    </Web3Provider>
  );
}
