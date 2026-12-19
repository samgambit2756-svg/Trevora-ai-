import type { DivisionInfo, ModelEntry, RoadmapPhase } from '../types';

export const ASSETS = {
  heroCompute: '/src/assets/images/trevora_hero_compute_1797691950560.jpg',
  researchLab: '/src/assets/images/trevora_research_lab_1797691950611.jpg',
  neuralLattice: '/src/assets/images/trevora_neural_lattice_1797691951007.jpg',
  safetyPrism: '/src/assets/images/trevora_safety_prism_1797691952052.jpg',
};

export const DIVISIONS: DivisionInfo[] = [
  {
    index: '01',
    name: 'TREVORA Research',
    shortName: 'Research',
    stage: 'Active Exploration',
    summary:
      'Foundational studies in small language models, efficient attention mechanisms, tokenization, and reproducible experiments on constrained hardware.',
    scope: 'Open datasets · Notebooks · Architecture notes',
    targetPage: 'models',
    featured: true,
  },
  {
    index: '02',
    name: 'TREVORA Models',
    shortName: 'Models',
    stage: 'Design Phase',
    summary:
      'Long-term development and transparent evaluation of original compact Transformer checkpoints trained from legally open corpora.',
    scope: 'Model cards · Perplexity logs · Honest limitations',
    targetPage: 'models',
  },
  {
    index: '03',
    name: 'TREVORA Chat',
    shortName: 'Chat',
    stage: 'Working Prototype',
    summary:
      'Mobile-first conversational interface supporting streaming responses, local conversation history, document context, multilingual prompts, and voice input.',
    scope: 'Server-side proxy · gemini-helium gateway',
    targetPage: 'chat',
    chatMode: 'general',
    featured: true,
  },
  {
    index: '04',
    name: 'TREVORA Code',
    shortName: 'Code',
    stage: 'Active Mode',
    summary:
      'Focused programming workflow tuned for Python, JavaScript, TypeScript, web markup, debugging, and Termux-friendly development.',
    scope: 'Code assistance · Copyable blocks · Explanations',
    targetPage: 'chat',
    chatMode: 'code',
  },
  {
    index: '05',
    name: 'TREVORA API',
    shortName: 'API',
    stage: 'Prototype Spec',
    summary:
      'Clean REST and streaming SSE interface separating client interfaces from server credentials, ready for developer experimentation and future public tiers.',
    scope: 'REST + SSE · Rate limits · Endpoint docs',
    targetPage: 'developers',
  },
  {
    index: '06',
    name: 'TREVORA Safety',
    shortName: 'Safety',
    stage: 'Core Mandate',
    summary:
      'Evaluation protocols covering hallucination transparency, refusal accuracy, licensing provenance, privacy boundaries, and honest capability reporting.',
    scope: 'Safety rubrics · Red-teaming · Disclosure rules',
    targetPage: 'models',
  },
  {
    index: '07',
    name: 'TREVORA Studio',
    shortName: 'Studio',
    stage: 'Planned Division',
    summary:
      'Future multimodal workspace for visual synthesis, structured media workflows, and educational tools once sustainable compute funding is secured.',
    scope: 'Post-seed roadmap · Open tooling first',
    targetPage: 'roadmap',
  },
];

