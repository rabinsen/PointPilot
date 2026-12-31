import { Bookmark } from "lucide-react";

export default function SavedPage() {
  return (
    <div className="space-y-6">
      <div><p className="text-sm font-bold text-[#2563eb]">YOUR COLLECTION</p><h1 className="mt-1 text-3xl font-bold">Saved deals</h1></div>
      <div className="grid min-h-72 place-items-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
        <div><div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-slate-100 text-slate-500"><Bookmark /></div><h2 className="mt-4 font-bold">No saved deals yet</h2><p className="mt-2 max-w-sm text-sm text-slate-500">Search for flight or hotel opportunities and save the results you want to revisit.</p></div>
      </div>
    </div>
  );
}
