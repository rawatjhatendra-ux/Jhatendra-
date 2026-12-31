import React, { useState } from 'react';
import { Bookmark, Upload } from 'lucide-react';
import {
  Button,
  CopyButton,
  Field,
  NoticeBanner,
  Panel,
  ResilientImage,
  SafeMarkdown,
  SectionHeader,
  inputClass,
} from '../components/ui/Primitives';
import { apiRequest } from '../lib/api';
import { THUMB_STUDIO_IMAGE, THUMB_TECH_IMAGE } from '../data/demoSeed';
import type { ThumbnailItem, WorkspaceProfile } from '../types';

interface Concept {
  name: string;
  overlayText: string;
  visualConcept: string;
  composition: string;
  colorPalette: string;
  imagePrompt: string;
}

export function ThumbnailStudioPage({
  profile,
  savedThumbnails,
  onSaveThumbnail,
}: {
  profile: WorkspaceProfile;
  savedThumbnails: ThumbnailItem[];
  onSaveThumbnail: (thumb: Omit<ThumbnailItem, 'id'>) => Promise<void>;
}) {
  const [title, setTitle] = useState('');
  const [emotion, setEmotion] = useState('Curiosity & clarity');
  const [loading, setLoading] = useState(false);
  const [critiqueLoading, setCritiqueLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [concepts, setConcepts] = useState<Concept[]>([]);
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const [uploadMime, setUploadMime] = useState<'image/jpeg' | 'image/png' | 'image/webp'>('image/jpeg');
  const [critique, setCritique] = useState('');

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3) {
      setError('Enter a video title to generate thumbnail concepts.');
      return;
    }
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      const data = await apiRequest<{ concepts: Concept[] }>('/api/ai/thumbnail', {
        body: { title: title.trim(), niche: profile.niche, emotion },
      });
      setConcepts(data.concepts || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not generate thumbnail concepts.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Upload a JPEG, PNG, or WebP image.');
      return;
    }
    setUploadMime(file.type as typeof uploadMime);
    const reader = new FileReader();
    reader.onload = () => setUploadPreview(String(reader.result));
    reader.readAsDataURL(file);
  };

  const handleCritique = async () => {
    if (!uploadPreview) {
      setError('Upload a thumbnail image first.');
      return;
    }
    setError(null);
    setCritiqueLoading(true);
    try {
      const base64 = uploadPreview.split(',')[1] || '';
      const res = await apiRequest<{ critique: string }>('/api/ai/thumbnail-critique', {
        body: { imageBase64: base64, mimeType: uploadMime, videoTitle: title.trim() || undefined },
      });
      setCritique(res.critique);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not critique uploaded thumbnail.');
    } finally {
      setCritiqueLoading(false);
    }
  };

  const handleSave = async (c: Concept) => {
    try {
      await onSaveThumbnail({
        title: c.name,
        overlayText: c.overlayText,
        concept: c.visualConcept,
        imagePrompt: c.imagePrompt,
        colorPalette: c.colorPalette,
        composition: c.composition,
      });
      setNotice(`Saved "${c.name}" to your library.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save concept.');
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Thumbnail Studio"
        description="Design 3 visual concepts with bold 2–4 word overlays and AI image prompts, or upload a draft thumbnail for visual critique."
      />

      {error && <NoticeBanner tone="error" message={error} onDismiss={() => setError(null)} />}
      {notice && <NoticeBanner tone="success" message={notice} onDismiss={() => setNotice(null)} />}

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <Panel className="lg:col-span-7 space-y-4">
          <h2 className="text-base font-semibold text-[#F4F4F5]">Concept & prompt generator</h2>
          <form onSubmit={handleGenerate} className="space-y-4">
            <Field label="Video title" htmlFor="thumb-title">
              <input id="thumb-title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., I Replaced My Editing Stack With 3 Tools" className={inputClass} />
            </Field>
            <Field label="Target emotion / hook tone" htmlFor="thumb-emotion">
              <input id="thumb-emotion" type="text" value={emotion} onChange={(e) => setEmotion(e.target.value)} className={inputClass} />
            </Field>
            <Button type="submit" loading={loading}>
              Generate 3 concepts
            </Button>
          </form>

          {concepts.length > 0 && (
            <div className="space-y-4 pt-4 border-t border-[#20232D]">
              {concepts.map((c) => (
                <div key={c.name} className="bg-[#0C0E12] border border-[#222530] rounded-xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#F4F4F5]">{c.name}</h3>
                    <span className="font-mono text-xs text-rose-400">“{c.overlayText}”</span>
                  </div>
                  <p className="text-xs text-[#D4D4D8] leading-relaxed">{c.visualConcept}</p>
                  <p className="text-xs text-[#91919D]">Composition: {c.composition}</p>
                  <p className="text-xs text-[#91919D]">Palette: {c.colorPalette}</p>
                  <div className="bg-[#111318] border border-[#1E212B] rounded-lg p-3 text-xs text-[#A1A1AA] font-mono leading-relaxed">
                    {c.imagePrompt}
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <CopyButton text={c.imagePrompt} label="Copy prompt" />
                    <Button variant="secondary" size="sm" onClick={() => handleSave(c)}>
                      <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Save concept</span>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel className="lg:col-span-5 space-y-4">
          <h2 className="text-base font-semibold text-[#F4F4F5]">Multimodal thumbnail critique</h2>
          <p className="text-xs text-[#91919D] leading-relaxed">
            Upload a draft JPEG, PNG, or WebP thumbnail to receive contrast, focal clarity, and mobile legibility feedback.
          </p>
          <label className="flex flex-col items-center justify-center gap-2 border border-dashed border-[#2F3342] rounded-xl p-6 text-center hover:bg-[#151821] transition-colors cursor-pointer">
            <Upload className="w-5 h-5 text-[#A1A1AA]" aria-hidden="true" />
            <span className="text-xs text-[#D4D4D8]">Choose thumbnail image (16:9)</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} className="sr-only" />
          </label>
          {uploadPreview && (
            <div className="space-y-3">
              <img src={uploadPreview} alt="Uploaded thumbnail draft preview" className="w-full aspect-video object-cover rounded-lg border border-[#222530]" />
              <Button onClick={handleCritique} loading={critiqueLoading} className="w-full">
                Critique uploaded thumbnail
              </Button>
            </div>
          )}
          {critique && (
            <div className="bg-[#0C0E12] border border-[#222530] rounded-xl p-4">
              <SafeMarkdown content={critique} />
            </div>
          )}
        </Panel>
      </div>

      {/* Reference / Saved concepts showcase */}
      <div className="space-y-3 pt-4 border-t border-[#1E212B]">
        <h2 className="text-base font-semibold text-[#F4F4F5]">Saved concepts & framing references</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {savedThumbnails.map((t, i) => (
            <div key={t.id} className="bg-[#111318] border border-[#20232D] rounded-xl overflow-hidden flex flex-col">
              <div className="relative aspect-video">
                <ResilientImage
                  src={i % 2 === 0 ? THUMB_TECH_IMAGE : THUMB_STUDIO_IMAGE}
                  alt={t.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent flex items-end p-4">
                  <span className="text-lg font-extrabold tracking-tight text-white uppercase">
                    {t.overlayText || 'CONCEPT'}
                  </span>
                </div>
              </div>
              <div className="p-4 space-y-1.5 flex-1">
                <p className="text-sm font-medium text-[#F4F4F5]">{t.title}</p>
                <p className="text-xs text-[#91919D] line-clamp-2">{t.concept}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
