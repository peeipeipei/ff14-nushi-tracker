import Link from "next/link";
import type { Metadata } from "next";
import spotFishData from "@/data/spot_fish.json";
import type { SpotEntry } from "@/lib/types";
import SiteFooter from "@/components/SiteFooter";

const spots = spotFishData as unknown as Record<string, SpotEntry>;

const SPOT_COUNT = Object.keys(spots).length;

export const metadata: Metadata = {
  title: "釣り場一覧",
  description:
    `FFXIV の釣り場${SPOT_COUNT}箇所の一覧。各釣り場で釣れる魚とヌシ、必要な釣り餌、時間帯・天候の条件、オススメ転移先(最寄りエーテライト)を地域別にまとめています。`,
  alternates: { canonical: "/spot" },
  openGraph: {
    title: "釣り場一覧 | FFXIV 太公望への道",
    description: `FFXIV の釣り場${SPOT_COUNT}箇所を地域別に一覧。釣れる魚・餌・条件・転移先が分かります。`,
    url: "/spot",
  },
};

/** ゾーン(地域)ごとに釣り場をまとめる */
function byZone() {
  const m = new Map<string, { id: string; entry: SpotEntry }[]>();
  for (const [id, entry] of Object.entries(spots)) {
    const zone = entry.zoneNameJa ?? "その他";
    if (!m.has(zone)) m.set(zone, []);
    m.get(zone)!.push({ id, entry });
  }
  Array.from(m.values()).forEach((list) => {
    list.sort((a, b) => a.entry.spotNameJa.localeCompare(b.entry.spotNameJa, "ja"));
  });
  // ヌシが多い地域を上に
  return Array.from(m.entries())
    .map(([zone, list]) => ({
      zone,
      list,
      nushi: list.reduce(
        (n, x) => n + x.entry.fish.filter((f) => f.bigFish).length,
        0
      ),
    }))
    .sort((a, b) => b.nushi - a.nushi || a.zone.localeCompare(b.zone, "ja"));
}

export default function SpotIndexPage() {
  const zones = byZone();
  const totalNushi = Object.values(spots).reduce(
    (n, e) => n + e.fish.filter((f) => f.bigFish).length,
    0
  );

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <header className="mb-6">
        <div className="mb-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <Link href="/" className="text-moonlight-dim underline hover:text-moonlight">
            ← トラッカーに戻る
          </Link>
          <Link href="/bait" className="text-moonlight-dim underline hover:text-moonlight">
            🎣 餌別
          </Link>
        </div>
        <h1 className="font-display text-3xl font-bold text-moonlight">
          釣り場<span className="text-hookgold">一覧</span>
        </h1>
        <p className="mt-1 text-sm text-moonlight-dim">
          全{SPOT_COUNT}箇所 ・ ヌシがいる釣り場の魚{totalNushi}種 ・ 地域別
        </p>
      </header>

      <p className="mb-5 text-xs leading-relaxed text-moonlight-faint">
        釣り場を選ぶと、そこで釣れる魚と釣り餌、時間帯・天候の条件、アタリの強さ、
        オススメ転移先（最寄りエーテライト）が表示されます。
        <span className="text-hookgold">金色</span>の数字はその釣り場にいるヌシの数です。
      </p>

      <div className="space-y-5">
        {zones.map(({ zone, list, nushi }) => (
          <section
            key={zone}
            className="overflow-hidden rounded-xl border border-abyss-700 bg-abyss-900/70 shadow-deep"
          >
            <div className="flex items-center gap-2 border-b border-abyss-700 bg-abyss-800 px-4 py-2">
              <h2 className="font-display text-moonlight">{zone}</h2>
              <span className="ml-auto text-xs text-moonlight-faint">
                {list.length}箇所
                {nushi > 0 && (
                  <>
                    {" ・ ヌシ "}
                    <span className="text-hookgold">{nushi}</span>
                  </>
                )}
              </span>
            </div>
            <ul className="grid grid-cols-1 gap-x-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.map(({ id, entry }) => {
                const n = entry.fish.filter((f) => f.bigFish).length;
                return (
                  <li key={id} className="border-b border-abyss-700/40">
                    <Link
                      href={`/spot/${id}`}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-moonlight transition-colors hover:bg-abyss-800 hover:text-hookgold-bright"
                    >
                      <span className="min-w-0 flex-1 truncate">
                        {entry.spotNameJa}
                      </span>
                      <span className="shrink-0 text-xs text-moonlight-faint">
                        魚{entry.fish.length}
                      </span>
                      {n > 0 && (
                        <span className="shrink-0 rounded border border-hookgold-deep px-1 text-[10px] text-hookgold">
                          ヌシ{n}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      <SiteFooter />
    </main>
  );
}
