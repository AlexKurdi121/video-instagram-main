import axios from "axios";
import { NextResponse } from "next/server";
import { instagramGetUrl } from "instagram-url-direct";

export const dynamic = "force-dynamic";

function getPlatform(link: string) {
  if (link.includes("instagram.com")) return "instagram";
  if (link.includes("tiktok.com")) return "tiktok";
  return null;
}

export async function POST(request: Request) {
  const { link } = await request.json();
  const platform = getPlatform(link);

  if (!platform)
    return new NextResponse("Unsupported platform", { status: 400 });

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

    if (!videoUrl)
      return new NextResponse("Video not found", { status: 404 });

    const response = await axios.get(videoUrl, { responseType: "arraybuffer" });

    return new NextResponse(response.data, {
      headers: {
        "Content-Type": "video/mp4",
        "Content-Disposition": `attachment; filename=${platform}-video.mp4`,
      },
    });

  } catch {
    return new NextResponse("Failed to download video", { status: 500 });
  }
}
