import React, { useState } from 'react';
import { Download, Search } from 'lucide-react';
import {
  Button,
  CopyButton,
  EmptyState,
  Panel,
  SectionHeader,
  inputClass,
} from '../components/ui/Primitives';
import { downloadTextFile } from '../lib/api';
import { buildSafeMarkdownExport } from '../lib/agentRouter';
import type { ScriptItem, ThumbnailItem, VideoIdeaItem } from '../types';

type Tab = 'scripts' | 'ideas' | 'thumbnails';

export function LibraryPage({
  scripts,
  ideas,
  thumbnails,
}: {
  scripts: ScriptItem[];
  ideas: VideoIdeaItem[];
  thumbnails: ThumbnailItem[];
}) {
  const [tab, setTab] = useState<Tab>('scripts');
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const filteredScripts = scripts.filter((s) => !q || s.title.toLowerCase().includes(q) || s.body.toLowerCase().includes(q));
  const filteredIdeas = ideas.filter((i) => !q || i.title.toLowerCase().includes(q) || i.keyword.toLowerCase().includes(q));
  const filteredThumbs = thumbnails.filter((t) => !q || t.title.toLowerCase().includes(q) || t.concept.toLowerCase().includes(q));

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Content Library"
        description="Search, review, copy, and export saved scripts, video ideas, and thumbnail concepts."
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-[#111318] border border-[#20232D] rounded-lg w-fit">
          {([
            { id: 'scripts', label: `Scripts (${scripts.length})` },
            { id: 'ideas', label: `Ideas (${ideas.length})` },
            { id: 'thumbnails', label: `Thumbnails (${thumbnails.length})` },
          ] as const).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                tab === t.id ? 'bg-[#222633] text-[#F4F4F5]' : 'text-[#91919D] hover:text-[#F4F4F5]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative sm:w-72">
          <Search className="w-4 h-4 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            aria-label="Search content library"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search library..."
            className={`${inputClass} pl-9`}
          />
        </div>
      </div>

      {tab === 'scripts' && (
        filteredScripts.length === 0 ? (
          <EmptyState title="No scripts found" description="Save scripts from Script Studio to build your reusable library." />
        ) : (
          <div className="space-y-4">
            {filteredScripts.map((s) => (
              <Panel key={s.id} className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-[#F4F4F5]">{s.title}</h3>
                    <p className="text-xs text-[#91919D] font-mono tabular-nums">
                      {s.scriptType} · {s.wordCount} words
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <CopyButton text={`${s.hook}\n\n${s.body}\n\n${s.cta}`} label="Copy" />
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        downloadTextFile(
                          `${s.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`,
                          buildSafeMarkdownExport(s.title, [
                            { heading: 'Hook', body: s.hook },
                            { heading: 'Script', body: s.body },
                            { heading: 'Call to Action', body: s.cta },
                          ])
                        )
                      }
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Export</span>
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-[#D4D4D8] whitespace-pre-wrap leading-relaxed line-clamp-4">{s.hook || s.body}</p>
              </Panel>
            ))}
          </div>
        )
      )}

      {tab === 'ideas' && (
        filteredIdeas.length === 0 ? (
          <EmptyState title="No ideas found" description="Save ideas from Research Studio to plan future uploads." />
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {filteredIdeas.map((i) => (
              <Panel key={i.id} className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[#91919D]">
                  <span>{i.format} · {i.keyword || 'General'}</span>
                  <span className="font-mono tabular-nums text-[#E4E4E7]">Score {i.score}</span>
                </div>
                <h3 className="text-sm font-semibold text-[#F4F4F5]">{i.title}</h3>
                <p className="text-xs text-[#91919D]">{i.angle}</p>
              </Panel>
            ))}
          </div>
        )
      )}

      {tab === 'thumbnails' && (
        filteredThumbs.length === 0 ? (
          <EmptyState title="No thumbnail concepts found" description="Save concepts from Thumbnail Studio." />
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {filteredThumbs.map((t) => (
              <Panel key={t.id} className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#F4F4F5]">{t.title}</h3>
                  <span className="text-xs font-mono text-rose-400">“{t.overlayText}”</span>
                </div>
                <p className="text-xs text-[#A1A1AA]">{t.concept}</p>
                <div className="pt-2">
                  <CopyButton text={t.imagePrompt} label="Copy prompt" />
                </div>
              </Panel>
            ))}
          </div>
        )
      )}
    </div>
  );
}
