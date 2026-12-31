import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Menu } from 'lucide-react';
import { auth, logOut, signInWithGoogle } from './lib/firebase';
import { apiRequest } from './lib/api';
import {
  DEMO_ANALYTICS_SNAPSHOTS,
  DEMO_CALENDAR,
  DEMO_IDEAS,
  DEMO_PROFILE,
  DEMO_PROJECTS,
  DEMO_SCRIPTS,
  DEMO_TASKS,
  DEMO_THUMBNAILS,
} from './data/demoSeed';
import type {
  AnalyticsSnapshotItem,
  CalendarItem,
  ConversationItem,
  IntegrationStatus,
  PageId,
  ProductionTaskItem,
  ProjectItem,
  ScriptItem,
  SubscriptionState,
  ThumbnailItem,
  VideoIdeaItem,
  WorkspaceProfile,
} from './types';
import { Sidebar } from './components/Sidebar';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { MasterChatPage } from './pages/MasterChatPage';
import { ResearchStudioPage } from './pages/ResearchStudioPage';
import { ScriptStudioPage } from './pages/ScriptStudioPage';
import { SeoStudioPage } from './pages/SeoStudioPage';
import { ThumbnailStudioPage } from './pages/ThumbnailStudioPage';
import { GenericStudioPage } from './pages/GenericStudioPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { CalendarPage } from './pages/CalendarPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { LibraryPage } from './pages/LibraryPage';
import { SettingsPage } from './pages/SettingsPage';
import { BillingPage } from './pages/BillingPage';

const PAGE_LABELS: Record<PageId, string> = {
  landing: 'Home',
  auth: 'Sign in',
  dashboard: 'Dashboard',
  master: 'Creator Master',
  research: 'Research Studio',
  scripts: 'Script Studio',
  seo: 'SEO Studio',
  thumbnails: 'Thumbnail Studio',
  production: 'Production Studio',
  shorts: 'Shorts Studio',
  analytics: 'Analytics',
  community: 'Community Manager',
  calendar: 'Content Calendar',
  monetization: 'Monetization Hub',
  projects: 'Projects & Workflow',
  library: 'Content Library',
  settings: 'Settings & Integrations',
  billing: 'Subscription & Billing',
};

function getInitialPage(): PageId {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      return 'dashboard';
    }
    const view = params.get('view') as PageId | null;
    if (view && view in PAGE_LABELS) return view;
  }
  return 'landing';
}

