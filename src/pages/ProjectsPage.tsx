import React, { useState } from 'react';
import { CheckCircle2, Trash2, Play, FolderPlus } from 'lucide-react';
import {
  Button,
  EmptyState,
  Field,
  NoticeBanner,
  Panel,
  SectionHeader,
  inputClass,
} from '../components/ui/Primitives';
import { apiRequest, downloadTextFile } from '../lib/api';
import { AUTONOMOUS_WORKFLOW_STEPS, buildSafeMarkdownExport } from '../lib/agentRouter';
import type { ProjectItem, WorkspaceProfile } from '../types';

interface WorkflowPack {
  understoodGoal: string;
  researchSummary: string;
  videoAngles: string[];
  selectedAngle: string;
  scriptOutline: string;
  titleOptions: string[];
  description: string;
  thumbnailConcepts: string[];
  shortsIdeas: string[];
  publishingChecklist: string[];
}

export function ProjectsPage({
  projects,
  profile,
  onCreateProject,
  onDeleteProject,
}: {
  projects: ProjectItem[];
  profile: WorkspaceProfile;
  onCreateProject: (project: Omit<ProjectItem, 'id'>) => Promise<void>;
  onDeleteProject: (id: number) => Promise<void>;
}) {
  const [title, setTitle] = useState('');
  const [folder, setFolder] = useState('Q1 Flagship');
  const [targetDate, setTargetDate] = useState('2027-02-02');
  const [selectedFolder, setSelectedFolder] = useState('all');
  const [saving, setSaving] = useState(false);

  // Autonomous 11-step workflow state
  const [workflowTopic, setWorkflowTopic] = useState('');
  const [workflowRunning, setWorkflowRunning] = useState(false);
  const [completedStepIdx, setCompletedStepIdx] = useState(-1);
  const [pack, setPack] = useState<WorkflowPack | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const folders = ['all', ...Array.from(new Set(projects.map((p) => p.folder)))];
  const visibleProjects = projects.filter((p) => selectedFolder === 'all' || p.folder === selectedFolder);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 2) {
      setError('Enter a project title.');
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await onCreateProject({
        title: title.trim(),
        folder: folder.trim() || 'General',
        topic: title.trim(),
        status: 'idea',
        description: '',
        targetPublishDate: targetDate,
      });
      setTitle('');
      setNotice('Project created.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create project.');
    } finally {
      setSaving(false);
    }
  };

  const handleRunWorkflow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (workflowTopic.trim().length < 4) {
      setError('Describe your next video topic to launch the autonomous workflow.');
      return;
    }
    setError(null);
    setNotice(null);
    setPack(null);
    setWorkflowRunning(true);
    setCompletedStepIdx(0);

    const stepTimer = setInterval(() => {
      setCompletedStepIdx((prev) => (prev < 8 ? prev + 1 : prev));
    }, 650);

    try {
      const res = await apiRequest<{ pack: WorkflowPack }>('/api/ai/workflow', {
        body: {
          topic: workflowTopic.trim(),
          niche: profile.niche,
          audience: profile.targetAudience,
        },
      });
      clearInterval(stepTimer);
      setCompletedStepIdx(AUTONOMOUS_WORKFLOW_STEPS.length - 1);
      setPack(res.pack);

      await onCreateProject({
        title: res.pack.titleOptions[0] || workflowTopic.trim(),
        folder: 'Automated Packs',
        topic: workflowTopic.trim(),
        status: 'scripting',
        description: res.pack.understoodGoal,
        targetPublishDate: targetDate,
        workflowState: res.pack as unknown as Record<string, unknown>,
      });
      setNotice('Full 11-step production pack generated and saved as a new project.');
    } catch (err) {
      clearInterval(stepTimer);
      setError(err instanceof Error ? err.message : 'Workflow execution failed.');
    } finally {
      setWorkflowRunning(false);
    }
  };

  const exportPack = () => {
    if (!pack) return;
    const md = buildSafeMarkdownExport(pack.titleOptions[0] || workflowTopic, [
      { heading: 'Goal & Audience', body: pack.understoodGoal },
      { heading: 'Research Summary', body: pack.researchSummary },
      { heading: 'Selected Angle', body: pack.selectedAngle },
      { heading: 'Script Outline', body: pack.scriptOutline },
      { heading: 'Title Options', body: pack.titleOptions.map((t) => `- ${t}`).join('\n') },
      { heading: 'Description', body: pack.description },
      { heading: 'Thumbnail Concepts', body: pack.thumbnailConcepts.map((c) => `- ${c}`).join('\n') },
      { heading: 'Shorts Ideas', body: pack.shortsIdeas.map((s) => `- ${s}`).join('\n') },
      { heading: 'Publishing Checklist', body: pack.publishingChecklist.map((c) => `- [ ] ${c}`).join('\n') },
    ]);
    downloadTextFile('creator-ai-video-pack.md', md);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Projects & Autonomous Workflow"
        description="Organize video projects into folders or run the 11-step workflow to prepare a complete video pack from one prompt."
      />

      {error && <NoticeBanner tone="error" message={error} onDismiss={() => setError(null)} />}
      {notice && <NoticeBanner tone="success" message={notice} onDismiss={() => setNotice(null)} />}

      {/* Autonomous 11-step workflow runner */}
      <Panel className="space-y-5">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-[#F4F4F5]">Autonomous video preparation workflow</h2>
          <p className="text-xs text-[#91919D]">
            Example: “Prepare my next YouTube video about the best AI tools for solo creators.”
          </p>
        </div>
        <form onSubmit={handleRunWorkflow} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            aria-label="Video topic for autonomous workflow"
            value={workflowTopic}
            onChange={(e) => setWorkflowTopic(e.target.value)}
            placeholder="Prepare my next YouTube video about..."
            className={inputClass}
          />
          <Button type="submit" loading={workflowRunning}>
            <Play className="w-4 h-4" aria-hidden="true" />
            <span>Run workflow</span>
          </Button>
        </form>

        {(workflowRunning || pack) && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-2">
            {AUTONOMOUS_WORKFLOW_STEPS.map((step, i) => {
              const done = i <= completedStepIdx;
              return (
                <div
                  key={step}
                  className={`flex items-center gap-2 text-xs px-3 py-2 rounded-lg border ${
                    done
                      ? 'bg-emerald-950/25 border-emerald-900/50 text-emerald-200'
                      : 'bg-[#0C0E12] border-[#1F222C] text-[#71717A]'
                  }`}
                >
                  <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${done ? 'text-emerald-400' : 'text-[#3F3F46]'}`} aria-hidden="true" />
                  <span className="truncate">{`${i + 1}. ${step}`}</span>
                </div>
              );
            })}
          </div>
        )}

        {pack && (
          <div className="space-y-4 pt-4 border-t border-[#20232D]">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-[#F4F4F5]">Generated pack preview</h3>
              <Button variant="secondary" size="sm" onClick={exportPack}>
                Export full pack
              </Button>
            </div>
            <div className="grid md:grid-cols-2 gap-4 text-xs text-[#D4D4D8]">
              <div className="space-y-1.5">
                <p className="font-semibold text-[#F4F4F5]">Title options</p>
                <ul className="list-disc pl-4 space-y-1 text-[#A1A1AA]">
                  {pack.titleOptions.map((t) => <li key={t}>{t}</li>)}
                </ul>
              </div>
              <div className="space-y-1.5">
                <p className="font-semibold text-[#F4F4F5]">Thumbnail concepts</p>
                <ul className="list-disc pl-4 space-y-1 text-[#A1A1AA]">
                  {pack.thumbnailConcepts.map((c) => <li key={c}>{c}</li>)}
                </ul>
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <p className="font-semibold text-[#F4F4F5]">Script outline</p>
                <p className="whitespace-pre-wrap text-[#A1A1AA] leading-relaxed">{pack.scriptOutline}</p>
              </div>
            </div>
          </div>
        )}
      </Panel>

      {/* Manual project creation */}
      <Panel>
        <form onSubmit={handleCreate} className="grid sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
          <div className="lg:col-span-5">
            <Field label="Project title" htmlFor="proj-title">
              <input id="proj-title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Documentary on Indie Camera Gear" className={inputClass} />
            </Field>
          </div>
          <div className="lg:col-span-3">
            <Field label="Folder" htmlFor="proj-folder">
              <input id="proj-folder" type="text" value={folder} onChange={(e) => setFolder(e.target.value)} className={inputClass} />
            </Field>
          </div>
          <div className="lg:col-span-2">
            <Field label="Target date" htmlFor="proj-date">
              <input id="proj-date" type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} className={inputClass} />
            </Field>
          </div>
          <div className="lg:col-span-2">
            <Button type="submit" loading={saving} className="w-full">
              <FolderPlus className="w-4 h-4" aria-hidden="true" />
              <span>Create</span>
            </Button>
          </div>
        </form>
      </Panel>

      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#111318] border border-[#20232D] rounded-lg w-fit">
        {folders.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setSelectedFolder(f)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
              selectedFolder === f ? 'bg-[#222633] text-[#F4F4F5]' : 'text-[#91919D] hover:text-[#F4F4F5]'
            }`}
          >
            {f === 'all' ? 'All folders' : f}
          </button>
        ))}
      </div>

      {visibleProjects.length === 0 ? (
        <EmptyState title="No projects in this folder" description="Create a project above or run the autonomous workflow." />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleProjects.map((p) => (
            <Panel key={p.id} className="flex flex-col justify-between gap-4">
              <div className="space-y-1.5">
                <p className="text-xs text-[#91919D]">
                  {p.folder} · {p.status}
                </p>
                <h3 className="text-base font-semibold text-[#F4F4F5] leading-snug">{p.title}</h3>
                {p.description && <p className="text-xs text-[#91919D] line-clamp-2">{p.description}</p>}
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[#1D202A] text-xs text-[#71717A]">
                <span className="font-mono tabular-nums">{p.targetPublishDate || 'Unscheduled'}</span>
                <button
                  type="button"
                  onClick={() => onDeleteProject(p.id)}
                  aria-label={`Delete ${p.title}`}
                  className="text-[#71717A] hover:text-red-400 p-1 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}