export const MODEL_DIRECTORY: ModelEntry[] = [
  {
    id: 'trevora-chat-host',
    name: 'TREVORA Chat Gateway (gemini-helium)',
    division: 'TREVORA Chat',
    category: 'External Host',
    parameters: 'Hosted',
    contextLength: 'Managed by host',
    architecture: 'Server-proxied Interactions API',
    datasets: 'Maintained by upstream provider',
    computeTarget: 'Cloud inference (free-tier compatible)',
    license: 'Upstream API Terms',
    benchmarkStatus: 'Hosted Baseline (Not TREVORA-Trained)',
    summary:
      'Powers the live conversational interface in this first prototype. Routed strictly through the Node.js Express backend so API credentials never enter browser bundles.',
    intendedUse:
      'Real conversational assistance, Python/JS code help, text document review, and multilingual dialogue while original TREVORA models are researched.',
    limitations: [
      'Subject to upstream free-tier request quotas and rate limits.',
      'Not an original model trained by TREVORA AI; clearly labeled as a hosted gateway.',
      'May produce factual errors or outdated information; verify critical claims independently.',
    ],
    safetyNotes: [
      'Stateless server calls (store: false) avoid server-side prompt retention.',
      'Local browser history remains strictly in the user device localStorage.',
      'System instructions enforce honesty regarding model origin and capabilities.',
    ],
    trainingSteps: [
      'No custom weight training performed; integrated via @google/genai server SDK.',
      'Validated end-to-end with SSE streaming and structured error propagation.',
    ],
  },
  {
    id: 'trevora-nano-12m',
    name: 'TREVORA-Nano (12M)',
    division: 'TREVORA Models',
    category: 'Prototype',
    parameters: '12M (Target)',
    contextLength: '512 tokens',
    architecture: '6-layer Decoder-Only Transformer',
    datasets: 'TinyStories & WikiText-2 (open license)',
    computeTarget: 'Free Colab / Kaggle T4 GPU',
    license: 'Apache 2.0 (Planned)',
    benchmarkStatus: 'Not Yet Trained',
    summary:
      'Educational small language model blueprint designed to validate end-to-end tokenization, attention mechanics, checkpoint saving, and CPU evaluation pipelines.',
    intendedUse:
      'Learning Transformer internals, testing reproducible training scripts, verifying loss curves, and demonstrating transparent model documentation.',
    limitations: [
      'Small capacity: cannot compete with frontier or multi-billion parameter LLMs.',
      'Restricted primarily to simple English narrative coherence and syntax experiments.',
      'Unsuitable for medical, legal, financial, or factual production queries.',
    ],
    safetyNotes: [
      'Uses curated, legally permissive educational text corpora only.',
      'Publishes full dataset filtering notes and training loss logs before any weight release.',
    ],
    trainingSteps: [
      'Train custom byte-pair encoding (BPE) tokenizer (vocab size 4,096–8,192).',
      'Implement clean PyTorch decoder block with causal masking and AdamW optimizer.',
      'Run initial sanity overfit test on 1MB subset in Termux or Colab CPU.',
      'Scale training run on free-tier cloud GPU session with checkpoint resumption.',
    ],
  },
  {
    id: 'trevora-mini-125m',
    name: 'TREVORA-Mini (125M)',
    division: 'TREVORA Models',
    category: 'Planned',
    parameters: '125M (Target)',
    contextLength: '2,048 tokens',
    architecture: '12-layer Transformer with RoPE & RMSNorm',
    datasets: 'WikiText-103, Project Gutenberg, FineWeb-Edu sample',
    computeTarget: 'Multi-session free cloud GPUs or grant compute',
    license: 'Apache 2.0 (Planned)',
    benchmarkStatus: 'Architecture Planned',
    summary:
      'Second-generation compact language model exploring modern positional embeddings (RoPE), gated MLPs (SwiGLU), and careful data-quality curation.',
    intendedUse:
      'Researching scaling efficiency, lightweight instruction fine-tuning, and reproducible open-weight evaluation harnesses.',
    limitations: [
      'Requires substantially more compute tokens than available on a smartphone CPU.',
      'Will still exhibit hallucinations and weak multi-step reasoning compared to large models.',
      'Training timeline depends on securing free research compute credits or grants.',
    ],
    safetyNotes: [
      'Pre-training deduplication and toxicity screening checklist required.',
      'Explicitly publish failed runs alongside successful checkpoints.',
    ],
    trainingSteps: [
      'Benchmark tokenizer fertility across English and regional Indic languages.',
      'Evaluate validation perplexity curves against published open baselines.',
      'Document exact hyperparameter schedules, seed values, and compute hours.',
    ],
  },
  {
    id: 'trevora-code-micro',
    name: 'TREVORA-Code-Micro (160M)',
    division: 'TREVORA Code',
    category: 'Planned',
    parameters: '160M (Target)',
    contextLength: '2,048 tokens',
    architecture: 'Decoder-Only Transformer (Fill-in-the-Middle ready)',
    datasets: 'Permissively licensed Python / JS / HTML subsets',
    computeTarget: 'Cloud GPU (post-Mini milestone)',
    license: 'MIT / Apache 2.0 (Planned)',
    benchmarkStatus: 'Roadmap Backlog',
    summary:
      'Narrowly scoped code-completion research prototype focusing on syntax understanding for beginner Python and web development exercises.',
    intendedUse:
      'Evaluating syntax accuracy, educational autocomplete experiments, and studying license-compliant code dataset curation.',
    limitations: [
      'Planned research checkpoint; zero weights released yet.',
      'Narrow domain focus — intended for basic functions and syntax study, not enterprise codebases.',
    ],
    safetyNotes: [
      'Automated license-header verification to exclude restrictive or copyleft code.',
      'Static analysis test suite to prevent memorizing insecure code idioms.',
    ],
    trainingSteps: [
      'Build permissive repository filter pipeline enforcing SPDX licenses.',
      'Evaluate Pass@1 strictly on small self-authored unit-test suites with honest reporting.',
    ],
  },
];

