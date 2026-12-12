import { ChannelBrowser } from "@/app/components/channel-browser/ChannelBrowser";
import { getChannelCatalog } from "@/app/lib/channel-catalog";

// Server Component: el catálogo (≈1 MB de TS) se normaliza en el build y nunca llega al bundle del cliente.
const HomePage = () => {
  const { channels, countries } = getChannelCatalog();
  return <ChannelBrowser channels={channels} countries={countries} />;
};

export default HomePage;
