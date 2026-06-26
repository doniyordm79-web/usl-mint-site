import { useState } from "react";
import { ConnectionProvider, WalletProvider, useWallet } from "@solana/wallet-adapter-react";
import { WalletModalProvider, WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { createUmi } from "@metaplex-foundation/umi-bundle-defaults";
import { mplCandyMachine, mintV2, fetchCandyMachine, fetchCandyGuard } from "@metaplex-foundation/mpl-candy-machine";
import { walletAdapterIdentity } from "@metaplex-foundation/umi-signer-wallet-adapters";
import { publicKey, generateSigner, transactionBuilder } from "@metaplex-foundation/umi";
import { setComputeUnitLimit } from "@metaplex-foundation/mpl-toolbox";
import "@solana/wallet-adapter-react-ui/styles.css";

const CANDY_MACHINE_ID = "tYPWfiD3Y6wStJXG9NrZFMThi1pNECvgZvUMENUsnXt";
const RPC_URL = "https://solana-rpc.publicnode.com";

function MintButton() {
  const wallet = useWallet();
  const [minting, setMinting] = useState(false);
  const [message, setMessage] = useState("");

  const mint = async () => {
    if (!wallet.publicKey) return;
    setMinting(true);
    setMessage("");
    try {
      const umi = createUmi(RPC_URL).use(mplCandyMachine());
      umi.use(walletAdapterIdentity(wallet));
      const cm = await fetchCandyMachine(umi, publicKey(CANDY_MACHINE_ID));
      const cg = await fetchCandyGuard(umi, cm.mintAuthority);
      const nftMint = generateSigner(umi);
      await transactionBuilder()
        .add(setComputeUnitLimit(umi, { units: 800_000 }))
        .add(mintV2(umi, {
          candyMachine: cm.publicKey,
          nftMint,
          collectionMint: cm.collectionMint,
          collectionUpdateAuthority: cm.authority,
          candyGuard: cg.publicKey,
        }))
        .sendAndConfirm(umi);
      setMessage("Muvaffaqiyatli mint qilindi!");
    } catch (e: any) {
      setMessage("Xato: " + e.message);
    }
    setMinting(false);
  };

  return (
    <div style={{ textAlign: "center", marginTop: 40 }}>
      <WalletMultiButton />
      <br /><br />
      <button
        onClick={mint}
        disabled={!wallet.publicKey || minting}
        style={{ padding: "12px 32px", fontSize: 18, cursor: "pointer", background: "#9945FF", color: "white", border: "none", borderRadius: 8 }}
      >
        {minting ? "Minting..." : "Mint USL — 0.2 SOL"}
      </button>
      {message && <p style={{ marginTop: 20, color: message.includes("Xato") ? "red" : "green" }}>{message}</p>}
    </div>
  );
}

export default function Home() {
  return (
    <ConnectionProvider endpoint={RPC_URL}>
      <WalletProvider wallets={[]} autoConnect>
        <WalletModalProvider>
          <div style={{ minHeight: "100vh", background: "#1a1a2e", color: "white", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <h1 style={{ fontSize: 36, marginBottom: 8 }}>🎭 Uzbek Street Legends</h1>
            <p style={{ color: "#aaa", marginBottom: 32 }}>500 ta unikal pixel art NFT — Solana</p>
            <MintButton />
          </div>
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}