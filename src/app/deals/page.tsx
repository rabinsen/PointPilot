import { FlightCard, HotelCard } from "@/components/deal-cards";
import { flightDeals, hotelDeals } from "@/lib/demo-data";

export default function DealsPage() {
  return (
    <div className="space-y-7">
      <div><p className="text-sm font-bold text-[#2563eb]">DEAL DIRECTORY</p><h1 className="mt-1 text-3xl font-bold">Best deals</h1></div>
      <div className="grid gap-3 md:grid-cols-3">
        {[
          ["Best Overall", "Air Canada · PIT to KTM", "1.82 cpp"],
          ["Fewest Points", "Hyatt · Kathmandu", "30,000 points"],
          ["Best Cash Savings", "United · PIT to KTM", "$1,408"],
        ].map(([title, detail, value]) => (
          <article key={title} className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs font-bold uppercase text-slate-500">{title}</p><p className="mt-2 font-bold">{detail}</p><p className="mt-1 text-sm text-emerald-600">{value}</p></article>
        ))}
      </div>
      <section className="space-y-3"><h2 className="text-xl font-bold">Flight opportunities</h2>{flightDeals.map((deal) => <FlightCard key={deal.id} deal={deal} />)}</section>
      <section className="space-y-3"><h2 className="text-xl font-bold">Hotel opportunities</h2>{hotelDeals.map((deal) => <HotelCard key={deal.id} deal={deal} />)}</section>
    </div>
  );
}
