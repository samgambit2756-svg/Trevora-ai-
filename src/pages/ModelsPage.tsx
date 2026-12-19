import { useMemo, useState } from 'react';
import { ArrowRight, Shield, X } from 'lucide-react';
import type { ModelEntry, PageId } from '../types';
import { MODEL_DIRECTORY } from '../data/trevoraData';

const FILTERS: Array<'All' | ModelEntry['category']> = [
  'All',
  'External Host',
  'Prototype',
  'Planned',
];

const SAFETY_CHECKLIST = [
  {
    index: '01',
    title: 'Dataset Provenance & Licensing',
    detail:
      'Every corpus used in TREVORA training must cite its exact public license and source snapshot before a run begins.',
  },
  {
    index: '02',
    title: 'Honest Capability Reporting',
    detail:
      'Small models publish real perplexity, sample outputs, and failure modes. Never claim parity with frontier models.',
  },
  {
    index: '03',
    title: 'Hallucination & Refusal Testing',
    detail:
      'Evaluation prompts check both safe refusal of harmful requests and clear acknowledgment when answers are uncertain.',
  },
  {
    index: '04',
    title: 'Privacy & Secret Isolation',
    detail:
      'API keys remain exclusively on the server. Stateless requests prevent unintended retention of user documents.',
  },
];

interface ModelsPageProps {
  onNavigate: (page: PageId) => void;
}

