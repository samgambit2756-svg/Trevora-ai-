import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be blocked in restricted contexts
    }
  };

  return (
    <div className="my-3 rounded-lg border border-[#1F2E4D] bg-[#060A14] overflow-hidden">
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-[#1F2E4D] bg-[#0C1322]">
        <span className="text-xs font-mono text-slate-400">{language || 'text'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="Copy code block"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-blue-400" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-3.5 overflow-x-auto text-[13px] leading-relaxed font-mono text-slate-200">
        <code>{code}</code>
      </pre>
    </div>
  );
}

// Safe inline markdown formatter using React elements only (no raw HTML injection)
function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const tokenRegex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    const k = `${keyPrefix}-${idx++}`;

    if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={k}
          className="px-1.5 py-0.5 rounded bg-[#16213B] border border-[#1F2E4D] font-mono text-[0.88em] text-blue-200"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={k} className="font-semibold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(
        <em key={k} className="italic text-slate-200">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith('[')) {
      const linkMatch = token.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
      if (linkMatch) {
        parts.push(
          <a
            key={k}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 underline underline-offset-2 hover:text-blue-300"
          >
            {linkMatch[1]}
          </a>
        );
      } else {
        parts.push(token);
      }
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

export function MarkdownRenderer({ content }: { content: string }) {
  // Split fenced code blocks first
  const segments = content.split(/(```[\w+-]*\n[\s\S]*?```|```[\w+-]*\n[\s\S]*$)/g);

  return (
    <div className="space-y-2.5 text-[15px] leading-relaxed text-slate-200 break-words">
      {segments.map((seg, sIdx) => {
        if (!seg) return null;
        if (seg.startsWith('```')) {
          const firstNewline = seg.indexOf('\n');
          if (firstNewline === -1) return null;
          const lang = seg.slice(3, firstNewline).trim();
          const body = seg.endsWith('```')
            ? seg.slice(firstNewline + 1, -3).replace(/\n$/, '')
            : seg.slice(firstNewline + 1);
          return <CodeBlock key={`code-${sIdx}`} language={lang} code={body} />;
        }

        const lines = seg.split('\n');
        const blocks: React.ReactNode[] = [];
        let listItems: { type: 'ul' | 'ol'; text: string }[] = [];

        const flushList = (keySuffix: string) => {
          if (listItems.length === 0) return;
          const listType = listItems[0].type;
          const items = listItems.map((it, idx) => (
            <li key={`li-${sIdx}-${keySuffix}-${idx}`} className="pl-1">
              {renderInline(it.text, `li-${sIdx}-${keySuffix}-${idx}`)}
            </li>
          ));
          if (listType === 'ul') {
            blocks.push(
              <ul key={`ul-${sIdx}-${keySuffix}`} className="list-disc pl-5 space-y-1 text-slate-200">
                {items}
              </ul>
            );
          } else {
            blocks.push(
              <ol key={`ol-${sIdx}-${keySuffix}`} className="list-decimal pl-5 space-y-1 text-slate-200">
                {items}
              </ol>
            );
          }
          listItems = [];
        };

        lines.forEach((line, lIdx) => {
          const trimmed = line.trim();
          if (!trimmed) {
            flushList(`b-${lIdx}`);
            return;
          }

          if (trimmed.startsWith('### ')) {
            flushList(`h3-${lIdx}`);
            blocks.push(
              <h4 key={`h3-${sIdx}-${lIdx}`} className="font-display text-base font-semibold text-white pt-2">
                {renderInline(trimmed.slice(4), `h3-${sIdx}-${lIdx}`)}
              </h4>
            );
          } else if (trimmed.startsWith('## ')) {
            flushList(`h2-${lIdx}`);
            blocks.push(
              <h3 key={`h2-${sIdx}-${lIdx}`} className="font-display text-lg font-semibold text-white pt-2">
                {renderInline(trimmed.slice(3), `h2-${sIdx}-${lIdx}`)}
              </h3>
            );
          } else if (trimmed.startsWith('# ')) {
            flushList(`h1-${lIdx}`);
            blocks.push(
              <h2 key={`h1-${sIdx}-${lIdx}`} className="font-display text-xl font-semibold text-white pt-2">
                {renderInline(trimmed.slice(2), `h1-${sIdx}-${lIdx}`)}
              </h2>
            );
          } else if (/^[-*]\s+/.test(trimmed)) {
            if (listItems.length > 0 && listItems[0].type !== 'ul') {
              flushList(`sw-${lIdx}`);
            }
            listItems.push({ type: 'ul', text: trimmed.replace(/^[-*]\s+/, '') });
          } else if (/^\d+\.\s+/.test(trimmed)) {
            if (listItems.length > 0 && listItems[0].type !== 'ol') {
              flushList(`sw-${lIdx}`);
            }
            listItems.push({ type: 'ol', text: trimmed.replace(/^\d+\.\s+/, '') });
          } else if (/^---+$/.test(trimmed)) {
            flushList(`hr-${lIdx}`);
            blocks.push(<hr key={`hr-${sIdx}-${lIdx}`} className="border-[#1F2E4D] my-3" />);
          } else {
            flushList(`p-${lIdx}`);
            blocks.push(
              <p key={`p-${sIdx}-${lIdx}`} className="text-slate-200 leading-relaxed">
                {renderInline(trimmed, `p-${sIdx}-${lIdx}`)}
              </p>
            );
          }
        });

        flushList('end');
        return <React.Fragment key={`seg-${sIdx}`}>{blocks}</React.Fragment>;
      })}
    </div>
  );
}