export const ROADMAP_PHASES: RoadmapPhase[] = [
  {
    index: '01',
    timeframe: 'Months 1–2',
    title: 'Foundation & Working Web Platform',
    status: 'Current Phase',
    goal: 'Launch the public TREVORA AI platform, secure server-side chat prototype, GitHub repository structure, and Android Termux workflow at ₹0 cost.',
    deliverables: [
      'Company homepage, model directory, roadmap, safety notes, and contact validation.',
      'Live TREVORA Chat workspace with streaming responses, local history, and document paste.',
      'Complete Python + Termux developer starter scripts published in GitHub.',
      'Transparent documentation separating hosted inference from original model research.',
    ],
    budgetNote: '₹0 (Android phone + Termux + free-tier tooling)',
  },
  {
    index: '02',
    timeframe: 'Months 3–6',
    title: 'Small Language Model Experiments',
    status: 'Next Milestone',
    goal: 'Write a clean decoder-only Transformer from scratch in PyTorch and train TREVORA-Nano (12M) on legally available open datasets using free GPU notebooks.',
    deliverables: [
      'Custom BPE tokenizer built and documented with compression metrics.',
      'Clean, commented PyTorch training loop with gradient accumulation and checkpointing.',
      'Public training logs showing loss progression and generated sample evolution.',
      'First published honest model card documenting failures and narrow scope.',
    ],
    budgetNote: '₹0 (Google Colab / Kaggle free GPU quotas)',
  },
  {
    index: '03',
    timeframe: 'Months 6–9',
    title: 'Evaluation Harness & TREVORA Safety',
    status: 'Planned',
    goal: 'Establish automated, repeatable benchmarks for perplexity, syntax accuracy, bias checks, hallucination acknowledgment, and refusal reliability.',
    deliverables: [
      'Open-source evaluation script runnable on low-memory CPUs.',
      'Safety testing rubric covering harmful requests and misleading claims.',
      'Multilingual tokenization study including Indic scripts (Hindi, Tamil, Telugu).',
      'Public dataset provenance sheet citing exact licenses and sources.',
    ],
    budgetNote: '₹0 (GitHub Actions free minutes + local/cloud scripts)',
  },
  {
    index: '04',
    timeframe: 'Months 9–12',
    title: 'Developer API Beta & Community',
    status: 'Planned',
    goal: 'Turn internal research endpoints into a documented, rate-limited developer beta and invite independent contributors and reviewers.',
    deliverables: [
      'OpenAPI specification, Python SDK wrapper, and copyable Termux examples.',
      'Per-key rate limiting and transparent uptime/error disclosures.',
      'Issue tracker for community safety reports and reproducible bug bounties.',
      'Technical report summarizing lessons learned from year-one experiments.',
    ],
    budgetNote: 'Free tiers or sponsored community research credits',
  },
  {
    index: '05',
    timeframe: 'Year 2+',
    title: 'Sustainable Revenue & Independent Scale',
    status: 'Long-Term Vision',
    goal: 'Transition from bootstrapped prototype to a financially sustainable independent AI company funding larger open and specialized research.',
    deliverables: [
      'Optional paid subscriptions for higher usage limits and team workspaces.',
      'Metered developer API billing covering real compute and margin transparently.',
      'Specialized business AI tooling, enterprise support, and product licensing.',
      'Dedicated compute partnerships and non-dilutive research grants.',
    ],
    budgetNote: 'Funded strictly by earned revenue or verified grants',
  },
];

