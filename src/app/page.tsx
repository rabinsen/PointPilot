import Link from "next/link";
import { ArrowRight, CreditCard, Gift, Plane, Hotel, Search } from "lucide-react";
import { FlightCard, HotelCard } from "@/components/deal-cards";
import { flightDeals, hotelDeals } from "@/lib/demo-data";

export default function Home() {
  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-bold text-[#2563eb]">POINTPILOT DASHBOARD</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Good morning, Rabin</h1>
          <p className="mt-2 text-sm text-slate-500">Here are the best reward opportunities from your recent searches.</p>
        </div>
        <Link href="/search" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#102a43] px-5 py-3 text-sm font-bold text-white"><Search size={17} /> New search</Link>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Available Chase points", value: "100,000", detail: "Across 2 cards", icon: CreditCard, tone: "bg-[#edf4ff] text-[#2563eb]" },
          { label: "Active transfer bonus", value: "No bonus", detail: "Check partner rates", icon: Gift, tone: "bg-[#fff7ed] text-[#ea580c]" },
          { label: "Recommended flights", value: "3", detail: "Demo opportunities", icon: Plane, tone: "bg-[#ecfdf5] text-[#059669]" },
          { label: "Recommended hotels", value: "2", detail: "Demo opportunities", icon: Hotel, tone: "bg-[#f5f3ff] text-[#7c3aed]" },
        ].map((item) => (
          <article key={item.label} className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-start justify-between">
              <div><p className="text-xs font-bold uppercase tracking-wide text-slate-500">{item.label}</p><p className="mt-3 text-2xl font-bold">{item.value}</p><p className="mt-1 text-xs text-slate-500">{item.detail}</p></div>
              <div className={`grid h-10 w-10 place-items-center rounded-xl ${item.tone}`}><item.icon size={18} /></div>
            </div>
          </article>
        ))}
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <div><h2 className="text-xl font-bold">Recommended flights</h2><p className="mt-1 text-sm text-slate-500">Pittsburgh to Kathmandu · March–May 2027</p></div>
          <Link href="/search" className="hidden items-center gap-1 text-sm font-bold text-[#2563eb] md:flex">View all <ArrowRight size={15} /></Link>
        </div>
        <div className="space-y-3"><FlightCard deal={flightDeals[0]} /><FlightCard deal={flightDeals[1]} /></div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-bold">Hotel opportunities</h2><Link href="/deals" className="flex items-center gap-1 text-sm font-bold text-[#2563eb]">View all <ArrowRight size={15} /></Link></div>
        <div className="space-y-3"><HotelCard deal={hotelDeals[0]} /></div>
      </section>
    </div>
  );
}
