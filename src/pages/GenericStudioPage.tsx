import React, { useState } from 'react';
import {
  Button,
  CopyButton,
  EmptyState,
  Field,
  NoticeBanner,
  Panel,
  SafeMarkdown,
  SectionHeader,
  inputClass,
} from '../components/ui/Primitives';
import { apiRequest, downloadTextFile } from '../lib/api';

interface StudioConfig {
  endpoint: 'production' | 'shorts' | 'community' | 'monetization';
  title: string;
  description: string;
  promptLabel: string;
  placeholder: string;
  contextLabel: string;
  contextPlaceholder: string;
  ctaLabel: string;
  presets: string[];
  approvalNote?: string;
}

const CONFIGS: Record<StudioConfig['endpoint'], StudioConfig> = {
  production: {
    endpoint: 'production',
    title: 'Production Studio',
    description: 'Plan editing workflows, scene cuts, B-roll shot lists, background music mood, and SRT-style subtitles from transcripts.',
    promptLabel: 'Video outline, transcript, or editing goal',
    placeholder: 'Paste a script excerpt or describe the pacing, camera setup, and B-roll cues you need...',
    contextLabel: 'Camera / audio setup or transcript notes (optional)',
    contextPlaceholder: 'e.g., Single A-cam Sony FX3, DaVinci Resolve, calm tech documentary tone',
    ctaLabel: 'Build production plan',
    presets: [
      'Generate a B-roll shot list and music mood brief for a 10-minute desk setup video.',
      'Convert this voiceover outline into pacing cues and editor retention markers.',
      'Create a repeatable solo-creator editing checklist from ingest to final export.',
    ],
  },
  shorts: {
    endpoint: 'shorts',
    title: 'Shorts Studio',
    description: 'Turn long-form videos into vertical 9:16 Shorts concepts with 2-second hooks, captions, titles, and hashtags.',
    promptLabel: 'Long-form topic or script to repurpose',
    placeholder: 'Paste a long-form script section or describe the video to extract 3–5 Shorts...',
    contextLabel: 'Target Shorts style (optional)',
    contextPlaceholder: 'e.g., Talking head + crisp captions, 45 seconds, fast curiosity hook',
    ctaLabel: 'Generate Shorts pack',
    presets: [
      'Repurpose a 12-minute AI editing benchmark into 4 high-retention YouTube Shorts.',
      'Write a 50-second vertical script debunking a common beginner lighting mistake.',
      'Generate 5 scroll-stopping 2-second opening hooks for a YouTube growth channel.',
    ],
  },
  community: {
    endpoint: 'community',
    title: 'Community Manager',
    description: 'Analyze viewer comments, draft empathetic replies, write Community posts, poll ideas, and viewer FAQs. Nothing posts without your approval.',
    promptLabel: 'Viewer comments or community goal',
    placeholder: 'Paste viewer comments to analyze sentiment and draft replies, or describe a Community poll...',
    contextLabel: 'Brand tone & guardrails (optional)',
    contextPlaceholder: 'e.g., Friendly, helpful, never defensive, invite follow-up questions',
    ctaLabel: 'Draft community output',
    presets: [
      'Create 3 engaging YouTube Community tab polls to decide next month’s video topics.',
      'Write an FAQ pinned comment draft for a tutorial about AI video workflows.',
      'Analyze mixed viewer feedback on video length and draft 3 reply options.',
    ],
    approvalNote: 'Review and approve every reply or post draft before publishing it manually inside YouTube Studio.',
  },
  monetization: {
    endpoint: 'monetization',
    title: 'Monetization Hub',
    description: 'Draft sponsorship proposals, brand outreach emails, affiliate integration angles, and media kit outlines without fabricated revenue numbers.',
    promptLabel: 'Sponsor offer, brand niche, or deliverable request',
    placeholder: 'e.g., Draft a sponsorship pitch email for a video editing software company...',
    contextLabel: 'Your real channel stats & audience notes (optional)',
    contextPlaceholder: 'Enter only verified metrics (e.g., 18k subscribers, avg 9k views/video, tech creators)',
    ctaLabel: 'Draft business asset',
    presets: [
      'Draft a cold sponsorship outreach email with 3 package tier options (integrated, dedicated, Shorts bundle).',
      'Outline a clean 1-page creator media kit structure showing verified stats only.',
      'Brainstorm natural affiliate callout scripts for software mentioned inside tutorials.',
    ],
    approvalNote: 'Only fill in your verified channel numbers and rates—Creator AI never fabricates sponsors or revenue guarantees.',
  },
};

export function GenericStudioPage({
  studio,
}: {
  studio: StudioConfig['endpoint'];
}) {
  const cfg = CONFIGS[studio];
  const [prompt, setPrompt] = useState('');
  const [context, setContext] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState('');
  const [approved, setApproved] = useState(false);

  const handleRun = async (textToRun?: string) => {
    const finalPrompt = (textToRun ?? prompt).trim();
    if (finalPrompt.length < 5) {
      setError(`Provide details for the ${cfg.title} before running.`);
      return;
    }
    setError(null);
    setApproved(false);
    setLoading(true);
    try {
      const res = await apiRequest<{ output: string }>(`/api/ai/${cfg.endpoint}`, {
        body: { prompt: finalPrompt, context: context.trim() || undefined },
      });
      setOutput(res.output);
    } catch (err) {
      setError(err instanceof Error ? err.message : `${cfg.title} could not generate output.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader title={cfg.title} description={cfg.description} />

      {cfg.approvalNote && <NoticeBanner tone="info" message={cfg.approvalNote} />}

      <Panel className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {cfg.presets.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setPrompt(preset);
              }}
              className="text-left text-xs text-[#A1A1AA] hover:text-[#F4F4F5] bg-[#0C0E12] border border-[#242834] rounded-lg px-3 py-2 transition-colors cursor-pointer"
            >
              {preset}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleRun();
          }}
          className="space-y-4"
        >
          <Field label={cfg.promptLabel} htmlFor={`${studio}-prompt`}>
            <textarea
              id={`${studio}-prompt`}
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={cfg.placeholder}
              className={inputClass}
            />
          </Field>
          <Field label={cfg.contextLabel} htmlFor={`${studio}-context`}>
            <input
              id={`${studio}-context`}
              type="text"
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder={cfg.contextPlaceholder}
              className={inputClass}
            />
          </Field>
          <div className="flex justify-end">
            <Button type="submit" loading={loading}>
              {cfg.ctaLabel}
            </Button>
          </div>
        </form>
      </Panel>

      {error && <NoticeBanner tone="error" message={error} onDismiss={() => setError(null)} />}

      {!output && !loading ? (
        <EmptyState
          title={`Ready inside ${cfg.title}`}
          description="Pick one of the presets above or enter your own brief to generate structured output."
        />
      ) : null}

      {output && (
        <Panel className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#20232D]">
            <h2 className="text-base font-semibold text-[#F4F4F5]">Generated draft</h2>
            <div className="flex items-center gap-2">
              {studio === 'community' && (
                <Button
                  variant={approved ? 'secondary' : 'primary'}
                  size="sm"
                  onClick={() => setApproved(true)}
                >
                  {approved ? 'Approved for manual post' : 'Approve draft'}
                </Button>
              )}
              <CopyButton text={output} label="Copy" />
              <Button
                variant="secondary"
                size="sm"
                onClick={() => downloadTextFile(`creator-ai-${studio}.md`, output)}
              >
                Export MD
              </Button>
            </div>
          </div>
          <SafeMarkdown content={output} />
        </Panel>
      )}
    </div>
  );
}
