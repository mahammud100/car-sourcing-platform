import Link from "next/link";
import { brand } from "@/lib/brand";
import { seededListings } from "@/lib/catalog";
import { demoLoginHints } from "@/lib/demo-users";

export default function HomePage() {
  const owner = demoLoginHints().find((hint) => hint.role === "owner");
  const ownerHint = owner ? `${owner.email} / ${owner.password}` : "Demo login";
  return (
    <div className="min-h-screen bg-[#07080a] text-[#eef1f6]">
      <div className="border-b border-[#2a2f3a] px-6 py-2 text-center text-xs text-[#b7e0c4]">
        DEMO · {seededListings.length} simulated listings · no live marketplace connections
      </div>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div>
          <div className="text-xl font-semibold">{brand.name}</div>
          <div className="text-xs text-[#9aa3b2]">{brand.tagline}</div>
        </div>
        <Link href="/login" className="rounded-xl bg-[#3dd68c] px-4 py-2 text-sm font-medium text-[#062214]">
          Open demo desk
        </Link>
      </header>
      <main className="mx-auto grid max-w-6xl gap-10 px-6 py-10 lg:grid-cols-[1.2fr_0.8fr]">
        <section>
          <div className="text-xs uppercase tracking-[0.22em] text-[#3dd68c]">Vehicle sourcing terminal</div>
          <h1 className="mt-3 max-w-3xl text-5xl font-semibold tracking-tight">
            Research, bid discipline, and trading intelligence in one desk.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-[#9aa3b2]">
            Connect auction and classified sources, search across them, run sourcing agents, inspect condition,
            estimate repairs, and calculate a maximum bid before a vehicle ever reaches the workshop.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/login" className="rounded-xl bg-[#3dd68c] px-5 py-3 text-sm font-medium text-[#062214]">
              Sign in with demo login
            </Link>
            <Link href="/login" className="rounded-xl border border-[#2a2f3a] px-5 py-3 text-sm">
              {ownerHint}
            </Link>
          </div>
        </section>
        <section className="panel overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/vehicles/bmw-5.jpg" alt="" className="h-56 w-full object-cover" />
          <div className="space-y-3 p-5 text-sm text-[#9aa3b2]">
            <div className="text-[#eef1f6]">What this demo can do</div>
            <p>Unified search across 14 sample sources, AI agents, MOT sample packs, repair estimates, profit and max-bid maths, watchlists, simulated bidding, dealer P&amp;L, and an assistant that only uses stored figures.</p>
            <p>Official APIs, DVSA MOT, HPI, and MotorCheck stay disconnected until credentials and licences exist.</p>
          </div>
        </section>
      </main>
    </div>
  );
}
