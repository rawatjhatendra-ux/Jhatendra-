import React, { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  Button,
  Field,
  NoticeBanner,
  Panel,
  SafeMarkdown,
  SectionHeader,
  inputClass,
} from '../components/ui/Primitives';
import { apiRequest } from '../lib/api';
import type { AnalyticsSnapshotItem } from '../types';

export function AnalyticsPage({
  snapshots,
  isDemoData,
  onAddSnapshot,
}: {
  snapshots: AnalyticsSnapshotItem[];
  isDemoData: boolean;
  onAddSnapshot: (snap: Omit<AnalyticsSnapshotItem, 'id' | 'source'>) => Promise<void>;
}) {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [views, setViews] = useState('');
  const [subscribers, setSubscribers] = useState('');
  const [watchHours, setWatchHours] = useState('');
  const [ctr, setCtr] = useState('');
  const [retention, setRetention] = useState('');
  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAdvice, setAiAdvice] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const latest = snapshots[snapshots.length - 1];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!views || !subscribers || !watchHours) {
      setError('Enter views, subscribers, and watch time hours to log a snapshot.');
      return;
    }
    setError(null);
    setNotice(null);
    setSaving(true);
    try {
      await onAddSnapshot({
        snapshotDate: date,
        views: Math.max(0, Number(views)),
        subscribers: Math.max(0, Number(subscribers)),
        watchTimeHours: Math.max(0, Number(watchHours)),
        ctrPercent: ctr.trim() || '0.0',
        avgRetentionPercent: retention.trim() || '0.0',
      });
      setViews('');
      setSubscribers('');
      setWatchHours('');
      setCtr('');
      setRetention('');
      setNotice('Analytics snapshot recorded.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save snapshot.');
    } finally {
      setSaving(false);
    }
  };

  const handleAnalyze = async () => {
    if (snapshots.length === 0) {
      setError('Log at least one analytics snapshot first.');
      return;
    }
    setError(null);
    setAiLoading(true);
    try {
      const table = snapshots
        .map(
          (s) =>
            `${s.snapshotDate}: ${s.views} views, ${s.subscribers} subs, ${s.watchTimeHours} watch hrs, ${s.ctrPercent}% CTR, ${s.avgRetentionPercent}% retention (${s.source})`
        )
        .join('\n');
      const res = await apiRequest<{ output: string }>('/api/ai/analytics', {
        body: {
          prompt: `Analyze these YouTube snapshots strictly based on the provided numbers. Do not invent any metrics. Identify trends, risks, and 3 prioritized experiments:\n\n${table}`,
        },
      });
      setAiAdvice(res.output);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not analyze snapshots.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Analytics"
        description="Track views, subscribers, watch time, click-through rate, and retention. Live YouTube sync requires YouTube Data & Analytics OAuth."
        action={
          <Button onClick={handleAnalyze} loading={aiLoading}>
            Analyze trends with AI
          </Button>
        }
      />

      {isDemoData && (
        <NoticeBanner
          tone="info"
          message="Demo Preview Data: The chart below displays clearly labeled sample records until you connect YouTube Analytics OAuth or log your own real snapshots."
        />
      )}

      {error && <NoticeBanner tone="error" message={error} onDismiss={() => setError(null)} />}
      {notice && <NoticeBanner tone="success" message={notice} onDismiss={() => setNotice(null)} />}

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-px bg-[#20232D] border border-[#20232D] rounded-xl overflow-hidden">
        {[
          { label: 'Views', value: latest ? latest.views.toLocaleString() : '—' },
          { label: 'Subscribers', value: latest ? latest.subscribers.toLocaleString() : '—' },
          { label: 'Watch time (hrs)', value: latest ? latest.watchTimeHours.toLocaleString() : '—' },
          { label: 'CTR', value: latest ? `${latest.ctrPercent}%` : '—' },
          { label: 'Avg retention', value: latest ? `${latest.avgRetentionPercent}%` : '—' },
        ].map((m) => (
          <div key={m.label} className="bg-[#111318] px-5 py-4">
            <p className="text-xs text-[#91919D]">{m.label}</p>
            <p className="text-xl font-semibold font-mono tabular-nums text-[#F4F4F5] mt-1">{m.value}</p>
          </div>
        ))}
      </div>

      <Panel className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#F4F4F5]">
            Views & watch time trend {isDemoData ? '(Demo Preview)' : ''}
          </h2>
          <span className="text-xs text-[#71717A] font-mono tabular-nums">{snapshots.length} snapshots</span>
        </div>
        <div className="h-[290px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={snapshots} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="viewsFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#e11d48" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#e11d48" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#1E212B" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="snapshotDate" tick={{ fill: '#91919D', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#91919D', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ backgroundColor: '#111318', border: '1px solid #272B38', borderRadius: 8, fontSize: 12 }}
                labelStyle={{ color: '#F4F4F5' }}
              />
              <Area type="monotone" dataKey="views" stroke="#e11d48" strokeWidth={2} fill="url(#viewsFill)" isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      {aiAdvice && (
        <Panel className="space-y-3">
          <h2 className="text-base font-semibold text-[#F4F4F5]">Analytics Agent diagnosis</h2>
          <SafeMarkdown content={aiAdvice} />
        </Panel>
      )}

      <Panel className="space-y-4">
        <h2 className="text-base font-semibold text-[#F4F4F5]">Log verified snapshot from YouTube Studio</h2>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Field label="Date" htmlFor="an-date">
              <input id="an-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} />
            </Field>
            <Field label="Views" htmlFor="an-views">
              <input id="an-views" type="number" min="0" value={views} onChange={(e) => setViews(e.target.value)} placeholder="54600" className={inputClass} />
            </Field>
            <Field label="Subscribers" htmlFor="an-subs">
              <input id="an-subs" type="number" min="0" value={subscribers} onChange={(e) => setSubscribers(e.target.value)} placeholder="17480" className={inputClass} />
            </Field>
            <Field label="Watch time (hrs)" htmlFor="an-hrs">
              <input id="an-hrs" type="number" min="0" value={watchHours} onChange={(e) => setWatchHours(e.target.value)} placeholder="3410" className={inputClass} />
            </Field>
            <Field label="CTR %" htmlFor="an-ctr">
              <input id="an-ctr" type="text" value={ctr} onChange={(e) => setCtr(e.target.value)} placeholder="6.8" className={inputClass} />
            </Field>
            <Field label="Avg retention %" htmlFor="an-ret">
              <input id="an-ret" type="text" value={retention} onChange={(e) => setRetention(e.target.value)} placeholder="51.4" className={inputClass} />
            </Field>
          </div>
          <div className="flex justify-end">
            <Button type="submit" loading={saving}>
              Save snapshot
            </Button>
          </div>
        </form>
      </Panel>
    </div>
  );
}
