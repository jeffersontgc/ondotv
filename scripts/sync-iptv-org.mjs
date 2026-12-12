/**
 * Descarga la lista pública de iptv-org (https://github.com/iptv-org/api) y genera
 * app/data/iptv-org-channels.json con los streams de los países que usa la app.
 *
 * Uso: npm run sync:channels
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const API_BASE_URL = "https://iptv-org.github.io/api";
const OUTPUT_PATH = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "app", "data", "iptv-org-channels.json");

const TARGET_COUNTRIES = new Set([
  "AR", "BO", "CL", "CO", "CR", "CU", "DO", "EC", "ES", "GQ", "GT",
  "HN", "MX", "NI", "PA", "PE", "PR", "PY", "SV", "UY", "VE",
]);
// De Estados Unidos solo entran las señales en español.
const SPANISH_ONLY_COUNTRIES = new Set(["US"]);
const SPANISH_LANGUAGE_CODE = "spa";
const EXCLUDED_CATEGORY = "xxx";

// Hosts como http://1.2.3.4:8000 suelen ser retransmisiones no autorizadas de canales de pago.
const RAW_IP_HOST_PATTERN = /^https?:\/\/\d{1,3}(\.\d{1,3}){3}(:\d+)?\//;

const fetchJson = async (resource) => {
  const response = await fetch(`${API_BASE_URL}/${resource}.json`);
  if (!response.ok) throw new Error(`iptv-org ${resource}: HTTP ${response.status}`);
  return response.json();
};

const getFeedKey = (channelId, feedId) => `${channelId}@${feedId}`;

const parseQuality = (quality) => Number.parseInt(quality ?? "", 10) || 0;

/** Prefiere HTTPS (no lo bloquea el navegador) y, a igualdad, la mejor calidad. */
const compareStreams = (first, second) =>
  Number(second.url.startsWith("https:")) - Number(first.url.startsWith("https:")) ||
  parseQuality(second.quality) - parseQuality(first.quality);

const buildLogoLookup = (logos) => {
  const logoByKey = new Map();
  for (const logo of logos) {
    if (!logo.in_use) continue;
    const key = logo.feed ? getFeedKey(logo.channel, logo.feed) : logo.channel;
    if (!logoByKey.has(key)) logoByKey.set(key, logo.url);
  }
  return logoByKey;
};

const main = async () => {
  const [channels, streams, feeds, logos, blocklist] = await Promise.all(
    ["channels", "streams", "feeds", "logos", "blocklist"].map(fetchJson),
  );

  const channelById = new Map(channels.map((channel) => [channel.id, channel]));
  const feedByKey = new Map(feeds.map((feed) => [getFeedKey(feed.channel, feed.id), feed]));
  const mainFeedByChannel = new Map(feeds.filter((feed) => feed.is_main).map((feed) => [feed.channel, feed]));
  const blockedChannelIds = new Set(blocklist.map((entry) => entry.channel));
  const logoByKey = buildLogoLookup(logos);

  const isAllowedChannel = (channel) =>
    !channel.is_nsfw &&
    !channel.closed &&
    !blockedChannelIds.has(channel.id) &&
    !channel.categories.includes(EXCLUDED_CATEGORY);

  const isSpanishFeed = (stream) => {
    const feed = stream.feed
      ? feedByKey.get(getFeedKey(stream.channel, stream.feed))
      : mainFeedByChannel.get(stream.channel);
    return Boolean(feed?.languages.includes(SPANISH_LANGUAGE_CODE));
  };

  const bestStreamByFeed = new Map();
  for (const stream of streams) {
    const channel = stream.channel ? channelById.get(stream.channel) : undefined;
    if (!channel || !isAllowedChannel(channel)) continue;
    const isTargetCountry =
      TARGET_COUNTRIES.has(channel.country) ||
      (SPANISH_ONLY_COUNTRIES.has(channel.country) && isSpanishFeed(stream));
    if (!isTargetCountry || stream.referrer || RAW_IP_HOST_PATTERN.test(stream.url)) continue;

    const feedId = stream.feed ?? mainFeedByChannel.get(channel.id)?.id ?? "main";
    const feedKey = getFeedKey(channel.id, feedId);
    const currentBest = bestStreamByFeed.get(feedKey);
    if (!currentBest || compareStreams(stream, currentBest) < 0) bestStreamByFeed.set(feedKey, stream);
  }

  const outputChannels = [...bestStreamByFeed.entries()]
    .map(([feedKey, stream]) => {
      const channel = channelById.get(stream.channel);
      return {
        id: feedKey,
        name: channel.name,
        countryCode: channel.country,
        categories: channel.categories,
        logoUrl: logoByKey.get(feedKey) ?? logoByKey.get(channel.id) ?? null,
        streamUrl: stream.url,
        quality: stream.quality ?? null,
        labels: stream.labels ?? [],
      };
    })
    .sort((first, second) => first.countryCode.localeCompare(second.countryCode) || first.name.localeCompare(second.name));

  await mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await writeFile(
    OUTPUT_PATH,
    `${JSON.stringify({ source: API_BASE_URL, syncedAt: new Date().toISOString(), channels: outputChannels }, null, 1)}\n`,
  );
  console.info(`iptv-org: ${outputChannels.length} canales escritos en ${path.relative(process.cwd(), OUTPUT_PATH)}`);
};

main().catch((error) => {
  console.error("No se pudo sincronizar iptv-org:", error);
  process.exitCode = 1;
});
