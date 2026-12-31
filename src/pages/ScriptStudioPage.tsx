import React, { useState } from 'react';
import { Download, Bookmark } from 'lucide-react';
import {
  Button,
  CopyButton,
  EmptyState,
  Field,
  NoticeBanner,
  Panel,
  SectionHeader,
  inputClass,
} from '../components/ui/Primitives';
import { apiRequest, downloadTextFile } from '../lib/api';
import { buildSafeMarkdownExport, calculateWordCountAndDuration } from '../lib/agentRouter';
import type { ScriptItem, WorkspaceProfile } from '../types';

interface GeneratedScript {
  title: string;
  hook: string;
  intro: string;
  fullScript: string;
  cta: string;
  voiceoverNotes: string;
  scenes: Array<{ sceneNumber: number; timestamp: string; visual: string; audio: string; bRoll: string }>;
}

export function ScriptStudioPage({
  profile,
  onSaveScript,
}: {
  profile: WorkspaceProfile;
  onSaveScript: (script: Omit<ScriptItem, 'id'>) => Promise<void>;
}) {
  const [topic, setTopic] = useState('');
  const [scriptType, setScriptType] = useState<'long-form' | 'shorts' | 'documentary' | 'educational' | 'storytelling' | 'explainer'>('educational');
  const [style, setStyle] = useState(profile.brandVoice || 'Clear, engaging, practical');
  const [targetDuration, setTargetDuration] = useState('10 minutes');
  const [audience, setAudience] = useState(profile.targetAudience || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [result, setResult] = useState<GeneratedScript | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim().length < 3) {
      setError('Enter a clear video topic before generating a script.');
      return;
    }
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      const data = await apiRequest<GeneratedScript>('/api/ai/script', {
        body: { topic: topic.trim(), scriptType, style, targetDuration, audience },
      });
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Script generation failed.');
    } finally {
      setLoading(false);
    }
  };

  const fullText = result
    ? `${result.hook}\n\n${result.intro}\n\n${result.fullScript}\n\n${result.cta}`
    : '';
  const pacing = calculateWordCountAndDuration(fullText);

  const handleSave = async () => {
    if (!result) return;
    try {
      await onSaveScript({
        title: result.title,
        scriptType,
        writingStyle: style,
        hook: result.hook,
        body: `${result.intro}\n\n${result.fullScript}`,
        cta: result.cta,
        scenes: result.scenes,
        voiceoverNotes: result.voiceoverNotes,
        wordCount: pacing.wordCount,
      });
      setNotice('Script saved to your Content Library.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save script.');
    }
  };

  const handleExport = () => {
    if (!result) return;
    const md = buildSafeMarkdownExport(result.title, [
      { heading: 'Hook', body: result.hook },
      { heading: 'Introduction', body: result.intro },
      { heading: 'Main Script', body: result.fullScript },
      { heading: 'Call to Action', body: result.cta },
      { heading: 'Voiceover Notes', body: result.voiceoverNotes },
      {
        heading: 'Scene Breakdown',
        body: result.scenes
          .map((s) => `Scene ${s.sceneNumber} (${s.timestamp})\nVisual: ${s.visual}\nAudio: ${s.audio}\nB-Roll: ${s.bRoll}`)
          .join('\n\n'),
      },
    ]);
    downloadTextFile(`${result.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`, md);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Script Studio"
        description="Write voiceover-ready scripts with retention hooks, scene-by-scene visual cues, B-roll direction, and natural calls to action."
      />

      <form onSubmit={handleGenerate} className="bg-[#111318] border border-[#20232D] rounded-xl p-5 space-y-4">
        <Field label="Video topic or working title" htmlFor="script-topic">
          <input
            id="script-topic"
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g., How to build a calm dark YouTube desk setup under $800"
            className={inputClass}
          />
        </Field>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Field label="Script format" htmlFor="script-type">
            <select
              id="script-type"
              value={scriptType}
              onChange={(e) => setScriptType(e.target.value as typeof scriptType)}
              className={inputClass}
            >
              <option value="educational">Educational</option>
              <option value="long-form">Long-form</option>
              <option value="shorts">YouTube Shorts</option>
              <option value="documentary">Documentary</option>
              <option value="storytelling">Storytelling</option>
              <option value="explainer">Explainer</option>
            </select>
          </Field>
          <Field label="Writing style" htmlFor="script-style">
            <input id="script-style" type="text" value={style} onChange={(e) => setStyle(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Target length" htmlFor="script-duration">
            <input id="script-duration" type="text" value={targetDuration} onChange={(e) => setTargetDuration(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Audience (optional)" htmlFor="script-audience">
            <input id="script-audience" type="text" value={audience} onChange={(e) => setAudience(e.target.value)} className={inputClass} />
          </Field>
        </div>
        <div className="flex justify-end">
          <Button type="submit" loading={loading}>
            Generate script
          </Button>
        </div>
      </form>

      {error && <NoticeBanner tone="error" message={error} onDismiss={() => setError(null)} />}
      {notice && <NoticeBanner tone="success" message={notice} onDismiss={() => setNotice(null)} />}

      {!result && !loading && (
        <EmptyState
          title="No script generated yet"
          description="Describe your video topic and format above to produce a voiceover-ready script with a scene breakdown table."
        />
      )}

      {result && (
        <div className="space-y-6">
          <Panel className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#20232D]">
              <div>
                <h2 className="text-lg font-semibold text-[#F4F4F5]">{result.title}</h2>
                <p className="text-xs font-mono tabular-nums text-[#91919D] mt-1">
                  {pacing.wordCount} words · Est. read time {pacing.estimatedMinutes}m {pacing.estimatedSeconds}s at 145 wpm
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button size="sm" onClick={handleSave}>
                  <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Save</span>
                </Button>
                <CopyButton text={fullText} label="Copy voiceover" />
                <Button variant="secondary" size="sm" onClick={handleExport}>
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Export MD</span>
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-xs font-medium text-rose-400 mb-1.5">Opening hook</h3>
                <p className="text-sm text-[#F4F4F5] leading-relaxed whitespace-pre-wrap">{result.hook}</p>
              </div>
              <div>
                <h3 className="text-xs font-medium text-[#A1A1AA] mb-1.5">Introduction</h3>
                <p className="text-sm text-[#D4D4D8] leading-relaxed whitespace-pre-wrap">{result.intro}</p>
              </div>
              <div>
                <h3 className="text-xs font-medium text-[#A1A1AA] mb-1.5">Full script body</h3>
                <p className="text-sm text-[#D4D4D8] leading-relaxed whitespace-pre-wrap">{result.fullScript}</p>
              </div>
              <div>
                <h3 className="text-xs font-medium text-[#A1A1AA] mb-1.5">Call to action</h3>
                <p className="text-sm text-[#D4D4D8] leading-relaxed whitespace-pre-wrap">{result.cta}</p>
              </div>
              <div className="pt-3 border-t border-[#20232D]">
                <h3 className="text-xs font-medium text-[#A1A1AA] mb-1">Voiceover delivery notes</h3>
                <p className="text-xs text-[#91919D] leading-relaxed">{result.voiceoverNotes}</p>
              </div>
            </div>
          </Panel>

          <Panel className="space-y-3 overflow-x-auto">
            <h3 className="text-base font-semibold text-[#F4F4F5]">Scene-by-scene breakdown</h3>
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#222530] text-[#91919D]">
                  <th className="py-2.5 pr-4 font-medium">Scene</th>
                  <th className="py-2.5 pr-4 font-medium">Time</th>
                  <th className="py-2.5 pr-4 font-medium">Visual</th>
                  <th className="py-2.5 pr-4 font-medium">Audio</th>
                  <th className="py-2.5 font-medium">B-Roll</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A1D26] text-[#D4D4D8]">
                {result.scenes.map((scene) => (
                  <tr key={scene.sceneNumber} className="align-top">
                    <td className="py-3 pr-4 font-mono tabular-nums">{scene.sceneNumber}</td>
                    <td className="py-3 pr-4 font-mono tabular-nums whitespace-nowrap text-[#91919D]">{scene.timestamp}</td>
                    <td className="py-3 pr-4 min-w-[160px]">{scene.visual}</td>
                    <td className="py-3 pr-4 min-w-[180px]">{scene.audio}</td>
                    <td className="py-3 min-w-[160px] text-[#A1A1AA]">{scene.bRoll}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>
        </div>
      )}
    </div>
  );
}
