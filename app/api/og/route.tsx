import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

const ARTWORK_HOSTS = [
  "scdn.co",
  "mzstatic.com",
  "dzcdn.net",
  "ytimg.com",
  "ggpht.com",
  "bcbits.com",
  "ssl-images-amazon.com",
  "media-amazon.com",
];

function getArtworkUrl(value: string | null): string | undefined {
  if (!value || value.length > 2048) return undefined;

  try {
    const url = new URL(value);
    const allowedHost = ARTWORK_HOSTS.some(
      (host) => url.hostname === host || url.hostname.endsWith(`.${host}`)
    );

    if (
      url.protocol !== "https:" ||
      (url.port && url.port !== "443") ||
      url.username ||
      url.password ||
      !allowedHost
    ) {
      return undefined;
    }

    return url.toString();
  } catch {
    return undefined;
  }
}

function limitText(value: string | null, fallback: string, limit: number): string {
  const text = value?.trim() || fallback;
  const characters = Array.from(text);
  return characters.length > limit ? `${characters.slice(0, limit - 1).join("")}…` : text;
}

function createImageResponse(
  title: string,
  artist: string,
  description: string,
  image: string | undefined,
  isLight: boolean
) {
  const colors = isLight
    ? {
        background: "#ffffff",
        foreground: "#101713",
        secondary: "#58645d",
        artworkBackground: "#e5efe8",
        border: "rgba(12, 45, 24, 0.1)",
      }
    : {
        background: "#232429",
        foreground: "#ffffff",
        secondary: "#a1a1a6",
        artworkBackground: "#161d18",
        border: "rgba(255,255,255,0.12)",
      };

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "44px 68px",
          background: isLight ? "#e9ecef" : "#191a1f",
          color: colors.foreground,
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            padding: "32px 40px",
            border: `1px solid ${colors.border}`,
            borderLeft: "8px solid #11DD66",
            borderRadius: "12px",
            background: colors.background,
            boxShadow: "0 16px 48px rgba(0,0,0,0.2)",
          }}
        >
          <div
            style={{
              color: colors.secondary,
              fontSize: "20px",
              fontWeight: 600,
              marginBottom: "20px",
            }}
          >
            lant
          </div>
          <div
            style={{
              color: "#4b9cff",
              fontSize: title.length > 38 ? "42px" : "50px",
              fontWeight: 700,
              lineHeight: 1.1,
              marginBottom: "16px",
            }}
          >
            {title}
          </div>
          <div
            style={{
              color: colors.foreground,
              fontSize: "26px",
              lineHeight: 1.3,
              marginBottom: "24px",
            }}
          >
            {description}
          </div>
          <div style={{ display: "flex", alignItems: "center", flex: 1 }}>
            <div
              style={{
                width: "190px",
                height: "190px",
                display: "flex",
                flexShrink: 0,
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
                border: `1px solid ${colors.border}`,
                borderRadius: "12px",
                background: colors.artworkBackground,
                boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
              }}
            >
              {image ? (
                <img
                  src={image}
                  alt=""
                  width="190"
                  height="190"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                <div style={{ color: "#11DD66", fontSize: "46px", fontWeight: 700 }}>
                  lant
                </div>
              )}
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginLeft: "28px",
              }}
            >
              <div
                style={{
                  color: colors.foreground,
                  fontSize: "25px",
                  fontWeight: 600,
                  marginBottom: "12px",
                }}
              >
                {artist || "Share music anywhere"}
              </div>
              <div style={{ display: "flex", alignItems: "center" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "11px 20px",
                    borderRadius: "999px",
                    background: "#11DD66",
                    color: "#07140b",
                    fontSize: "18px",
                    fontWeight: 700,
                  }}
                >
                  Open in lant
                </div>
                <div
                  style={{
                    color: colors.secondary,
                    fontSize: "20px",
                    marginLeft: "18px",
                  }}
                >
                  lant.lol
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: {
        "Cache-Control": "public, max-age=86400, s-maxage=86400",
      },
    }
  );
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const title = limitText(searchParams.get("title"), "Music", 80);
  const artist = limitText(searchParams.get("artist"), "", 60);
  const description = limitText(
    searchParams.get("description"),
    artist
      ? `Listen to ${title} by ${artist} on any platform - Spotify, Apple Music, Deezer, Tidal, YouTube, and more.`
      : "Share music across Spotify, Apple Music, Deezer, Tidal, YouTube, and more.",
    180
  );
  const image = getArtworkUrl(searchParams.get("image"));
  const isLight = searchParams.get("theme") === "light";

  try {
    return createImageResponse(title, artist, description, image, isLight);
  } catch (error) {
    if (image) {
      try {
        return createImageResponse(title, artist, description, undefined, isLight);
      } catch (fallbackError) {
        console.error("Failed to generate Open Graph image:", fallbackError);
        return new Response("Failed to generate image", { status: 500 });
      }
    }

    console.error("Failed to generate Open Graph image:", error);
    return new Response("Failed to generate image", { status: 500 });
  }
}
