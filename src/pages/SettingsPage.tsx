import React, { useState } from 'react';
import { Download } from 'lucide-react';
import {
  Button,
  Field,
  NoticeBanner,
  Panel,
  SectionHeader,
  inputClass,
} from '../components/ui/Primitives';
import { downloadTextFile } from '../lib/api';
import type { IntegrationStatus, WorkspaceProfile } from '../types';

export function SettingsPage({
  profile,
  integrations,
  onSaveProfile,
}: {
  profile: WorkspaceProfile;
  integrations: IntegrationStatus;
  onSaveProfile: (profile: WorkspaceProfile) => Promise<void>;
}) {
  const [form, setForm] = useState<WorkspaceProfile>(profile);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await onSaveProfile(form);
      setNotice('Workspace defaults saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Settings & Integrations"
        description="Configure your channel voice, review YouTube Data API v3 & Analytics API setup, and export the database schema."
      />

      {error && <NoticeBanner tone="error" message={error} onDismiss={() => setError(null)} />}
      {notice && <NoticeBanner tone="success" message={notice} onDismiss={() => setNotice(null)} />}

      <Panel className="space-y-4">
        <h2 className="text-base font-semibold text-[#F4F4F5]">Channel defaults</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <Field label="Channel name" htmlFor="set-name">
              <input id="set-name" type="text" value={form.channelName} onChange={(e) => setForm({ ...form, channelName: e.target.value })} className={inputClass} />
            </Field>
            <Field label="Primary niche" htmlFor="set-niche">
              <input id="set-niche" type="text" value={form.niche} onChange={(e) => setForm({ ...form, niche: e.target.value })} className={inputClass} />
            </Field>
            <Field label="Brand voice" htmlFor="set-voice">
              <input id="set-voice" type="text" value={form.brandVoice} onChange={(e) => setForm({ ...form, brandVoice: e.target.value })} className={inputClass} />
            </Field>
            <Field label="Upload cadence" htmlFor="set-cadence">
              <input id="set-cadence" type="text" value={form.uploadCadence} onChange={(e) => setForm({ ...form, uploadCadence: e.target.value })} className={inputClass} />
            </Field>
          </div>
          <Field label="Target audience" htmlFor="set-aud">
            <textarea id="set-aud" rows={2} value={form.targetAudience} onChange={(e) => setForm({ ...form, targetAudience: e.target.value })} className={inputClass} />
          </Field>
          <div className="flex justify-end">
            <Button type="submit" loading={saving}>
              Save defaults
            </Button>
          </div>
        </form>
      </Panel>

      <Panel className="space-y-4">
        <h2 className="text-base font-semibold text-[#F4F4F5]">YouTube Data API v3 & Analytics OAuth</h2>
        <p className="text-sm text-[#A1A1AA] leading-relaxed">
          Creator AI never simulates a connected YouTube account or invents live analytics. To connect a real channel with minimum required read permissions:
        </p>
        <div className="grid sm:grid-cols-2 gap-3 text-xs">
          {[
            { label: 'AI engine', ready: integrations.geminiConfigured, note: 'Configured automatically via server secrets' },
            { label: 'PostgreSQL database', ready: integrations.databaseConfigured, note: 'Managed Cloud SQL with 14 relational tables' },
            { label: 'YouTube OAuth 2.0', ready: integrations.youtubeOAuthConfigured, note: 'Set YOUTUBE_OAUTH_CLIENT_ID & SECRET to enable live sync' },
            { label: 'Stripe billing', ready: integrations.stripeConfigured, note: 'Set STRIPE_SECRET_KEY to enable live paid checkout' },
          ].map((item) => (
            <div key={item.label} className="bg-[#0C0E12] border border-[#222530] rounded-lg p-3.5 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-[#F4F4F5]">{item.label}</span>
                <span className={item.ready ? 'text-emerald-400' : 'text-amber-400'}>
                  {item.ready ? 'Ready' : 'Setup required'}
                </span>
              </div>
              <p className="text-[#71717A]">{item.note}</p>
            </div>
          ))}
        </div>
        <div className="bg-[#0C0E12] border border-[#222530] rounded-lg p-4 text-xs text-[#A1A1AA] space-y-1.5 leading-relaxed">
          <p className="font-medium text-[#E4E4E7]">Required YouTube OAuth scopes (least privilege)</p>
          <p className="font-mono text-[11px]">youtube.readonly · yt-analytics.readonly</p>
          <p>Video uploads and metadata updates remain gated behind explicit confirmation before any write request.</p>
        </div>
      </Panel>

      <Panel className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-[#F4F4F5]">Supabase-compatible RLS schema</h2>
          <p className="text-xs text-[#91919D]">
            Live data runs on Cloud SQL PostgreSQL (14 tables). A matching Supabase SQL file with Row Level Security policies is included at <code className="font-mono text-[#D4D4D8]">/supabase/schema.sql</code>.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href="/creator-ai-source.zip"
            download="creator-ai-source.zip"
            className="inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 bg-rose-600 hover:bg-rose-500 text-white text-xs px-3 py-1.5 min-h-[34px]"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Download ZIP</span>
          </a>
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              downloadTextFile(
                'creator-ai-supabase-checklist.md',
                '# Creator AI Database Setup\n\nCopy `/supabase/schema.sql` from the repository into your Supabase SQL Editor to provision all 14 tables with Row Level Security enabled.\n'
              )
            }
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Download guide</span>
          </Button>
        </div>
      </Panel>
    </div>
  );
}
