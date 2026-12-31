import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Loader2, AlertCircle, CheckCircle2, X } from 'lucide-react';
import { isSafeHttpUrl } from '../../lib/agentRouter';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  className = '',
  disabled,
  type = 'button',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/70 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';
  const variants = {
    primary: 'bg-rose-600 hover:bg-rose-500 text-white',
    secondary: 'bg-[#181B22] hover:bg-[#20242E] text-[#F4F4F5] border border-[#282C38]',
    ghost: 'text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#161920]',
    danger: 'bg-red-950/60 hover:bg-red-900/70 text-red-200 border border-red-900/60',
  };
  const sizes = {
    sm: 'text-xs px-3 py-1.5 min-h-[34px]',
    md: 'text-sm px-4 py-2 min-h-[40px]',
    lg: 'text-sm px-5 py-2.5 min-h-[44px]',
  };
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

export function CopyButton({ text, label = 'Copy', className = '' }: { text: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback textarea copy
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <Button variant="secondary" size="sm" onClick={handleCopy} className={className} aria-label={label}>
      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
      <span>{copied ? 'Copied' : label}</span>
    </Button>
  );
}

export function Panel({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`bg-[#111318] border border-[#20232D] rounded-xl p-5 ${className}`}>
      {children}
    </div>
  );
}

export function SectionHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#1E212B]">
      <div className="space-y-1 min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-[#F4F4F5]">{title}</h1>
        {description && <p className="text-sm text-[#A1A1AA] max-w-2xl leading-relaxed">{description}</p>}
      </div>
      {action && <div className="flex items-center gap-2 shrink-0">{action}</div>}
    </div>
  );
}

export function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-xs font-medium text-[#D4D4D8]">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-[#71717A]">{hint}</p>}
    </div>
  );
}

export const inputClass =
  'w-full bg-[#0C0E12] border border-[#252834] rounded-lg px-3.5 py-2.5 text-sm text-[#F4F4F5] placeholder:text-[#63636D] focus:outline-none focus:ring-2 focus:ring-rose-500/50 focus:border-rose-500/60 transition-colors';

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="bg-[#0F1116] border border-dashed border-[#272A36] rounded-xl px-6 py-12 text-center space-y-3">
      <h3 className="text-base font-medium text-[#E4E4E7]">{title}</h3>
      <p className="text-sm text-[#91919D] max-w-md mx-auto leading-relaxed">{description}</p>
      {action && <div className="pt-2 flex justify-center">{action}</div>}
    </div>
  );
}

export function NoticeBanner({
  tone = 'info',
  message,
  onDismiss,
}: {
  tone?: 'info' | 'error' | 'success';
  message: string;
  onDismiss?: () => void;
}) {
  const styles = {
    info: 'bg-[#141720] border-[#262B3A] text-[#D4D4D8]',
    error: 'bg-red-950/40 border-red-900/60 text-red-200',
    success: 'bg-emerald-950/35 border-emerald-900/60 text-emerald-200',
  };
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`flex items-start gap-3 px-4 py-3 rounded-lg border text-sm ${styles[tone]}`}>
      {tone === 'error' ? (
        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" aria-hidden="true" />
      ) : tone === 'success' ? (
        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" aria-hidden="true" />
      ) : null}
      <p className="flex-1 leading-relaxed">{message}</p>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="text-current opacity-70 hover:opacity-100 p-0.5 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

export function SkeletonBlock({ className = 'h-4 w-full' }: { className?: string }) {
  return <div className={`animate-pulse bg-[#1B1E27] rounded-md ${className}`} aria-hidden="true" />;
}

export function SourceList({ sources }: { sources?: Array<{ url: string; title?: string }> }) {
  const valid = (sources ?? []).filter((s) => isSafeHttpUrl(s.url));
  if (valid.length === 0) return null;
  return (
    <div className="pt-3 mt-3 border-t border-[#222530] space-y-1.5">
      <p className="text-xs font-medium text-[#A1A1AA]">Sources</p>
      <div className="flex flex-wrap gap-x-4 gap-y-1.5">
        {valid.map((s) => (
          <a
            key={s.url}
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-sky-400 hover:text-sky-300 underline-offset-2 hover:underline"
          >
            <span className="truncate max-w-[260px]">{s.title || new URL(s.url).hostname}</span>
            <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
          </a>
        ))}
      </div>
    </div>
  );
}

// Safe lightweight Markdown renderer without dangerouslySetInnerHTML
function renderInline(line: string): React.ReactNode[] {
  const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-[#F4F4F5]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={idx} className="font-mono text-xs bg-[#1A1D26] px-1.5 py-0.5 rounded text-rose-200">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function SafeMarkdown({ content }: { content: string }) {
  const lines = content.split('\n');
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (key: string) => {
    if (listItems.length > 0) {
      blocks.push(
        <ul key={key} className="list-disc pl-5 space-y-1.5 text-sm text-[#D4D4D8] leading-relaxed">
          {listItems.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </ul>
      );
      listItems = [];
    }
  };

  lines.forEach((raw, idx) => {
    const line = raw.trimEnd();
    if (/^[-*]\s+/.test(line.trim())) {
      listItems.push(line.trim().replace(/^[-*]\s+/, ''));
      return;
    }
    if (/^\d+\.\s+/.test(line.trim())) {
      listItems.push(line.trim());
      return;
    }
    flushList(`list-${idx}`);

    if (!line.trim()) {
      blocks.push(<div key={`sp-${idx}`} className="h-2" />);
    } else if (line.startsWith('### ')) {
      blocks.push(
        <h4 key={idx} className="text-sm font-semibold text-[#F4F4F5] pt-2">
          {renderInline(line.slice(4))}
        </h4>
      );
    } else if (line.startsWith('## ')) {
      blocks.push(
        <h3 key={idx} className="text-base font-semibold text-[#F4F4F5] pt-3">
          {renderInline(line.slice(3))}
        </h3>
      );
    } else if (line.startsWith('# ')) {
      blocks.push(
        <h2 key={idx} className="text-lg font-semibold text-[#F4F4F5] pt-2">
          {renderInline(line.slice(2))}
        </h2>
      );
    } else if (line.trim() === '---') {
      blocks.push(<hr key={idx} className="border-[#232632] my-3" />);
    } else {
      blocks.push(
        <p key={idx} className="text-sm text-[#D4D4D8] leading-relaxed">
          {renderInline(line)}
        </p>
      );
    }
  });

  flushList('list-end');
  return <div className="space-y-1.5">{blocks}</div>;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#171923] via-[#111318] to-[#1F1218] text-center p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="text-xs font-medium text-[#A1A1AA]">{fallbackTitle || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
