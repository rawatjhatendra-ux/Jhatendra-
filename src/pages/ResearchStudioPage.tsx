import React, { useState } from 'react';
import { Bookmark, Globe } from 'lucide-react';
import {
  Button,
  CopyButton,
  EmptyState,
  Field,
  NoticeBanner,
  Panel,
  SafeMarkdown,
  SectionHeader,
  SourceList,
  inputClass,
} from '../components/ui/Primitives';
import { apiRequest } from '../lib/api';
import type { VideoIdeaItem, WorkspaceProfile } from '../types';

type ResearchMode = 'ideas' | 'trends' | 'competitors' | 'keywords' | 'gaps';

interface ResearchIdeaResult {
  title: string;
  angle: string;
  primaryKeyword: string;
  format: 'long-form' | 'short';
  score: number;
  whyItWorks: string;
}

export function ResearchStudioPage({
  profile,
  onSaveIdea,
}: {
  profile: WorkspaceProfile;
  onSaveIdea: (idea: Omit<VideoIdeaItem, 'id'>) => Promise<void>;
}) {
  const [niche, setNiche] = useState(profile.niche || 'Tech & AI Creator Workflows');
  const [topic, setTopic] = useState('');
  const [competitors, setCompetitors] = useState('');
  const [mode, setMode] = useState<ResearchMode>('ideas');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [ideas, setIdeas] = useState<ResearchIdeaResult[]>([]);
  const [keywords, setKeywords] = useState<string[]>([]);
  const [summary, setSummary] = useState('');
  const [markdown, setMarkdown] = useState('');
  const [sources, setSources] = useState<Array<{ url: string; title?: string }>>([]);

  const handleRun = async (e: React.FormEvent) => {
    e.preventDefault();
    if (niche.trim().length < 2) {
      setError('Enter a niche before running research.');
      return;
    }
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      const res = await apiRequest<{
        summary?: string;
        keywords?: string[];
        ideas?: ResearchIdeaResult[];
        markdown?: string;
        sources?: Array<{ url: string; title?: string }>;
      }>('/api/ai/research', {
        body: { niche: niche.trim(), topic: topic.trim(), competitors: competitors.trim(), mode },
      });
      setSummary(res.summary || '');
      setKeywords(res.keywords || []);
      setIdeas(res.ideas || []);
      setMarkdown(res.markdown || '');
      setSources(res.sources || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Research request failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (idea: ResearchIdeaResult) => {
    try {
      await onSaveIdea({
        title: idea.title,
        niche,
        angle: idea.angle,
        keyword: idea.primaryKeyword,
        score: idea.score,
        notes: idea.whyItWorks,
        format: idea.format,
      });
      setNotice(`Saved "${idea.title}" to your Content Library.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save idea.');
    }
  };

  const modes: Array<{ id: ResearchMode; label: string }> = [
    { id: 'ideas', label: 'Video ideas' },
    { id: 'trends', label: 'Live trends' },
    { id: 'competitors', label: 'Competitors' },
    { id: 'keywords', label: 'Keywords' },
    { id: 'gaps', label: 'Content gaps' },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Research Studio"
        description="Discover video concepts, search trends, competitor gaps, and target keywords. Live trends and competitor modes use grounded web search."
      />

      <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#111318] border border-[#20232D] rounded-lg">
        {modes.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === m.id ? 'bg-[#222633] text-[#F4F4F5]' : 'text-[#91919D] hover:text-[#F4F4F5]'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleRun} className="bg-[#111318] border border-[#20232D] rounded-xl p-5 space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <Field label="Channel niche" htmlFor="research-niche">
            <input
              id="research-niche"
              type="text"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              placeholder="e.g., Personal finance for freelancers"
              className={inputClass}
            />
          </Field>
          <Field label="Topic focus (optional)" htmlFor="research-topic">
            <input
              id="research-topic"
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., AI editing workflows, beginner tax mistakes"
              className={inputClass}
            />
          </Field>
        </div>

        {mode === 'competitors' && (
          <Field label="Competitor channels to compare" htmlFor="research-competitors">
            <input
              id="research-competitors"
              type="text"
              value={competitors}
              onChange={(e) => setCompetitors(e.target.value)}
              placeholder="Enter channel names separated by commas"
              className={inputClass}
            />
          </Field>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs text-[#71717A] inline-flex items-center gap-1.5">
            {(mode === 'trends' || mode === 'competitors') && <Globe className="w-3.5 h-3.5" aria-hidden="true" />}
            <span>
              {mode === 'trends' || mode === 'competitors'
                ? 'Uses live Google Search grounding with source links'
                : 'Returns structured video angles and priority keywords'}
            </span>
          </p>
          <Button type="submit" loading={loading}>
            Run research
          </Button>
        </div>
      </form>

      {error && <NoticeBanner tone="error" message={error} onDismiss={() => setError(null)} />}
      {notice && <NoticeBanner tone="success" message={notice} onDismiss={() => setNotice(null)} />}

      {!loading && ideas.length === 0 && !markdown && (
        <EmptyState
          title="No research output yet"
          description="Pick a research mode above, describe your niche, and run the Research Agent to generate prioritized video ideas or grounded trend briefs."
        />
      )}

      {markdown && (
        <Panel className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#F4F4F5]">Grounded research brief</h2>
            <CopyButton text={markdown} label="Copy brief" />
          </div>
          <SafeMarkdown content={markdown} />
          <SourceList sources={sources} />
        </Panel>
      )}

      {ideas.length > 0 && (
        <div className="space-y-4">
          {summary && (
            <Panel>
              <p className="text-sm text-[#D4D4D8] leading-relaxed">{summary}</p>
              {keywords.length > 0 && (
                <p className="text-xs text-[#91919D] mt-3">
                  Target keywords: {keywords.join(' · ')}
                </p>
              )}
            </Panel>
          )}
          <div className="grid md:grid-cols-2 gap-4">
            {ideas.map((idea, idx) => (
              <Panel key={`${idea.title}-${idx}`} className="flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3 text-xs text-[#91919D]">
                    <span>{idea.format} · {idea.primaryKeyword}</span>
                    <span className="font-mono tabular-nums text-[#E4E4E7]">Score {idea.score}</span>
                  </div>
                  <h3 className="text-base font-semibold text-[#F4F4F5] leading-snug">{idea.title}</h3>
                  <p className="text-xs text-[#A1A1AA]">{idea.angle}</p>
                  <p className="text-xs text-[#71717A] leading-relaxed">{idea.whyItWorks}</p>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-[#1E212B]">
                  <Button variant="secondary" size="sm" onClick={() => handleSave(idea)}>
                    <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Save idea</span>
                  </Button>
                  <CopyButton text={`${idea.title}\nAngle: ${idea.angle}\nKeyword: ${idea.primaryKeyword}`} label="Copy" />
                </div>
              </Panel>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
