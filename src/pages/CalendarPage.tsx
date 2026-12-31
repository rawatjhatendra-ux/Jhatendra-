import React, { useState } from 'react';
import { Trash2, Bell } from 'lucide-react';
import {
  Button,
  EmptyState,
  Field,
  NoticeBanner,
  Panel,
  SafeMarkdown,
  SectionHeader,
  inputClass,
} from '../components/ui/Primitives';
import { apiRequest } from '../lib/api';
import type { CalendarItem, WorkspaceProfile } from '../types';

export function CalendarPage({
  items,
  profile,
  onAddItem,
  onUpdateStatus,
  onDeleteItem,
}: {
  items: CalendarItem[];
  profile: WorkspaceProfile;
  onAddItem: (item: Omit<CalendarItem, 'id'>) => Promise<void>;
  onUpdateStatus: (id: number, status: CalendarItem['status']) => Promise<void>;
  onDeleteItem: (id: number) => Promise<void>;
}) {
  const [title, setTitle] = useState('');
  const [format, setFormat] = useState<CalendarItem['format']>('long-form');
  const [status, setStatus] = useState<CalendarItem['status']>('planned');
  const [scheduledDate, setScheduledDate] = useState('2027-01-30');
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [filter, setFilter] = useState<'all' | CalendarItem['format']>('all');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [planLoading, setPlanLoading] = useState(false);
  const [aiPlan, setAiPlan] = useState('');

  const filtered = items
    .filter((i) => filter === 'all' || i.format === filter)
    .sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 2) {
      setError('Enter a video title to schedule.');
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await onAddItem({
        title: title.trim(),
        format,
        status,
        scheduledDate,
        reminderEnabled,
        notes: '',
      });
      setTitle('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to schedule item.');
    } finally {
      setSaving(false);
    }
  };

  const handleGeneratePlan = async () => {
    setError(null);
    setPlanLoading(true);
    try {
      const res = await apiRequest<{ output: string }>('/api/ai/calendar', {
        body: {
          prompt: `Create a realistic 4-week YouTube publishing calendar for niche "${profile.niche}" with cadence "${profile.uploadCadence}". Balance search tutorials, browse stories, and Shorts with concrete milestone deadlines.`,
        },
      });
      setAiPlan(res.output);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not generate calendar plan.');
    } finally {
      setPlanLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Content Calendar"
        description="Manage your weekly and monthly publishing pipeline, upload reminders, and production statuses."
        action={
          <Button variant="secondary" onClick={handleGeneratePlan} loading={planLoading}>
            Draft monthly AI plan
          </Button>
        }
      />

      {error && <NoticeBanner tone="error" message={error} onDismiss={() => setError(null)} />}

      <Panel>
        <form onSubmit={handleAdd} className="grid sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
          <div className="lg:col-span-4">
            <Field label="Video title" htmlFor="cal-title">
              <input id="cal-title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., 5 DaVinci Audio Tricks" className={inputClass} />
            </Field>
          </div>
          <div className="lg:col-span-2">
            <Field label="Format" htmlFor="cal-format">
              <select id="cal-format" value={format} onChange={(e) => setFormat(e.target.value as CalendarItem['format'])} className={inputClass}>
                <option value="long-form">Long-form</option>
                <option value="short">Short</option>
                <option value="live">Live</option>
                <option value="community">Community</option>
              </select>
            </Field>
          </div>
          <div className="lg:col-span-2">
            <Field label="Status" htmlFor="cal-status">
              <select id="cal-status" value={status} onChange={(e) => setStatus(e.target.value as CalendarItem['status'])} className={inputClass}>
                <option value="planned">Planned</option>
                <option value="scripting">Scripting</option>
                <option value="filming">Filming</option>
                <option value="editing">Editing</option>
                <option value="scheduled">Scheduled</option>
                <option value="published">Published</option>
              </select>
            </Field>
          </div>
          <div className="lg:col-span-2">
            <Field label="Publish date" htmlFor="cal-date">
              <input id="cal-date" type="date" value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)} className={inputClass} />
            </Field>
          </div>
          <div className="lg:col-span-2">
            <Button type="submit" loading={saving} className="w-full">
              Add slot
            </Button>
          </div>
        </form>
        <label className="mt-3 inline-flex items-center gap-2 text-xs text-[#91919D] cursor-pointer">
          <input type="checkbox" checked={reminderEnabled} onChange={(e) => setReminderEnabled(e.target.checked)} className="accent-rose-600" />
          <span>Enable upload reminder marker</span>
        </label>
      </Panel>

      <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#111318] border border-[#20232D] rounded-lg">
        {(['all', 'long-form', 'short', 'live', 'community'] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize whitespace-nowrap shrink-0 cursor-pointer ${
              filter === f ? 'bg-[#222633] text-[#F4F4F5]' : 'text-[#91919D] hover:text-[#F4F4F5]'
            }`}
          >
            {f === 'all' ? 'All formats' : f}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No uploads match this filter" description="Add a publishing slot above or switch format filters." />
      ) : (
        <Panel className="overflow-x-auto p-0">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#20232D] text-xs text-[#91919D]">
                <th className="py-3 px-5 font-medium">Publish Date</th>
                <th className="py-3 px-4 font-medium">Title</th>
                <th className="py-3 px-4 font-medium">Format</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-5 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A1D26]">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-[#151821] transition-colors">
                  <td className="py-3 px-5 font-mono tabular-nums text-xs text-[#A1A1AA] whitespace-nowrap">
                    {item.scheduledDate}
                  </td>
                  <td className="py-3 px-4 text-[#F4F4F5] font-medium min-w-[200px]">
                    <div className="flex items-center gap-2">
                      <span>{item.title}</span>
                      {item.reminderEnabled && <Bell className="w-3.5 h-3.5 text-[#71717A] shrink-0" aria-label="Reminder enabled" />}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#A1A1AA] capitalize">{item.format}</td>
                  <td className="py-3 px-4">
                    <select
                      aria-label={`Status for ${item.title}`}
                      value={item.status}
                      onChange={(e) => onUpdateStatus(item.id, e.target.value as CalendarItem['status'])}
                      className="bg-[#0C0E12] border border-[#272B38] rounded-md px-2 py-1 text-xs text-[#E4E4E7]"
                    >
                      <option value="planned">Planned</option>
                      <option value="scripting">Scripting</option>
                      <option value="filming">Filming</option>
                      <option value="editing">Editing</option>
                      <option value="scheduled">Scheduled</option>
                      <option value="published">Published</option>
                    </select>
                  </td>
                  <td className="py-3 px-5 text-right">
                    <button
                      type="button"
                      onClick={() => onDeleteItem(item.id)}
                      aria-label={`Delete ${item.title}`}
                      className="p-1.5 text-[#71717A] hover:text-red-400 rounded-md cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      )}

      {aiPlan && (
        <Panel className="space-y-3">
          <h2 className="text-base font-semibold text-[#F4F4F5]">AI monthly calendar blueprint</h2>
          <SafeMarkdown content={aiPlan} />
        </Panel>
      )}
    </div>
  );
}
