export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <div><p className="text-sm font-bold text-[#2563eb]">ACCOUNT SETTINGS</p><h1 className="mt-1 text-3xl font-bold">Points & cards</h1></div>
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold">Chase Ultimate Rewards</h2>
          <label className="mt-5 block text-xs font-bold text-slate-500">Available points
            <input type="number" defaultValue="100000" className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 text-base text-slate-900 outline-none" />
          </label>
          <button className="mt-4 rounded-xl bg-[#102a43] px-4 py-3 text-sm font-bold text-white">Save balance</button>
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold">Selected cards</h2>
          <div className="mt-4 space-y-3">
            {["Chase Sapphire Preferred", "Chase Sapphire Reserve"].map((card) => (
              <label key={card} className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-sm font-bold"><input type="checkbox" defaultChecked={card.includes("Reserve")} /> {card}</label>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
