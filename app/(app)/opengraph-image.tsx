import { ImageResponse } from "next/og";

export const alt = "Athéna Moreau - Product Designer UX/UI";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "64px 72px",
        backgroundColor: "#17181b",
        backgroundImage:
          "radial-gradient(circle at 85% 20%, rgba(155, 107, 255, 0.22), transparent 48%), radial-gradient(circle at 18% 88%, rgba(61, 220, 151, 0.16), transparent 46%)",
        color: "#f8f9fa",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          fontSize: "22px",
          color: "#3ddc97",
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          fontWeight: 600,
        }}
      >
        <span
          style={{
            width: "10px",
            height: "10px",
            borderRadius: "9999px",
            backgroundColor: "#3ddc97",
          }}
        />
        <span>Portfolio</span>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "18px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: "24px",
            fontSize: "88px",
            lineHeight: 1,
            fontWeight: 700,
            letterSpacing: "-0.03em",
          }}
        >
          <span>Athéna</span>
          <span style={{ color: "#9b6bff" }}>MOREAU</span>
        </div>
        <div
          style={{
            display: "flex",
            fontSize: "34px",
            color: "#dadce0",
            fontWeight: 300,
          }}
        >
          Product Designer UX/UI
        </div>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderTop: "1px solid #282a2d",
          paddingTop: "24px",
          fontSize: "22px",
          color: "#9aa0a6",
        }}
      >
        <span>Paris, France</span>
        <span style={{ color: "#dadce0" }}>graine2pain.fr</span>
      </div>
    </div>,
    size,
  );
}
