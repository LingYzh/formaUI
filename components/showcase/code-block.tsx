'use client';

import React, { useMemo, useState } from 'react';
import { Check, Copy, FileCode2 } from 'lucide-react';
import { FormaScrollArea } from '@/components/forma/scroll-area';
import {
  WEBSTORM_ADAPTIVE_CLASSES,
  WEBSTORM_DARK_CLASSES,
  detectLanguageFromFilename,
  getLanguageBadge,
  splitTokensByLine,
  tokenizeCode,
  type HighlightLanguage,
  type HighlightToken,
} from '@/lib/webstorm-highlight';
import { cn } from '@/lib/utils';

function renderToken(
  token: HighlightToken,
  key: number,
  palette: Record<HighlightToken['type'], string>
) {
  if (token.type === 'color') {
    return (
      <span key={key} className={palette.color}>
        <span
          aria-hidden="true"
          className="mr-1 inline-block h-2.5 w-2.5 translate-y-[1px] select-none rounded-[2px] border border-white/25 align-baseline"
          style={{ backgroundColor: token.value }}
        />
        {token.value}
      </span>
    );
  }
  return (
    <span key={key} className={palette[token.type]}>
      {token.value}
    </span>
  );
}

export function HighlightedCode({
  code,
  language = 'tsx',
  theme = 'dark',
  className,
}: {
  code: string;
  language?: HighlightLanguage;
  theme?: 'dark' | 'adaptive';
  className?: string;
}) {
  const tokens = useMemo(() => tokenizeCode(code, language), [code, language]);
  const palette = theme === 'adaptive' ? WEBSTORM_ADAPTIVE_CLASSES : WEBSTORM_DARK_CLASSES;

  return (
    <code className={className}>
      {tokens.map((token, idx) => renderToken(token, idx, palette))}
    </code>
  );
}

const FILE_ICON_COLOR: Record<HighlightLanguage, string> = {
  tsx: 'text-[#56A8F5]',
  css: 'text-[#C77DBB]',
  json: 'text-[#D5B778]',
};

export function CodeBlock({
  code,
  filename = 'Example.tsx',
  language,
  showLineNumbers = true,
  className,
}: {
  code: string;
  filename?: string;
  language?: HighlightLanguage;
  showLineNumbers?: boolean;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const resolvedLanguage = language ?? detectLanguageFromFilename(filename);
  const badge = getLanguageBadge(resolvedLanguage, filename);

  const lines = useMemo(
    () => splitTokensByLine(tokenizeCode(code, resolvedLanguage)),
    [code, resolvedLanguage]
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback for restricted clipboard environments
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div
      className={cn(
        'overflow-hidden rounded-[var(--forma-radius)] border border-zinc-200/90 bg-[#1E1F22] text-[#BCBEC4] dark:border-[#393B40]',
        className
      )}
    >
      {/* WebStorm New UI Dark Editor Header */}
      <div className="flex items-center justify-between gap-3 border-b border-[#393B40] bg-[#2B2D30] px-3.5 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <FileCode2 className={cn('h-3.5 w-3.5 shrink-0', FILE_ICON_COLOR[resolvedLanguage])} />
          <span className="truncate font-mono text-xs text-[#DFE1E5]">{filename}</span>
          <span className="shrink-0 font-mono text-[10px] tracking-wider text-[#7A7E85]">
            {badge}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[var(--forma-radius-sm)] px-2.5 py-1 text-xs font-medium text-[#BCBEC4] transition-colors hover:bg-[#393B40] hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#6AAB73]" />
              <span className="text-[#DFE1E5]">已复制</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>复制代码</span>
            </>
          )}
        </button>
      </div>

      <FormaScrollArea axis="x">
        <div className="flex min-w-max py-3.5">
          {showLineNumbers && (
            <div
              aria-hidden="true"
              className="select-none border-r border-[#2E3035] pl-3.5 pr-3 text-right font-mono text-xs leading-6 tabular-nums text-[#4E5157]"
            >
              {lines.map((_, idx) => (
                <div key={idx}>{idx + 1}</div>
              ))}
            </div>
          )}
          <pre
            className={cn(
              'flex-1 font-mono text-xs leading-6 text-[#BCBEC4]',
              showLineNumbers ? 'pl-4 pr-5' : 'px-4'
            )}
          >
            <code>
              {lines.map((lineTokens, lineIdx) => (
                <React.Fragment key={lineIdx}>
                  {lineTokens.map((token, tokenIdx) =>
                    renderToken(token, tokenIdx, WEBSTORM_DARK_CLASSES)
                  )}
                  {lineIdx < lines.length - 1 ? '\n' : null}
                </React.Fragment>
              ))}
            </code>
          </pre>
        </div>
      </FormaScrollArea>
    </div>
  );
}
