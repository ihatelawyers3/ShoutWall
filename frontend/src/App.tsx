import { useState, useEffect } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { formatDistanceToNow, shortAddr } from "./utils";

const ADDR = import.meta.env.VITE_CONTRACT_ADDRESS as `0x${string}`;
const ABI = [
  { name: "shout", type: "function", stateMutability: "nonpayable", inputs: [{ name: "message", type: "string" }, { name: "color", type: "string" }], outputs: [{ name: "", type: "uint256" }] },
  { name: "like", type: "function", stateMutability: "nonpayable", inputs: [{ name: "id", type: "uint256" }], outputs: [] },
  { name: "getRecent", type: "function", stateMutability: "view", inputs: [{ name: "count", type: "uint256" }], outputs: [{ name: "", type: "tuple[]", components: [{ name: "shouter", type: "address" }, { name: "message", type: "string" }, { name: "color", type: "string" }, { name: "likes", type: "uint256" }, { name: "createdAt", type: "uint256" }] }] },
  { name: "totalShouts", type: "function", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
] as const;

const ACCENT = "#f472b6";
const COLORS = ["#f472b6", "#a78bfa", "#60a5fa", "#4ade80", "#fbbf24", "#fb923c", "#38bdf8", "#e879f9"];

export default function App() {
  const { address } = useAccount();
  const [message, setMessage] = useState("");
  const [color, setColor] = useState(COLORS[0]);
  const [txHash, setTxHash] = useState<`0x${string}` | undefined>();

  const { writeContract, isPending } = useWriteContract();
  const { isSuccess } = useWaitForTransactionReceipt({ hash: txHash });
  const { data: total, refetch } = useReadContract({ address: ADDR, abi: ABI, functionName: "totalShouts" });
  const { data: recent, refetch: refetchRecent } = useReadContract({ address: ADDR, abi: ABI, functionName: "getRecent", args: [BigInt(20)] });

  useEffect(() => { if (isSuccess) { refetch(); refetchRecent(); setMessage(""); setTxHash(undefined); } }, [isSuccess]);

  const shouts = (recent as any[]) ?? [];

  return (
    <div style={{ minHeight: "100vh", background: "#080b14" }}>
      <div style={{ maxWidth: 600, margin: "0 auto", padding: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div>
            <div style={{ fontSize: 22, fontWeight: 700, color: ACCENT }}>📣 ShoutWall</div>
            <div style={{ fontSize: 12, color: "#64748b" }}>{total?.toString() ?? "0"} shouts on the wall</div>
          </div>
          <ConnectButton />
        </div>

        {address && (
          <div style={{ background: "#1e293b", borderRadius: 12, padding: 16, marginBottom: 20 }}>
            <textarea value={message} onChange={e => setMessage(e.target.value.slice(0, 280))} placeholder="What do you want to shout to the world?" rows={2} style={{ width: "100%", background: "#0f172a", border: "1px solid #334155", borderRadius: 8, padding: "10px 12px", color: "#e2e8f0", fontSize: 14, resize: "none", boxSizing: "border-box", marginBottom: 10 }} />
            <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "space-between" }}>
              <div style={{ display: "flex", gap: 6 }}>
                {COLORS.map(c => (
                  <button key={c} onClick={() => setColor(c)} style={{ width: 24, height: 24, borderRadius: "50%", background: c, border: color === c ? "3px solid #fff" : "2px solid transparent", cursor: "pointer" }} />
                ))}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 11, color: "#475569" }}>{message.length}/280</span>
                <button onClick={() => writeContract({ address: ADDR, abi: ABI, functionName: "shout", args: [message, color] }, { onSuccess: h => setTxHash(h) })} disabled={!message || isPending} style={{ padding: "7px 18px", background: message ? ACCENT : "#334155", color: "#fff", border: "none", borderRadius: 8, cursor: message ? "pointer" : "not-allowed", fontWeight: 700, fontSize: 13 }}>
                  {isPending ? "..." : "📣 Shout!"}
                </button>
              </div>
            </div>
          </div>
        )}

        <div>
          {shouts.map((s: any, i: number) => (
            <div key={i} style={{ background: "#1e293b", borderRadius: 10, padding: "14px 16px", marginBottom: 10, borderLeft: `3px solid ${s.color}` }}>
              <div style={{ fontSize: 15, color: "#e2e8f0", marginBottom: 8, lineHeight: 1.5 }}>{s.message}</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 11, color: "#475569" }}>by {shortAddr(s.shouter)} • {formatDistanceToNow(Number(s.createdAt))}</span>
                <button onClick={() => writeContract({ address: ADDR, abi: ABI, functionName: "like", args: [BigInt(Number(total ?? 0) - 1 - i)] }, { onSuccess: h => setTxHash(h) })} style={{ fontSize: 12, background: "none", border: "none", color: "#64748b", cursor: "pointer" }}>
                  ❤️ {s.likes.toString()}
                </button>
              </div>
            </div>
          ))}
          {shouts.length === 0 && <div style={{ textAlign: "center", color: "#64748b", padding: 40 }}>The wall is empty. Be the first to shout!</div>}
        </div>
      </div>
    </div>
  );
}