export const FREE_TIER_REALITIES = [
  {
    tool: 'Android + Termux',
    cost: '₹0',
    strengths: 'Full Linux shell, Git, Python, Node.js, local web prototyping directly on phone.',
    limits: 'Limited RAM (typically 3–8 GB usable), aggressive Android background killing, slow CPU-only ML training.',
  },
  {
    tool: 'Google Colab / Kaggle (Free)',
    cost: '₹0',
    strengths: 'Free cloud GPU access sufficient for tiny Transformer experiments (10M–30M params) and notebooks.',
    limits: 'Strict weekly GPU hour quotas, idle disconnects, ephemeral storage requiring Google Drive/HF backup.',
  },
  {
    tool: 'Gemini API Free Tier',
    cost: '₹0 (with limits)',
    strengths: 'Enables real conversational AI testing via server-side proxy without hardware investment.',
    limits: 'Requests-per-minute and daily token caps; free-tier terms apply; cannot substitute for proprietary weights.',
  },
  {
    tool: 'GitHub + Free Hosting',
    cost: '₹0',
    strengths: 'Version control, static frontends (GitHub Pages / Cloudflare Pages), and sleep-capable backend sandboxes.',
    limits: 'Free backend containers sleep after inactivity, cold-start latency, and strict bandwidth/memory ceilings.',
  },
];

export const BUSINESS_MODEL_PILLARS = [
  {
    term: 'Revenue',
    definition:
      'Total money collected from customers before paying any expenses.',
    examples: [
      'AI chat and productivity subscriptions',
      'Metered Developer API usage fees',
      'Custom business AI workflow tools',
      'Enterprise software and SLA support',
      'Commercial AI product licensing',
    ],
    note: 'Example: 500 subscribers paying ₹500/month equals ₹2,50,000 monthly gross revenue (not profit).',
  },
  {
    term: 'Profit',
    definition:
      'Net surplus left after subtracting compute, hosting, safety audits, salaries, taxes, and legal costs.',
    examples: [
      'API & GPU inference bills',
      'Server hosting & storage expenses',
      'Security & safety evaluation work',
      'Engineering & contributor compensation',
      'Statutory taxes & payment processing fees',
    ],
    note: 'AI businesses often run thin or negative early margins because compute scales with usage.',
  },
  {
    term: 'Company Valuation',
    definition:
      'An estimated market value of total business equity — NOT cash in the bank and NOT spendable revenue.',
    examples: [
      'Based on durable growth, retention, and IP',
      'Discounted heavily for early pre-revenue risk',
      'Only realized during financing rounds or exits',
      'Zero valuation claims before verified traction',
    ],
    note: 'Honest startups track unit economics and cash flow long before discussing valuation multiples.',
  },
];

