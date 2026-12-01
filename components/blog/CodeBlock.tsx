"use client";

import { FunctionComponent, useState } from "react";
import { Check, Copy } from "lucide-react";

interface CodeBlockProps {
  code: string;
  language?: string;
  copyLabel: string;
  copiedLabel: string;
}

const CodeBlock: FunctionComponent<CodeBlockProps> = ({
  code,
  language,
  copyLabel,
  copiedLabel,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  return (
    <div className="my-6 rounded-xl overflow-hidden border border-white/10 bg-[#141419]">
      <div className="flex items-center justify-between px-4 py-2 bg-[#1c1c24] border-b border-white/10 text-xs">
        <span className="font-mono uppercase tracking-wider text-accent/85">
          {language || "code"}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 text-white/65 hover:text-accent transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
              <span className="text-accent">{copiedLabel}</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{copyLabel}</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-xs sm:text-sm leading-relaxed font-mono text-white/90">
        <code>{code}</code>
      </pre>
    </div>
  );
};

export default CodeBlock;
