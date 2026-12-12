import {
  Baby,
  Church,
  Clapperboard,
  GraduationCap,
  Music,
  Newspaper,
  Sparkles,
  Telescope,
  Trophy,
  Tv,
  type LucideIcon,
} from "lucide-react";

import type { ChannelCategory } from "@/app/types/channel";

export const CATEGORY_ICONS: Record<ChannelCategory, LucideIcon> = {
  news: Newspaper,
  sports: Trophy,
  music: Music,
  religious: Church,
  kids: Baby,
  movies: Clapperboard,
  entertainment: Sparkles,
  documentary: Telescope,
  education: GraduationCap,
  general: Tv,
};

export const ICON_STROKE_WIDTH = 1.5;
