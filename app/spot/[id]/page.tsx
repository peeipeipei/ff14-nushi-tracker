import type { Metadata } from "next";
import spotFishData from "@/data/spot_fish.json";
import type { SpotEntry } from "@/lib/types";
import SpotView from "@/components/SpotView";

const spots = spotFishData as unknown as Record<string, SpotEntry>;

/** 301 箇所すべてを静的生成し、検索エンジンが個別に拾えるようにする */
export function generateStaticParams() {
  return Object.keys(spots).map((id) => ({ id }));
}

export function generateMetadata({
  params,
}: {
  params: { id: string };
}): Metadata {
  const entry = spots[params.id];
  if (!entry) {
    return { title: "釣り場", robots: { index: false, follow: true } };
  }
  const zone = entry.zoneNameJa ?? "";
  const fishCount = entry.fish.length;
  const nushi = entry.fish.filter((f) => f.bigFish).map((f) => f.nameJa).filter(Boolean);
  const baits = Array.from(
    new Set(entry.fish.map((f) => f.bait?.ja).filter(Boolean))
  ) as string[];

  const title = `${entry.spotNameJa}の釣り場`;
  const description =
    `FFXIV「${entry.spotNameJa}」${zone ? `(${zone})` : ""}で釣れる魚${fishCount}種と釣り餌${baits.length}種。` +
    (nushi.length > 0 ? `ヌシは${nushi.slice(0, 3).join("・")}。` : "") +
    `時間帯・天候の条件、アタリの強さ、オススメ転移先をまとめています。`;

  return {
    title,
    description,
    alternates: { canonical: `/spot/${params.id}` },
    openGraph: {
      title: `${title} | FFXIV 太公望への道`,
      description,
      url: `/spot/${params.id}`,
    },
  };
}

export default function SpotDetailPage({ params }: { params: { id: string } }) {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <SpotView spotId={params.id} />
    </main>
  );
}
