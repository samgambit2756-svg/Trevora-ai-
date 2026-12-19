import { useMemo, useState } from 'react';
import { FREE_TIER_REALITIES, ROADMAP_PHASES } from '../data/trevoraData';

function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function RoadmapPage() {
  // Interactive illustrative economics planner (explicitly NOT actual company financials)
  const [subscribers, setSubscribers] = useState(200);
  const [subPrice, setSubPrice] = useState(499);
  const [apiClients, setApiClients] = useState(10);
  const [apiSpend, setApiSpend] = useState(2500);
  const [monthlyCosts, setMonthlyCosts] = useState(65000);
  const [multiple, setMultiple] = useState(4);

  const economics = useMemo(() => {
    const monthlyRevenue = subscribers * subPrice + apiClients * apiSpend;
    const annualRevenue = monthlyRevenue * 12;
    const monthlyProfit = monthlyRevenue - monthlyCosts;
    const annualProfit = monthlyProfit * 12;
    const hypotheticalValuation = annualRevenue * multiple;
    return {
      monthlyRevenue,
      annualRevenue,
      monthlyProfit,
      annualProfit,
      hypotheticalValuation,
    };
  }, [subscribers, subPrice, apiClients, apiSpend, monthlyCosts, multiple]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="max-w-3xl mb-12">
        <p className="text-sm font-medium text-blue-400 mb-3">AI Development Roadmap</p>
        <h1 className="font-display text-[clamp(2rem,3.4vw,2.9rem)] font-bold tracking-[-0.025em] text-white">
          From ₹0 Prototype to Independent Lab
        </h1>
        <p className="mt-3 text-base text-slate-400 leading-relaxed">
          A realistic, phased engineering sequence designed around free-tier computing, open
          datasets, and measurable milestones before any major infrastructure spend.
        </p>
      </div>

      {/* Phased Timeline */}
      <div className="space-y-4 mb-16">
        {ROADMAP_PHASES.map((phase) => (
          <div
            key={phase.index}
            className="rounded-xl border border-[#1F2E4D] bg-[#0C1322] p-6 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            <div className="lg:col-span-4 space-y-2">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="font-mono text-blue-400 tabular-nums">{phase.index}.</span>
                <span>{phase.timeframe}</span>
                <span aria-hidden="true">·</span>
                <span className="text-slate-300">{phase.status}</span>
              </div>
              <h2 className="font-display text-xl font-semibold text-white">{phase.title}</h2>
              <p className="text-xs text-slate-500 pt-1">Budget plan: {phase.budgetNote}</p>
            </div>

            <div className="lg:col-span-8 space-y-4">
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">{phase.goal}</p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm text-slate-400">
                {phase.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-blue-400 mt-0.5" aria-hidden="true">·</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      {/* Free-Tier Limitations Table */}
      <section className="mb-16">
        <div className="max-w-2xl mb-6">
          <h2 className="font-display text-2xl font-bold text-white">
            Honest Free-Tier Limitations
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-400 leading-relaxed">
            Zero-budget development is genuinely possible for learning, web prototypes, and tiny
            models — here are the exact constraints to plan around.
          </p>
        </div>

        <div className="rounded-xl border border-[#1F2E4D] bg-[#0C1322] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1F2E4D] bg-[#060A14]/60 text-xs font-medium text-slate-400">
                  <th className="py-3.5 px-5">Resource</th>
                  <th className="py-3.5 px-4">Initial Cost</th>
                  <th className="py-3.5 px-4">What Works Well</th>
                  <th className="py-3.5 px-5">Real Limitations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1F2E4D]/70 text-sm">
                {FREE_TIER_REALITIES.map((row) => (
                  <tr key={row.tool} className="hover:bg-[#10192D] transition-colors">
                    <td className="py-4 px-5 font-medium text-white whitespace-nowrap">{row.tool}</td>
                    <td className="py-4 px-4 font-mono text-xs text-blue-300 tabular-nums whitespace-nowrap">
                      {row.cost}
                    </td>
                    <td className="py-4 px-4 text-slate-300 min-w-[220px]">{row.strengths}</td>
                    <td className="py-4 px-5 text-slate-400 min-w-[240px]">{row.limits}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Illustrative Economics Calculator */}
      <section className="rounded-xl border border-[#1F2E4D] bg-[#0C1322] p-6 sm:p-8">
        <div className="max-w-2xl mb-8">
          <h2 className="font-display text-2xl font-bold text-white">
            Revenue vs. Profit vs. Valuation Planner
          </h2>
          <p className="mt-2 text-sm text-slate-400 leading-relaxed">
            Illustrative planning calculator only — not actual TREVORA AI financials. Adjust the
            sliders to see why revenue, operating profit, and hypothetical equity valuation measure
            completely different things.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <label className="block space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-300">Monthly subscribers</span>
                <span className="font-mono text-white tabular-nums">{subscribers}</span>
              </div>
              <input
                type="range"
                min={0}
                max={2000}
                step={25}
                value={subscribers}
                onChange={(e) => setSubscribers(Number(e.target.value))}
                className="w-full accent-blue-500"
              />
            </label>

            <label className="block space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-300">Subscription price / mo</span>
                <span className="font-mono text-white tabular-nums">{formatINR(subPrice)}</span>
              </div>
              <input
                type="range"
                min={99}
                max={2499}
                step={50}
                value={subPrice}
                onChange={(e) => setSubPrice(Number(e.target.value))}
                className="w-full accent-blue-500"
              />
            </label>

            <label className="block space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-300">API business clients</span>
                <span className="font-mono text-white tabular-nums">{apiClients}</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={apiClients}
                onChange={(e) => setApiClients(Number(e.target.value))}
                className="w-full accent-violet-500"
              />
            </label>

            <label className="block space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-300">Avg API spend / client</span>
                <span className="font-mono text-white tabular-nums">{formatINR(apiSpend)}</span>
              </div>
              <input
                type="range"
                min={500}
                max={20000}
                step={500}
                value={apiSpend}
                onChange={(e) => setApiSpend(Number(e.target.value))}
                className="w-full accent-violet-500"
              />
            </label>

            <label className="block space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-300">Compute &amp; operating costs / mo</span>
                <span className="font-mono text-white tabular-nums">{formatINR(monthlyCosts)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={500000}
                step={5000}
                value={monthlyCosts}
                onChange={(e) => setMonthlyCosts(Number(e.target.value))}
                className="w-full accent-blue-500"
              />
            </label>

            <label className="block space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-300">Example annual revenue multiple</span>
                <span className="font-mono text-white tabular-nums">{multiple}x</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                step={0.5}
                value={multiple}
                onChange={(e) => setMultiple(Number(e.target.value))}
                className="w-full accent-violet-500"
              />
            </label>
          </div>

          <div className="lg:col-span-5 space-y-4 border-t lg:border-t-0 lg:border-l border-[#1F2E4D] pt-6 lg:pt-0 lg:pl-8">
            <div className="pb-4 border-b border-[#1F2E4D]/70">
              <p className="text-xs text-slate-400">Projected Gross Revenue (Cash Collected)</p>
              <p className="mt-1 font-display text-2xl font-bold text-white tabular-nums">
                {formatINR(economics.monthlyRevenue)}
                <span className="text-sm font-normal text-slate-500"> / mo</span>
              </p>
              <p className="text-xs text-slate-500 tabular-nums">
                {formatINR(economics.annualRevenue)} annualized
              </p>
            </div>

            <div className="pb-4 border-b border-[#1F2E4D]/70">
              <p className="text-xs text-slate-400">Operating Profit (Revenue − Costs)</p>
              <p
                className={`mt-1 font-display text-2xl font-bold tabular-nums ${
                  economics.monthlyProfit >= 0 ? 'text-blue-300' : 'text-rose-300'
                }`}
              >
                {formatINR(economics.monthlyProfit)}
                <span className="text-sm font-normal text-slate-500"> / mo</span>
              </p>
              <p className="text-xs text-slate-500 tabular-nums">
                {formatINR(economics.annualProfit)} / yr before taxes
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400">
                Hypothetical Valuation ({multiple}x Annual Revenue)
              </p>
              <p className="mt-1 font-display text-2xl font-bold text-violet-300 tabular-nums">
                {formatINR(economics.hypotheticalValuation)}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Paper equity estimate only — not spendable cash or guaranteed investor pricing.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