export default function App() {
  const [page, setPage] = useState<PageId>(getInitialPage);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [profile, setProfile] = useState<WorkspaceProfile>(DEMO_PROFILE);
  const [projects, setProjects] = useState<ProjectItem[]>(DEMO_PROJECTS);
  const [ideas, setIdeas] = useState<VideoIdeaItem[]>(DEMO_IDEAS);
  const [scripts, setScripts] = useState<ScriptItem[]>(DEMO_SCRIPTS);
  const [thumbnails, setThumbnails] = useState<ThumbnailItem[]>(DEMO_THUMBNAILS);
  const [calendar, setCalendar] = useState<CalendarItem[]>(DEMO_CALENDAR);
  const [tasks, setTasks] = useState<ProductionTaskItem[]>(DEMO_TASKS);
  const [snapshots, setSnapshots] = useState<AnalyticsSnapshotItem[]>(DEMO_ANALYTICS_SNAPSHOTS);
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [subscription, setSubscription] = useState<SubscriptionState>({
    plan: 'free',
    status: 'active',
    monthlyCreditLimit: 100,
    creditsUsed: 0,
  });
  const [integrations, setIntegrations] = useState<IntegrationStatus>({
    geminiConfigured: true,
    databaseConfigured: true,
    youtubeOAuthConfigured: false,
    youtubeApiKeyConfigured: false,
    stripeConfigured: false,
  });

  const isDemoData = !user || snapshots.every((s) => s.source === 'demo');

  const refreshIntegrations = async () => {
    try {
      const data = await apiRequest<IntegrationStatus>('/api/integrations/status');
      setIntegrations(data);
    } catch {
      // Keep default flags gracefully
    }
  };

  const loadCloudWorkspace = async () => {
    try {
      const data = await apiRequest<{
        profile?: WorkspaceProfile;
        subscription?: SubscriptionState;
        projects?: ProjectItem[];
        ideas?: VideoIdeaItem[];
        scripts?: ScriptItem[];
        thumbnails?: ThumbnailItem[];
        calendar?: CalendarItem[];
        tasks?: ProductionTaskItem[];
        conversations?: ConversationItem[];
        snapshots?: AnalyticsSnapshotItem[];
      }>('/api/workspace/bootstrap', { requireToken: true });

      if (data.profile) setProfile(data.profile);
      if (data.subscription) setSubscription(data.subscription);
      setProjects(data.projects ?? []);
      setIdeas(data.ideas ?? []);
      setScripts(data.scripts ?? []);
      setThumbnails(data.thumbnails ?? []);
      setCalendar(data.calendar ?? []);
      setTasks(data.tasks ?? []);
      setConversations(data.conversations ?? []);
      setSnapshots((data.snapshots?.length ?? 0) > 0 ? data.snapshots! : DEMO_ANALYTICS_SNAPSHOTS);
    } catch (err) {
      console.error('Could not sync cloud workspace:', err);
    }
  };

  useEffect(() => {
    refreshIntegrations();
    const unsub = onAuthStateChanged(auth, (signedIn) => {
      setUser(signedIn);
      if (signedIn) {
        loadCloudWorkspace();
      } else {
        setProfile(DEMO_PROFILE);
        setProjects(DEMO_PROJECTS);
        setIdeas(DEMO_IDEAS);
        setScripts(DEMO_SCRIPTS);
        setThumbnails(DEMO_THUMBNAILS);
        setCalendar(DEMO_CALENDAR);
        setTasks(DEMO_TASKS);
        setSnapshots(DEMO_ANALYTICS_SNAPSHOTS);
        setConversations([]);
      }
    });
    return unsub;
  }, []);

  const handleGoogleSignIn = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
      setPage('dashboard');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in cancelled or blocked.');
      throw err;
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await logOut();
    setPage('landing');
  };

  // Persistence handlers (Cloud SQL PostgreSQL when signed in, local preview state otherwise)
  const handleSaveProfile = async (next: WorkspaceProfile) => {
    setProfile(next);
    if (user) {
      await apiRequest('/api/workspace/profile', { method: 'PUT', body: next, requireToken: true });
    }
  };

  const handleCreateProject = async (proj: Omit<ProjectItem, 'id'>) => {
    if (user) {
      const res = await apiRequest<{ project: ProjectItem }>('/api/projects', { body: proj, requireToken: true });
      setProjects((prev) => [res.project, ...prev]);
    } else {
      setProjects((prev) => [{ ...proj, id: Date.now() }, ...prev]);
    }
  };

  const handleDeleteProject = async (id: number) => {
    if (user) {
      await apiRequest(`/api/projects/${id}`, { method: 'DELETE', requireToken: true });
    }
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const handleSaveIdea = async (idea: Omit<VideoIdeaItem, 'id'>) => {
    if (user) {
      const res = await apiRequest<{ idea: VideoIdeaItem }>('/api/ideas', { body: idea, requireToken: true });
      setIdeas((prev) => [res.idea, ...prev]);
    } else {
      setIdeas((prev) => [{ ...idea, id: Date.now() }, ...prev]);
    }
  };

  const handleSaveScript = async (script: Omit<ScriptItem, 'id'>) => {
    if (user) {
      const res = await apiRequest<{ script: ScriptItem }>('/api/scripts', { body: script, requireToken: true });
      setScripts((prev) => [res.script, ...prev]);
    } else {
      setScripts((prev) => [{ ...script, id: Date.now() }, ...prev]);
    }
  };

  const handleSaveThumbnail = async (thumb: Omit<ThumbnailItem, 'id'>) => {
    if (user) {
      const res = await apiRequest<{ thumbnail: ThumbnailItem }>('/api/thumbnails', { body: thumb, requireToken: true });
      setThumbnails((prev) => [res.thumbnail, ...prev]);
    } else {
      setThumbnails((prev) => [{ ...thumb, id: Date.now() }, ...prev]);
    }
  };

  const handleAddCalendarItem = async (item: Omit<CalendarItem, 'id'>) => {
    if (user) {
      const res = await apiRequest<{ item: CalendarItem }>('/api/calendar', { body: item, requireToken: true });
      setCalendar((prev) => [...prev, res.item]);
    } else {
      setCalendar((prev) => [...prev, { ...item, id: Date.now() }]);
    }
  };

  const handleUpdateCalendarStatus = async (id: number, status: CalendarItem['status']) => {
    setCalendar((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
    if (user) {
      await apiRequest(`/api/calendar/${id}`, { method: 'PATCH', body: { status }, requireToken: true });
    }
  };

  const handleDeleteCalendarItem = async (id: number) => {
    setCalendar((prev) => prev.filter((c) => c.id !== id));
    if (user) {
      await apiRequest(`/api/calendar/${id}`, { method: 'DELETE', requireToken: true });
    }
  };

  const handleToggleTask = async (id: number, completed: boolean) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed } : t)));
    if (user) {
      await apiRequest(`/api/tasks/${id}`, { method: 'PATCH', body: { completed }, requireToken: true });
    }
  };

  const handleAddSnapshot = async (snap: Omit<AnalyticsSnapshotItem, 'id' | 'source'>) => {
    if (user) {
      const res = await apiRequest<{ snapshot: AnalyticsSnapshotItem }>('/api/analytics/snapshot', {
        body: snap,
        requireToken: true,
      });
      setSnapshots((prev) => [...prev.filter((s) => s.source !== 'demo'), res.snapshot]);
    } else {
      setSnapshots((prev) => [
        ...prev.filter((s) => s.source !== 'demo'),
        { ...snap, id: Date.now(), source: 'manual' },
      ]);
    }
  };

  if (page === 'landing') {
    return (
      <LandingPage
        onEnterWorkspace={() => setPage('dashboard')}
        onOpenAuth={() => setPage('auth')}
        onNavigate={(next) => setPage(next)}
      />
    );
  }

  if (page === 'auth') {
    return (
      <AuthPage
        onGoogleSignIn={handleGoogleSignIn}
        onContinuePreview={() => setPage('dashboard')}
        onBack={() => setPage('landing')}
        loading={authLoading}
        error={authError}
      />
    );
  }

  return (
    <div className="min-h-screen flex bg-[#09090B] text-[#F4F4F5]">
      <Sidebar
        activePage={page}
        onNavigate={(next) => setPage(next)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        userEmail={user?.email ?? null}
        userName={user?.displayName ?? null}
        subscription={subscription}
        onSignOut={handleSignOut}
        onOpenAuth={() => setPage('auth')}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean workspace header */}
        <header className="sticky top-0 z-30 h-16 bg-[#09090B]/90 backdrop-blur-md border-b border-[#1E212B] px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-[#A1A1AA] hover:text-white rounded-lg cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <button
                type="button"
                onClick={() => setPage('landing')}
                className="text-[#71717A] hover:text-[#E4E4E7] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Creator AI
              </button>
              <span className="text-[#3F3F46]" aria-hidden="true">/</span>
              <span className="text-[#F4F4F5] font-medium truncate">{PAGE_LABELS[page]}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-xs text-[#71717A] whitespace-nowrap">
              {user ? 'Synced to PostgreSQL' : 'Preview Mode'}
            </span>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-8 max-w-6xl w-full mx-auto">
          {page === 'dashboard' && (
            <DashboardPage
              profile={profile}
              isSignedIn={Boolean(user)}
              isDemoData={isDemoData}
              projects={projects}
              calendar={calendar}
              tasks={tasks}
              snapshots={snapshots}
              subscription={subscription}
              onNavigate={setPage}
              onToggleTask={handleToggleTask}
            />
          )}
          {page === 'master' && (
            <MasterChatPage
              profile={profile}
              conversations={conversations}
              onConversationCreated={(c) => setConversations((prev) => [c, ...prev])}
              onUsageChanged={() => {
                if (user) loadCloudWorkspace();
              }}
            />
          )}
          {page === 'research' && (
            <ResearchStudioPage profile={profile} onSaveIdea={handleSaveIdea} />
          )}
          {page === 'scripts' && (
            <ScriptStudioPage profile={profile} onSaveScript={handleSaveScript} />
          )}
          {page === 'seo' && <SeoStudioPage />}
          {page === 'thumbnails' && (
            <ThumbnailStudioPage
              profile={profile}
              savedThumbnails={thumbnails}
              onSaveThumbnail={handleSaveThumbnail}
            />
          )}
          {page === 'production' && <GenericStudioPage studio="production" />}
          {page === 'shorts' && <GenericStudioPage studio="shorts" />}
          {page === 'community' && <GenericStudioPage studio="community" />}
          {page === 'monetization' && <GenericStudioPage studio="monetization" />}
          {page === 'analytics' && (
            <AnalyticsPage
              snapshots={snapshots}
              isDemoData={isDemoData}
              onAddSnapshot={handleAddSnapshot}
            />
          )}
          {page === 'calendar' && (
            <CalendarPage
              items={calendar}
              profile={profile}
              onAddItem={handleAddCalendarItem}
              onUpdateStatus={handleUpdateCalendarStatus}
              onDeleteItem={handleDeleteCalendarItem}
            />
          )}
          {page === 'projects' && (
            <ProjectsPage
              projects={projects}
              profile={profile}
              onCreateProject={handleCreateProject}
              onDeleteProject={handleDeleteProject}
            />
          )}
          {page === 'library' && (
            <LibraryPage scripts={scripts} ideas={ideas} thumbnails={thumbnails} />
          )}
          {page === 'settings' && (
            <SettingsPage
              profile={profile}
              integrations={integrations}
              onSaveProfile={handleSaveProfile}
            />
          )}
          {page === 'billing' && (
            <BillingPage
              subscription={subscription}
              integrations={integrations}
              isSignedIn={Boolean(user)}
              onPlanUpdated={setSubscription}
            />
          )}
        </main>
      </div>
    </div>
  );
}
