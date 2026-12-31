import { ExternalLink, Plane, Hotel, ShieldCheck } from "lucide-react";
import { FlightDeal, HotelDeal } from "@/lib/types";

export function StatusBadge({ status }: { status: "verified" | "estimated" }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${status === "verified" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
      {status === "verified" ? <ShieldCheck size={13} /> : null}
      {status === "verified" ? "Verified availability" : "Demo / estimated"}
    </span>
  );
}

export function FlightCard({ deal }: { deal: FlightDeal }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_8px_30px_rgba(15,23,42,.04)]">
      <div className="flex flex-col gap-5 p-5 md:flex-row md:items-center">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#edf4ff] text-[#2563eb]"><Plane size={22} /></div>
        <div className="min-w-[180px] flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <h3 className="font-bold">{deal.airline}</h3>
            <StatusBadge status={deal.status} />
          </div>
          <div className="flex items-center gap-3">
            <div><div className="text-2xl font-bold">{deal.origin}</div><div className="text-xs text-slate-500">{deal.departureTime}</div></div>
            <div className="min-w-16 flex-1 border-t border-dashed border-slate-300 text-center text-xs text-slate-400">{deal.stops === 0 ? "Nonstop" : `${deal.stops} stop`}</div>
            <div><div className="text-2xl font-bold">{deal.destination}</div><div className="text-xs text-slate-500">{deal.arrivalTime}</div></div>
          </div>
          <p className="mt-2 text-xs text-slate-500">{deal.departureDate} · {deal.duration} · {deal.cabin}</p>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-slate-100 pt-4 md:w-[300px] md:border-l md:border-t-0 md:pl-6 md:pt-0">
          <div><div className="text-xs text-slate-500">Transfer partner</div><div className="mt-1 text-sm font-bold">{deal.partner}</div></div>
          <div><div className="text-xs text-slate-500">Award price</div><div className="mt-1 text-sm font-bold">{deal.awardPoints.toLocaleString()} mi</div></div>
          <div><div className="text-xs text-slate-500">Chase points</div><div className="mt-1 text-lg font-bold text-[#2563eb]">{deal.chasePoints.toLocaleString()}</div></div>
          <div><div className="text-xs text-slate-500">Cash value</div><div className="mt-1 text-sm font-bold">${deal.cashPrice.toLocaleString()}</div></div>
        </div>
        <div className="flex shrink-0 items-center justify-between gap-4 border-t border-slate-100 pt-4 md:w-[150px] md:flex-col md:border-l md:border-t-0 md:pl-5 md:pt-0 md:text-right">
          <div><div className="text-xs text-slate-500">Redemption</div><div className="text-xl font-bold text-emerald-600">{deal.cpp.toFixed(2)} cpp</div><div className="text-xs font-bold text-slate-500">{deal.valuation}</div></div>
          <a href={deal.bookingUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-[#102a43] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#173f63]">
            View options <ExternalLink size={15} />
          </a>
        </div>
      </div>
      <div className="flex justify-between border-t border-slate-100 bg-slate-50 px-5 py-2 text-xs text-slate-500">
        <span>Taxes and fees: ${deal.taxes}</span><span>Last checked: Dec 31, 2026</span>
      </div>
    </article>
  );
}

export function HotelCard({ deal }: { deal: HotelDeal }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_8px_30px_rgba(15,23,42,.04)]">
      <div className="flex flex-col gap-5 p-5 md:flex-row md:items-center">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#edf4ff] text-[#2563eb]"><Hotel size={22} /></div>
        <div className="min-w-[200px] flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2"><h3 className="font-bold">{deal.name}</h3><StatusBadge status={deal.status} /></div>
          <div className="text-sm text-slate-600">{deal.city} · Category {deal.category}</div>
          <p className="mt-2 text-xs text-slate-500">{deal.checkIn} to {deal.checkOut} · {deal.nights} nights · {deal.roomType}</p>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-3 md:w-[300px]">
          <div><div className="text-xs text-slate-500">Transfer partner</div><div className="mt-1 text-sm font-bold">{deal.partner}</div></div>
          <div><div className="text-xs text-slate-500">Hotel points</div><div className="mt-1 text-sm font-bold">{deal.awardPoints.toLocaleString()}</div></div>
          <div><div className="text-xs text-slate-500">Chase points</div><div className="mt-1 text-lg font-bold text-[#2563eb]">{deal.chasePoints.toLocaleString()}</div></div>
          <div><div className="text-xs text-slate-500">Cash value</div><div className="mt-1 text-sm font-bold">${deal.cashPrice.toLocaleString()}</div></div>
        </div>
        <div className="flex shrink-0 items-center justify-between gap-4 md:w-[150px] md:flex-col md:text-right">
          <div><div className="text-xs text-slate-500">Redemption</div><div className="text-xl font-bold text-emerald-600">{deal.cpp.toFixed(2)} cpp</div></div>
          <a href={deal.bookingUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-[#102a43] px-4 py-3 text-sm font-bold text-white">View options <ExternalLink size={15} /></a>
        </div>
      </div>
    </article>
  );
}