export function ModelsPage({ onNavigate }: ModelsPageProps) {
  const [filter, setFilter] = useState<'All' | ModelEntry['category']>('All');
  const [selectedModel, setSelectedModel] = useState<ModelEntry | null>(null);

  const visibleModels = useMemo(() => {
    if (filter === 'All') return MODEL_DIRECTORY;
    return MODEL_DIRECTORY.filter((m) => m.category === filter);
  }, [filter]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-blue-400 mb-3">Model Research &amp; Directory</p>
          <h1 className="font-display text-[clamp(2rem,3.4vw,2.9rem)] font-bold tracking-[-0.025em] text-white">
            Transparent Model Catalog
          </h1>
          <p className="mt-3 text-base text-slate-400 leading-relaxed">
            Inspect active hosted inference alongside planned TREVORA small language model
            checkpoints. Every entry states exact status, datasets, and limitations honestly.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0C1322] border border-[#1F2E4D] self-start lg:self-auto overflow-x-auto max-w-full">
          {FILTERS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === cat
                  ? 'bg-[#16213B] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Honest benchmark disclosure */}
      <div className="mb-8 rounded-xl border border-[#1F2E4D] bg-[#0C1322] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-sm text-slate-300 leading-relaxed">
          <strong className="text-white font-semibold">Research honesty note:</strong> Native
          TREVORA checkpoints have not completed training yet, so benchmark scores are intentionally
          listed as &ldquo;Not Yet Trained&rdquo; rather than displaying placeholder metrics.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('developers')}
          className="text-sm font-medium text-blue-400 hover:text-blue-300 whitespace-nowrap shrink-0 cursor-pointer"
        >
          Starter Python Script
        </button>
      </div>

      {/* Comparison Table */}
      <div className="rounded-xl border border-[#1F2E4D] bg-[#0C1322] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#1F2E4D] bg-[#060A14]/60 text-xs font-medium text-slate-400">
                <th className="py-3.5 px-5">Model</th>
                <th className="py-3.5 px-4">Type</th>
                <th className="py-3.5 px-4">Parameters</th>
                <th className="py-3.5 px-4">Context</th>
                <th className="py-3.5 px-4">Compute Target</th>
                <th className="py-3.5 px-4">Benchmark Status</th>
                <th className="py-3.5 px-5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F2E4D]/70 text-sm">
              {visibleModels.map((model) => (
                <tr
                  key={model.id}
                  onClick={() => setSelectedModel(model)}
                  className="hover:bg-[#10192D] transition-colors cursor-pointer"
                >
                  <td className="py-4 px-5 font-medium text-white">
                    <div>{model.name}</div>
                    <div className="text-xs text-slate-500 font-normal mt-0.5">{model.division}</div>
                  </td>
                  <td className="py-4 px-4 text-slate-300 whitespace-nowrap">{model.category}</td>
                  <td className="py-4 px-4 text-slate-200 font-mono text-xs tabular-nums whitespace-nowrap">
                    {model.parameters}
                  </td>
                  <td className="py-4 px-4 text-slate-300 font-mono text-xs tabular-nums whitespace-nowrap">
                    {model.contextLength}
                  </td>
                  <td className="py-4 px-4 text-slate-400 max-w-[200px] truncate">
                    {model.computeTarget}
                  </td>
                  <td className="py-4 px-4 text-xs text-slate-300 whitespace-nowrap">
                    {model.benchmarkStatus}
                  </td>
                  <td className="py-4 px-5 text-right">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-400">
                      <span>Model Card</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Safety & Evaluation Section */}
      <section className="mt-16">
        <div className="flex items-center gap-2.5 mb-2">
          <Shield className="w-5 h-5 text-violet-400" />
          <h2 className="font-display text-2xl font-bold text-white">
            TREVORA Safety &amp; Evaluation Rubric
          </h2>
        </div>
        <p className="text-sm sm:text-base text-slate-400 max-w-2xl mb-8 leading-relaxed">
          Every model checkpoint must pass four documentation and reliability checks prior to
          public release.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SAFETY_CHECKLIST.map((item) => (
            <div key={item.index} className="rounded-xl border border-[#1F2E4D] bg-[#0C1322] p-5">
              <span className="text-xs font-mono text-violet-400 tabular-nums">{item.index}.</span>
              <h3 className="mt-2 font-display text-base font-semibold text-white">{item.title}</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Model Card Modal / Drawer */}
      {selectedModel && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs"
          onClick={() => setSelectedModel(null)}
        >
          <div
            className="w-full max-w-xl h-full overflow-y-auto border-l border-[#1F2E4D] bg-[#0C1322] p-6 sm:p-8 space-y-6"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedModel.name} model card`}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#1F2E4D] pb-5">
              <div>
                <p className="text-xs text-blue-400 mb-1">
                  {selectedModel.division} · {selectedModel.category}
                </p>
                <h2 className="font-display text-2xl font-bold text-white">{selectedModel.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedModel(null)}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-[#16213B] cursor-pointer"
                aria-label="Close model card"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">{selectedModel.summary}</p>

            <dl className="grid grid-cols-2 gap-4 py-4 border-y border-[#1F2E4D]/70 text-sm">
              <div>
                <dt className="text-xs text-slate-500">Parameters</dt>
                <dd className="mt-1 font-mono text-white tabular-nums">{selectedModel.parameters}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Context Window</dt>
                <dd className="mt-1 font-mono text-white tabular-nums">{selectedModel.contextLength}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Architecture</dt>
                <dd className="mt-1 text-slate-200">{selectedModel.architecture}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">License</dt>
                <dd className="mt-1 text-slate-200">{selectedModel.license}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-slate-500">Dataset Basis</dt>
                <dd className="mt-1 text-slate-200">{selectedModel.datasets}</dd>
              </div>
            </dl>

            <div>
              <h3 className="text-sm font-semibold text-white mb-2">Intended Use</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{selectedModel.intendedUse}</p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white mb-2">Known Limitations</h3>
              <ul className="space-y-1.5 text-sm text-slate-400">
                {selectedModel.limitations.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-rose-400 mt-0.5" aria-hidden="true">·</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white mb-2">Safety &amp; Privacy Notes</h3>
              <ul className="space-y-1.5 text-sm text-slate-400">
                {selectedModel.safetyNotes.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-violet-400 mt-0.5" aria-hidden="true">·</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white mb-2">Training / Integration Plan</h3>
              <ol className="list-decimal pl-5 space-y-1.5 text-sm text-slate-400">
                {selectedModel.trainingSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
