import React, { useState } from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import {
  Button,
  CopyButton,
  Field,
  NoticeBanner,
  Panel,
  SectionHeader,
  inputClass,
} from '../components/ui/Primitives';
import { apiRequest } from '../lib/api';
import { evaluateSeoChecklist } from '../lib/agentRouter';

interface SeoOutput {
  searchIntent: string;
  titles: Array<{ title: string; angle: string }>;
  description: string;
  tags: string[];
  hashtags: string[];
  keywords: string[];
}

export function SeoStudioPage() {
  const [topic, setTopic] = useState('');
  const [primaryKeyword, setPrimaryKeyword] = useState('');
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedTitle, setSelectedTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [hashtagsText, setHashtagsText] = useState('');
  const [result, setResult] = useState<SeoOutput | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim().length < 3 || primaryKeyword.trim().length < 2) {
      setError('Enter both a video topic and a primary keyword.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const data = await apiRequest<SeoOutput>('/api/ai/seo', {
        body: { topic: topic.trim(), primaryKeyword: primaryKeyword.trim(), summary: summary.trim() },
      });
      setResult(data);
      setSelectedTitle(data.titles[0]?.title || '');
      setDescription(data.description);
      setTagsText(data.tags.join(', '));
      setHashtagsText(data.hashtags.join(' '));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'SEO optimization failed.');
    } finally {
      setLoading(false);
    }
  };

  const parsedTags = tagsText.split(',').map((t) => t.trim()).filter(Boolean);
  const parsedHashtags = hashtagsText.split(/\s+/).filter((h) => h.startsWith('#'));
  const checklist = evaluateSeoChecklist({
    title: selectedTitle,
    description,
    tags: parsedTags,
    hashtags: parsedHashtags,
    primaryKeyword,
  });
  const passedCount = checklist.filter((c) => c.passed).length;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="SEO Studio"
        description="Generate high-CTR title options, keyword-aligned descriptions, tags, and hashtags with live metadata validation."
      />

      <form onSubmit={handleGenerate} className="bg-[#111318] border border-[#20232D] rounded-xl p-5 space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <Field label="Video topic" htmlFor="seo-topic">
            <input id="seo-topic" type="text" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g., Best AI editing tools for solo YouTubers" className={inputClass} />
          </Field>
          <Field label="Primary target keyword" htmlFor="seo-kw">
            <input id="seo-kw" type="text" value={primaryKeyword} onChange={(e) => setPrimaryKeyword(e.target.value)} placeholder="e.g., ai video editing" className={inputClass} />
          </Field>
        </div>
        <Field label="Short video summary (optional)" htmlFor="seo-summary">
          <textarea
            id="seo-summary"
            rows={2}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Key takeaways or chapters you cover..."
            className={inputClass}
          />
        </Field>
        <div className="flex justify-end">
          <Button type="submit" loading={loading}>
            Generate SEO pack
          </Button>
        </div>
      </form>

      {error && <NoticeBanner tone="error" message={error} onDismiss={() => setError(null)} />}

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <Panel className="lg:col-span-8 space-y-5">
          {result && (
            <div className="space-y-3 pb-4 border-b border-[#20232D]">
              <p className="text-xs text-[#91919D]">Search intent: {result.searchIntent}</p>
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#D4D4D8]">Generated title variations (click to select)</p>
                {result.titles.map((t) => (
                  <button
                    key={t.title}
                    type="button"
                    onClick={() => setSelectedTitle(t.title)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-sm transition-colors cursor-pointer ${
                      selectedTitle === t.title
                        ? 'bg-[#1B1E28] border-rose-500/60 text-[#F4F4F5]'
                        : 'bg-[#0C0E12] border-[#222530] text-[#D4D4D8] hover:border-[#343948]'
                    }`}
                  >
                    <p className="font-medium">{t.title}</p>
                    <p className="text-xs text-[#91919D] mt-0.5">{t.angle} · {t.title.length} chars</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          <Field label={`Selected title (${selectedTitle.length} chars)`} htmlFor="seo-selected-title">
            <input id="seo-selected-title" type="text" value={selectedTitle} onChange={(e) => setSelectedTitle(e.target.value)} placeholder="Type or generate a title to test against the checklist..." className={inputClass} />
          </Field>

          <Field label="YouTube description" htmlFor="seo-desc">
            <textarea id="seo-desc" rows={6} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Write or generate your video description with opening keyword and chapters..." className={inputClass} />
          </Field>

          <div className="grid md:grid-cols-2 gap-4">
            <Field label="Tags (comma separated)" htmlFor="seo-tags">
              <input id="seo-tags" type="text" value={tagsText} onChange={(e) => setTagsText(e.target.value)} placeholder="ai editing, youtube workflow, creator tools..." className={inputClass} />
            </Field>
            <Field label="Hashtags" htmlFor="seo-hashtags">
              <input id="seo-hashtags" type="text" value={hashtagsText} onChange={(e) => setHashtagsText(e.target.value)} placeholder="#youtube #ai #editing" className={inputClass} />
            </Field>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <CopyButton text={selectedTitle} label="Copy title" />
            <CopyButton text={description} label="Copy description" />
            <CopyButton text={tagsText} label="Copy tags" />
          </div>
        </Panel>

        <Panel className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#F4F4F5]">SEO checklist</h2>
            <span className="font-mono tabular-nums text-xs text-[#D4D4D8]">
              {passedCount}/{checklist.length} passed
            </span>
          </div>
          <div className="divide-y divide-[#1D202A]">
            {checklist.map((item) => (
              <div key={item.id} className="py-3 flex items-start gap-2.5">
                {item.passed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <Circle className="w-4 h-4 text-[#52525B] shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <div className="space-y-0.5">
                  <p className={`text-xs font-medium ${item.passed ? 'text-[#E4E4E7]' : 'text-[#A1A1AA]'}`}>
                    {item.label}
                  </p>
                  <p className="text-[11px] text-[#71717A] leading-relaxed">{item.tip}</p>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
