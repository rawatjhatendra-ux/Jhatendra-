import React from 'react';
import {
  ArrowRight,
  CalendarDays,
  Compass,
  FileText,
  FolderKanban,
  MessageSquare,
  Search,
} from 'lucide-react';
import {
  Button,
  EmptyState,
  NoticeBanner,
  Panel,
  SectionHeader,
} from '../components/ui/Primitives';
import type {
  AnalyticsSnapshotItem,
  CalendarItem,
  PageId,
  ProductionTaskItem,
  ProjectItem,
  SubscriptionState,
  WorkspaceProfile,
} from '../types';

export function DashboardPage({
  profile,
  isSignedIn,
  isDemoData,
  projects,
  calendar,
  tasks,
  snapshots,
  subscription,
  onNavigate,
  onToggleTask,
}: {
  profile: WorkspaceProfile;
  isSignedIn: boolean;
  isDemoData: boolean;
  projects: ProjectItem[];
  calendar: CalendarItem[];
  tasks: ProductionTaskItem[];
  snapshots: AnalyticsSnapshotItem[];
  subscription: SubscriptionState;
  onNavigate: (page: PageId) => void;
  onToggleTask: (id: number, completed: boolean) => void;
}) {
  const latest = snapshots[snapshots.length - 1];
  const upcoming = calendar.filter((c) => c.status !== 'published').slice(0, 4);
  const openTasks = tasks.filter((t) => !t.completed).length;

  return (
    <div className="space-y-8">
      <SectionHeader
        title={`Welcome back${profile.channelName ? `, ${profile.channelName}` : ''}`}
        description={`${profile.niche || 'YouTube creator workspace'} · ${profile.uploadCadence || 'Custom upload schedule'}`}
        action={
          <>
            <Button variant="secondary" onClick={() => onNavigate('projects')}>
              New project
            </Button>
            <Button onClick={() => onNavigate('master')}>
              Ask Creator Master
            </Button>
          </>
        }
      />

      {isDemoData && (
        <NoticeBanner
          tone="info"
          message="Showing clearly labeled Demo Preview metrics because no live YouTube channel is connected yet. Connect YouTube OAuth or log real snapshots in Analytics, and sign in to sync your database."
        />
      )}

      {/* Full-width 4-column metric strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#20232D] border border-[#20232D] rounded-xl overflow-hidden">
        {[
          {
            label: isDemoData ? 'Total views (demo preview)' : 'Total views',
            value: latest ? latest.views.toLocaleString() : '—',
            sub: latest ? `Snapshot ${latest.snapshotDate}` : 'No snapshot yet',
          },
          {
            label: isDemoData ? 'Subscribers (demo preview)' : 'Subscribers',
            value: latest ? latest.subscribers.toLocaleString() : '—',
            sub: latest ? `CTR ${latest.ctrPercent}%` : 'Connect YouTube',
          },
          {
            label: isDemoData ? 'Watch time hrs (demo preview)' : 'Watch time (hrs)',
            value: latest ? latest.watchTimeHours.toLocaleString() : '—',
            sub: latest ? `Retention ${latest.avgRetentionPercent}%` : 'Connect YouTube',
          },
          {
            label: 'AI credits remaining',
            value: String(Math.max(0, subscription.monthlyCreditLimit - subscription.creditsUsed)),
            sub: `${subscription.plan.charAt(0).toUpperCase() + subscription.plan.slice(1)} plan · ${isSignedIn ? 'Synced' : 'Local preview'}`,
          },
        ].map((metric) => (
          <div key={metric.label} className="bg-[#111318] px-5 py-5 space-y-1">
            <p className="text-xs text-[#91919D]">{metric.label}</p>
            <p className="text-2xl font-semibold font-mono tabular-nums text-[#F4F4F5]">
              {metric.value}
            </p>
            <p className="text-xs text-[#71717A] tabular-nums">{metric.sub}</p>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { id: 'master' as PageId, title: 'Creator Master', desc: 'Coordinate all 10 agents', icon: MessageSquare },
          { id: 'research' as PageId, title: 'Research ideas', desc: 'Grounded web trend briefs', icon: Compass },
          { id: 'scripts' as PageId, title: 'Write a script', desc: 'Hooks, scenes & voiceover', icon: FileText },
          { id: 'seo' as PageId, title: 'Optimize SEO', desc: 'Titles, tags & checklist', icon: Search },
        ].map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.id}
              type="button"
              onClick={() => onNavigate(action.id)}
              className="text-left bg-[#111318] hover:bg-[#161922] border border-[#20232D] rounded-xl p-4 flex items-start justify-between gap-3 transition-colors cursor-pointer"
            >
              <div className="space-y-1">
                <p className="text-sm font-medium text-[#F4F4F5]">{action.title}</p>
                <p className="text-xs text-[#91919D]">{action.desc}</p>
              </div>
              <Icon className="w-4 h-4 text-[#71717A] shrink-0 mt-0.5" aria-hidden="true" />
            </button>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Recent projects */}
        <Panel className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#F4F4F5]">Recent projects</h2>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="text-xs text-rose-400 hover:text-rose-300 inline-flex items-center gap-1 cursor-pointer"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
          {projects.length === 0 ? (
            <EmptyState
              title="No projects yet"
              description="Create your first video project or run the 11-step autonomous workflow."
              action={<Button onClick={() => onNavigate('projects')}>Create project</Button>}
            />
          ) : (
            <div className="divide-y divide-[#1D202A]">
              {projects.slice(0, 5).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onNavigate('projects')}
                  className="w-full py-3.5 flex items-center justify-between gap-4 text-left hover:bg-[#151820] -mx-2 px-2 rounded-lg transition-colors cursor-pointer"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm font-medium text-[#F4F4F5] truncate">{p.title}</p>
                    <p className="text-xs text-[#91919D] truncate">
                      {p.folder} · {p.status} · Target {p.targetPublishDate || 'Unscheduled'}
                    </p>
                  </div>
                  <FolderKanban className="w-4 h-4 text-[#71717A] shrink-0" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </Panel>

        {/* Upcoming content + Tasks */}
        <Panel className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#F4F4F5]">Upcoming schedule</h2>
              <button
                type="button"
                onClick={() => onNavigate('calendar')}
                className="text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
              >
                Calendar
              </button>
            </div>
            {upcoming.length === 0 ? (
              <p className="text-xs text-[#71717A]">No uploads scheduled yet.</p>
            ) : (
              <div className="divide-y divide-[#1D202A]">
                {upcoming.map((item) => (
                  <div key={item.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm text-[#E4E4E7] truncate">{item.title}</p>
                      <p className="text-xs text-[#71717A]">
                        {item.format} · {item.status}
                      </p>
                    </div>
                    <span className="font-mono tabular-nums text-xs text-[#A1A1AA] whitespace-nowrap shrink-0">
                      {item.scheduledDate}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3 pt-4 border-t border-[#1D202A]">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#F4F4F5]">Production tasks</h3>
              <span className="text-xs font-mono tabular-nums text-[#71717A]">{openTasks} open</span>
            </div>
            <div className="space-y-2">
              {tasks.slice(0, 4).map((task) => (
                <label
                  key={task.id}
                  className="flex items-start gap-2.5 text-sm cursor-pointer select-none"
                >
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={(e) => onToggleTask(task.id, e.target.checked)}
                    className="mt-1 rounded border-[#333847] bg-[#0C0E12] accent-rose-600"
                  />
                  <span className={task.completed ? 'line-through text-[#71717A]' : 'text-[#D4D4D8]'}>
                    {task.title}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </Panel>
      </div>

      {/* Recommendations row */}
      <Panel className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#F4F4F5]">Recommended next actions</h2>
          <CalendarDays className="w-4 h-4 text-[#71717A]" aria-hidden="true" />
        </div>
        <div className="grid md:grid-cols-3 gap-6 pt-1 text-sm">
          <div className="space-y-1.5">
            <p className="font-medium text-[#E4E4E7]">01. Run competitor gap research</p>
            <p className="text-xs text-[#91919D] leading-relaxed">
              Use Google Search grounding inside Research Studio to find timely topics competitors have not covered yet.
            </p>
            <button type="button" onClick={() => onNavigate('research')} className="text-xs text-rose-400 hover:underline cursor-pointer">
              Open Research Studio
            </button>
          </div>
          <div className="space-y-1.5">
            <p className="font-medium text-[#E4E4E7]">02. Repurpose your flagship script</p>
            <p className="text-xs text-[#91919D] leading-relaxed">
              Convert one long-form script into 3 vertical Shorts scripts with punchy 2-second opening hooks.
            </p>
            <button type="button" onClick={() => onNavigate('shorts')} className="text-xs text-rose-400 hover:underline cursor-pointer">
              Open Shorts Studio
            </button>
          </div>
          <div className="space-y-1.5">
            <p className="font-medium text-[#E4E4E7]">03. Critique your next thumbnail</p>
            <p className="text-xs text-[#91919D] leading-relaxed">
              Upload a draft JPEG or PNG thumbnail to receive mobile legibility and contrast notes before publishing.
            </p>
            <button type="button" onClick={() => onNavigate('thumbnails')} className="text-xs text-rose-400 hover:underline cursor-pointer">
              Open Thumbnail Studio
            </button>
          </div>
        </div>
      </Panel>
    </div>
  );
}
