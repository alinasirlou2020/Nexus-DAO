import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { defineChain } from "viem";
import { RPC_URL } from "./contracts";

export const polygonAmoy = defineChain({
  id: 80002,
  name: "Polygon Amoy",
  nativeCurrency: { name: "MATIC", symbol: "MATIC", decimals: 18 },
  rpcUrls: {
    default: { http: [RPC_URL] },
    public: { http: [RPC_URL] },
  },
  blockExplorers: {
    default: { name: "OKLink", url: "https://www.oklink.com/amoy" },
  },
  testnet: true,
});

export const wagmiConfig = getDefaultConfig({
  appName: "NexusDAO Governance",
  projectId:
    import.meta.env.VITE_WALLETCONNECT_PROJECT_ID ??
    "a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4",
  chains: [polygonAmoy],
  ssr: false,
});
