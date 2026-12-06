"use client";

import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { createPublicClient, http } from "viem";
import { mainnet } from "viem/chains";
import { normalize } from "viem/ens";

const DEFAULT_ENS = "send1usdt.eth";
const FALLBACK_ADDRESS = "0x8D504775F7B1B63aFEFe96c3c7495de7E2800346";

const publicClient = createPublicClient({
  chain: mainnet,
  transport: http("https://eth.llamarpc.com"),
});

type AssetOption = "raw" | "usdt-eth" | "usdc-base" | "usdt-polygon";

export default function Home() {
  const [ensName, setEnsName] = useState(DEFAULT_ENS);
  const [resolvedAddress, setResolvedAddress] = useState(FALLBACK_ADDRESS);
  const [resolving, setResolving] = useState(false);
  const [resolveError, setResolveError] = useState<string | null>(null);
  const [selectedAsset, setSelectedAsset] = useState<AssetOption>("raw");
  const [copiedField, setCopiedField] = useState<"ens" | "address" | null>(null);

  useEffect(() => {
    const trimmed = ensName.trim();
    if (!trimmed.endsWith(".eth")) {
      setResolveError("Entrez un nom ENS valide (ex: send1usdt.eth)");
      return;
    }

    let cancelled = false;
    setResolving(true);
    setResolveError(null);

    publicClient
      .getEnsAddress({ name: normalize(trimmed) })
      .then((address) => {
        if (cancelled) return;
        if (address) {
          setResolvedAddress(address);
        } else {
          setResolveError("Aucune adresse ETH liée à cet ENS.");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setResolveError("Impossible de résoudre cet ENS pour le moment.");
        }
      })
      .finally(() => {
        if (!cancelled) setResolving(false);
      });

    return () => {
      cancelled = true;
    };
  }, [ensName]);

  const qrValue = (() => {
    switch (selectedAsset) {
      case "usdt-eth":
        return `ethereum:0xdAC17F958D2ee523a2206206994597C13D831ec7@1/transfer?address=${resolvedAddress}&uint256=1000000`;
      case "usdc-base":
        return `ethereum:0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913@8453/transfer?address=${resolvedAddress}&uint256=1000000`;
      case "usdt-polygon":
        return `ethereum:0xc2132D05D31c914a87C6611C10748AEb04B58e8F@137/transfer?address=${resolvedAddress}&uint256=1000000`;
      case "raw":
      default:
        return resolvedAddress;
    }
  })();

  const handleCopy = async (value: string, field: "ens" | "address") => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-6 flex flex-col items-center">
        <h1 className="text-2xl font-bold text-slate-900 text-center">
          Envoyer des cryptos via ENS
        </h1>
        <p className="text-sm text-slate-500 text-center mt-1">
          Compatible Coinbase Wallet, MetaMask, Kraken Wallet, Trust Wallet
        </p>

        <div className="w-full mt-5">
          <label
            htmlFor="ens-input"
            className="block text-xs font-medium text-slate-600 mb-1"
          >
            Nom ENS
          </label>
          <input
            id="ens-input"
            type="text"
            value={ensName}
            onChange={(e) => setEnsName(e.target.value)}
            placeholder="send1usdt.eth"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
          />
          {resolving && (
            <p className="text-xs text-blue-600 mt-1">Résolution ENS en cours...</p>
          )}
          {resolveError && (
            <p className="text-xs text-amber-600 mt-1">{resolveError}</p>
          )}
        </div>

        <div className="mt-4 flex flex-wrap justify-center gap-1.5">
          {[
            { id: "raw", label: "Adresse libre" },
            { id: "usdt-eth", label: "1 USDT (ETH)" },
            { id: "usdc-base", label: "1 USDC (Base)" },
            { id: "usdt-polygon", label: "1 USDT (Polygon)" },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSelectedAsset(opt.id as AssetOption)}
              className={`text-xs px-2.5 py-1.5 rounded-md border transition-colors ${
                selectedAsset === opt.id
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="mt-5 p-3 bg-white border border-slate-200 rounded-xl">
          <QRCodeSVG value={qrValue} size={210} level="M" includeMargin />
        </div>

        <div className="mt-4 w-full space-y-2">
          <div className="flex items-center justify-between gap-2 bg-blue-50 px-3 py-2 rounded-lg">
            <span className="font-mono text-sm font-medium text-blue-700 truncate">
              {ensName}
            </span>
            <button
              type="button"
              onClick={() => handleCopy(ensName, "ens")}
              className="text-xs px-2.5 py-1 rounded bg-white border border-blue-200 text-blue-700 hover:bg-blue-100 shrink-0"
            >
              {copiedField === "ens" ? "Copié !" : "Copier ENS"}
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 bg-slate-100 px-3 py-2 rounded-lg">
            <span className="font-mono text-xs text-slate-600 truncate">
              {resolvedAddress}
            </span>
            <button
              type="button"
              onClick={() => handleCopy(resolvedAddress, "address")}
              className="text-xs px-2.5 py-1 rounded bg-white border border-slate-300 text-slate-700 hover:bg-slate-200 shrink-0"
            >
              {copiedField === "address" ? "Copié !" : "Copier 0x"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
