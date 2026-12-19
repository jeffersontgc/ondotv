import { NextResponse } from "next/server";

const VIDEO_ID_REGEX = /^\d+$/;
const DATA_OPTIONS_REGEX = /data-options="([^"]+)"/;
const DEFAULT_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

interface OkRuVideoItem {
  name?: string;
  url?: string;
}

interface OkRuMetadata {
  videos?: OkRuVideoItem[];
  hlsManifestUrl?: string;
  movie?: {
    duration?: number;
  };
}

interface OkRuDataOptions {
  flashvars?: {
    metadata?: string | OkRuMetadata;
  };
}

const decodeHtmlEntities = (value: string): string =>
  value.replace(/&quot;/g, '"').replace(/&amp;/g, "&");

export const GET = async (request: Request) => {
  const { searchParams } = new URL(request.url);
  const videoId = searchParams.get("videoId") ?? "";

  if (!VIDEO_ID_REGEX.test(videoId)) {
    return NextResponse.json({ error: "Identificador de video inválido" }, { status: 400 });
  }

  try {
    const userAgent = request.headers.get("user-agent") || DEFAULT_USER_AGENT;
    const response = await fetch(`https://ok.ru/videoembed/${videoId}`, {
      headers: {
        "User-Agent": userAgent,
        Accept: "text/html,application/xhtml+xml",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json({ error: "No se pudo obtener el stream del video" }, { status: 502 });
    }

    const html = await response.text();
    const match = DATA_OPTIONS_REGEX.exec(html);

    if (!match) {
      return NextResponse.json({ error: "Stream no disponible para este capítulo" }, { status: 404 });
    }

    const options = JSON.parse(decodeHtmlEntities(match[1])) as OkRuDataOptions;
    const rawMetadata = options.flashvars?.metadata;
    const metadata: OkRuMetadata =
      typeof rawMetadata === "string" ? (JSON.parse(rawMetadata) as OkRuMetadata) : (rawMetadata ?? {});

    const videos = (metadata.videos ?? [])
      .filter((item): item is { name: string; url: string } => Boolean(item.name && item.url))
      .map((item) => ({ name: item.name, url: item.url }));

    if (videos.length === 0 && !metadata.hlsManifestUrl) {
      return NextResponse.json({ error: "No se encontraron calidades reproducibles" }, { status: 404 });
    }

    return NextResponse.json(
      {
        videos,
        hlsUrl: metadata.hlsManifestUrl ?? null,
        duration: metadata.movie?.duration ?? null,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch {
    return NextResponse.json({ error: "Error al procesar el video" }, { status: 500 });
  }
};
