import type { Metadata } from "next";
import { GameInvite } from "@/components/GameInvite";
import { OfflineStatus } from "@/components/OfflineStatus";

export const metadata: Metadata = {
  title: "Play solo or challenge a friend | Popeblack",
  description: "Play Tic-tac-toe or Spot the Scam solo, or invite a friend to a private match in real time.",
  robots: { index: false, follow: true },
};

export default function GamesPage() {
  return (
    <main id="main-content" className="page-layer grid min-h-dvh place-items-center px-5 py-12 text-center">
      <div className="w-full max-w-md">
        <p className="meta-stack">Popeblack</p>
        <h1 className="mt-4 font-['Sora'] text-4xl tracking-tight">Pick a game</h1>
        <GameInvite placement="standalone" />
        <OfflineStatus />
      </div>
    </main>
  );
}
