import { NextResponse } from "next/server";
import axios from "axios";
import { instagramGetUrl } from "instagram-url-direct";

function getPlatform(link: string) {
  if (link.includes("instagram.com")) return "instagram";
  if (link.includes("tiktok.com")) return "tiktok";
  return null;
}

export async function POST(request: Request) {
  const { link } = await request.json();
  if (!link) return NextResponse.json({ error: "No link provided" }, { status: 400 });

  const platform = getPlatform(link);
  if (!platform) return NextResponse.json({ error: "Unsupported platform" }, { status: 400 });

  try {
    let videoUrl;

    if (platform === "instagram") {
      const data = await instagramGetUrl(link);
      videoUrl = data.url_list?.[0];
    }

    if (platform === "tiktok") {
      const r = await axios.get(
        `https://www.tikwm.com/api/?url=${encodeURIComponent(link)}`
      );
      videoUrl = r.data.data.play;
    }

    if (!videoUrl) return NextResponse.json({ error: "Video not found" }, { status: 404 });

    return NextResponse.json({ videoUrl });

  } catch {
    return NextResponse.json({ error: "Failed to fetch video" }, { status: 500 });
  }
}
