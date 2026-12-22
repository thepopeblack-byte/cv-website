import { ImageResponse } from "next/og";

export const alt =
  "EvidenceGuard by Kayode Popoola. Adding a checklist changed none of eight cloud renewal decisions.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function ResearchImage() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: "68px 76px",
        background: "linear-gradient(120deg, #0b0d10, #182438)",
        color: "#f3efe7",
      }}
    >
      <div style={{ fontSize: 24, letterSpacing: "0.16em", color: "#9bc2ff" }}>
        INDEPENDENT AI SAFETY RESEARCH
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{ fontSize: 114, fontWeight: 700, letterSpacing: "-0.055em" }}
        >
          EvidenceGuard
        </div>
        <div
          style={{
            fontSize: 44,
            maxWidth: 940,
            marginTop: 20,
            lineHeight: 1.25,
          }}
        >
          Adding a checklist changed none of the eight cloud renewal decisions.
        </div>
      </div>
      <div style={{ fontSize: 28, color: "#d7b56d" }}>
        Kayode Popoola · AI-assisted pilot · 14 December 2026
      </div>
    </div>,
    size,
  );
}
