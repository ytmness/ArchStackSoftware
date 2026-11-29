import { ImageResponse } from "next/og";

export const runtime = "edge";

export const alt = "ArchStack Software - Arquitectura digital para empresas que escalan";
export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#f7f4ee",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "80px",
          }}
        >
          <div
            style={{
              fontSize: 72,
              fontWeight: 600,
              color: "#161616",
              marginBottom: 24,
              textAlign: "center",
            }}
          >
            Arch<span style={{ color: "#404040" }}>Stack</span> Software
          </div>
          <div
            style={{
              fontSize: 32,
              color: "#6b6559",
              textAlign: "center",
              maxWidth: "800px",
            }}
          >
            Arquitectura digital para empresas que escalan
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
