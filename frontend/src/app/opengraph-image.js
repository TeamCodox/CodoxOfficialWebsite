import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Codox — Digital Experiences, Web Development & Brand Identity";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const logoBuffer = await readFile(join(process.cwd(), "src/assets/logo.png"));
  const logoSrc = `data:image/png;base64,${logoBuffer.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#050507",
          backgroundImage:
            "radial-gradient(circle at 50% 42%, rgba(173, 198, 255, 0.22) 0%, rgba(10, 14, 24, 0.45) 42%, rgba(5, 5, 7, 1) 75%)",
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "28px 44px",
            borderRadius: "36px",
            border: "1px solid rgba(255, 255, 255, 0.12)",
            backgroundColor: "rgba(255, 255, 255, 0.03)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoSrc}
            alt="Codox"
            width={240}
            height={240}
            style={{
              objectFit: "contain",
            }}
          />
        </div>
        <div
          style={{
            marginTop: 32,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
          }}
        >
          <div
            style={{
              fontSize: 44,
              fontWeight: 700,
              letterSpacing: "-0.03em",
              color: "#ffffff",
            }}
          >
            Codox
          </div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 400,
              color: "#adc6ff",
              letterSpacing: "0.02em",
            }}
          >
            Digital Experiences • Web & Mobile • Brand Identity
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