export const TERMUX_SETUP_COMMANDS = `# 1. Update Termux packages (on Android)
pkg update && pkg upgrade -y

# 2. Install Git, Python, and Node.js LTS
pkg install -y git python nodejs-lts

# 3. Verify versions
python --version
node --version
git --version

# 4. Clone your TREVORA AI repository
git clone https://github.com/YOUR_USERNAME/trevora-ai.git
cd trevora-ai

# 5. Install dependencies & configure environment
npm install
cp .env.example .env
# Edit .env safely in nano to add your server-side GEMINI_API_KEY
# Never commit .env to GitHub!

# 6. Run locally on your Android phone
npm run dev
# Open http://localhost:3000 in Chrome on your device`;

export const PYTHON_MINI_TRANSFORMER = `# trevora_nano_starter.py
# Minimal character-level bigram/attention research skeleton
# Runs in Python on Android Termux (CPU) with zero paid APIs

import math
import random
from collections import Counter, defaultdict

def train_markov_baseline(text: str):
    """Simple statistical baseline to compare future Transformer loss against."""
    counts = defaultdict(Counter)
    for a, b in zip(text, text[1:]):
        counts[a][b] += 1
    return counts

def compute_baseline_nll(counts, text: str, vocab_size: int) -> float:
    """Negative log-likelihood (lower is better)."""
    total_nll = 0.0
    steps = max(1, len(text) - 1)
    for a, b in zip(text, text[1:]):
        row = counts[a]
        total = sum(row.values()) + vocab_size
        prob = (row[b] + 1) / total
        total_nll += -math.log(prob)
    return total_nll / steps

def sample_baseline(counts, start: str, length: int = 120) -> str:
    out = [start]
    for _ in range(length):
        row = counts.get(out[-1])
        if not row:
            break
        chars, weights = zip(*row.items())
        out.append(random.choices(chars, weights=weights, k=1)[0])
    return "".join(out)

if __name__ == "__main__":
    sample_corpus = (
        "TREVORA AI builds small, transparent language model experiments. "
        "Always record honest evaluation loss before scaling parameters. "
    ) * 4
    vocab = set(sample_corpus)
    model = train_markov_baseline(sample_corpus)
    nll = compute_baseline_nll(model, sample_corpus, len(vocab))
    print(f"Vocab size: {len(vocab)}")
    print(f"Baseline NLL (nats/char): {nll:.4f}")
    print("Sample:", sample_baseline(model, "T", 90))
`;

export const API_CURL_EXAMPLE = `curl -N -X POST https://your-host.example/api/chat \\
  -H "Content-Type: application/json" \\
  -d '{
    "mode": "code",
    "language": "English",
    "messages": [
      { "role": "user", "content": "Explain scaled dot-product attention in Python." }
    ]
  }'`;

export const API_PYTHON_EXAMPLE = `import json
import requests

url = "http://localhost:3000/api/chat"
payload = {
    "mode": "general",
    "language": "English",
    "messages": [
        {"role": "user", "content": "List 3 open datasets suitable for tiny LM experiments."}
    ],
}

with requests.post(url, json=payload, stream=True, timeout=60) as resp:
    resp.raise_for_status()
    for line in resp.iter_lines(decode_unicode=True):
        if line and line.startswith("data: "):
            event = json.loads(line[6:])
            if event["type"] == "delta":
                print(event["text"], end="", flush=True)
            elif event["type"] == "error":
                raise RuntimeError(event["error"])
print()`;

export const API_JS_EXAMPLE = `const response = await fetch("/api/chat", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    mode: "document",
    language: "English",
    documentName: "notes.md",
    documentContext: "# Experiment Log\\nRun 1 loss: 2.84",
    messages: [{ role: "user", content: "Summarize this experiment log." }],
  }),
});

if (!response.ok || !response.body) {
  throw new Error("Request failed");
}

const reader = response.body.getReader();
const decoder = new TextDecoder();
let buffer = "";

while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  buffer += decoder.decode(value, { stream: true });
  const lines = buffer.split("\\n\\n");
  buffer = lines.pop() ?? "";
  for (const block of lines) {
    if (block.startsWith("data: ")) {
      const event = JSON.parse(block.slice(6));
      if (event.type === "delta") process.stdout?.write?.(event.text);
    }
  }
}`;
