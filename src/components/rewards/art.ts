import { Backpack, Bike, BookOpen, FileCheck, Gift, Laptop, PencilRuler, School, Zap } from "lucide-react";

export const REWARD_ART: Record<string, { Icon: typeof Gift; tint: string }> = {
  gift: { Icon: Gift, tint: "from-rose-tint to-white text-rose-ink" },
  stationery: { Icon: PencilRuler, tint: "from-sky-tint to-white text-[#0d4f86]" },
  bag: { Icon: Backpack, tint: "from-amber-tint to-white text-amber-ink" },
  books: { Icon: BookOpen, tint: "from-lilac to-white text-iris" },
  exam: { Icon: FileCheck, tint: "from-sky-tint to-white text-[#0d4f86]" },
  fee: { Icon: School, tint: "from-[#d3f3e6] to-white text-[#0b7a5b]" },
  bicycle: { Icon: Bike, tint: "from-[#d3f3e6] to-white text-[#0b7a5b]" },
  laptop: { Icon: Laptop, tint: "from-lilac to-white text-iris" },
  ebike: { Icon: Zap, tint: "from-amber-tint to-white text-amber-ink" },
};
