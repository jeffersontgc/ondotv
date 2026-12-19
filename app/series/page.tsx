import type { Metadata } from "next";

import { AppHeader } from "@/app/components/channel-browser/AppHeader";
import { SeriesCatalogView } from "@/app/components/series/SeriesCatalogView";
import { getSeriesCatalog } from "@/app/lib/series-catalog";
import { APP_NAME } from "@/app/utils/constants";

export const metadata: Metadata = {
  title: `Series · ${APP_NAME}`,
  description: "Catálogo de series y episodios disponibles en Ondo.",
};

const SeriesPage = () => {
  const seriesList = getSeriesCatalog();

  return (
    <div className="flex min-h-dvh flex-col">
      <AppHeader />
      <SeriesCatalogView seriesList={seriesList} />
    </div>
  );
};

export default SeriesPage;
