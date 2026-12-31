import type {
  AnalyticsSnapshotItem,
  CalendarItem,
  ProductionTaskItem,
  ProjectItem,
  ScriptItem,
  ThumbnailItem,
  VideoIdeaItem,
  WorkspaceProfile,
} from '../types';

// Clearly labeled local preview seed data shown only before a real YouTube channel is connected
// or when previewing without signing in. Never presented as live channel analytics.

export const HERO_IMAGE = '/src/assets/images/hero_creator_studio_1798716052158.jpg';
export const THUMB_TECH_IMAGE = '/src/assets/images/thumb_concept_tech_1798716050659.jpg';
export const THUMB_STUDIO_IMAGE = '/src/assets/images/thumb_concept_studio_1798716051531.jpg';
export const AVATAR_IMAGE = '/src/assets/images/avatar_creator_profile_1798716053088.jpg';

export const DEMO_PROFILE: WorkspaceProfile = {
  channelName: 'Frame & Signal (Preview)',
  niche: 'Tech & AI Creator Workflows',
  targetAudience: 'Solo YouTubers, filmmakers, and small creative teams scaling production.',
  brandVoice: 'Clear, direct, practical, zero fluff',
  uploadCadence: '1 long-form + 3 Shorts / week',
  defaultModel: 'gemini-helium',
};

export const DEMO_PROJECTS: ProjectItem[] = [
  {
    id: 101,
    folder: 'Q1 Flagship',
    title: '7 AI Video Tools That Actually Save Editing Hours',
    topic: 'Practical benchmark of AI editing, audio cleanup, and scripting tools.',
    status: 'scripting',
    description: 'Side-by-side timeline test measuring real time saved across a 12-minute documentary edit.',
    targetPublishDate: '2027-01-12',
  },
  {
    id: 102,
    folder: 'Studio Gear',
    title: 'My Minimal Dark YouTube Desk Setup (2027)',
    topic: 'Lighting, boom mic routing, and one-button recording workflow.',
    status: 'filming',
    description: 'Breakdown of practical key-to-fill ratios and acoustic panel placement in a small room.',
    targetPublishDate: '2027-01-19',
  },
  {
    id: 103,
    folder: 'Growth Systems',
    title: 'How We Fixed a 38% Retention Drop in the First 30 Seconds',
    topic: 'Opening hook rewrite breakdown comparing before/after pacing.',
    status: 'scheduled',
    description: 'Case study format with on-screen timeline comparisons and pacing notes.',
    targetPublishDate: '2027-01-26',
  },
];

export const DEMO_IDEAS: VideoIdeaItem[] = [
  {
    id: 201,
    projectId: 101,
    title: 'I Replaced My Entire Research Workflow With One Prompt Chain',
    niche: 'Tech & AI Creator Workflows',
    angle: 'Time-tracked challenge showing real output quality',
    keyword: 'ai youtube workflow',
    score: 91,
    notes: 'Strong browse curiosity gap + search appeal.',
    format: 'long-form',
  },
  {
    id: 202,
    projectId: 102,
    title: 'Stop Buying Studio Lights Until You Fix This One Shadow',
    niche: 'Filmmaking',
    angle: 'Contrarian lighting tip in under 55 seconds',
    keyword: 'youtube lighting tips',
    score: 88,
    notes: 'Ideal vertical Short with split-screen comparison.',
    format: 'short',
  },
  {
    id: 203,
    projectId: null,
    title: 'The 3-Title Packaging Rule Top Tech Channels Use',
    niche: 'YouTube Growth',
    angle: 'Framework breakdown using public thumbnail patterns',
    keyword: 'youtube title strategy',
    score: 86,
    notes: 'Follow-up to the retention breakdown video.',
    format: 'long-form',
  },
];

export const DEMO_SCRIPTS: ScriptItem[] = [
  {
    id: 301,
    projectId: 101,
    title: '7 AI Video Tools — Opening Hook & Structure',
    scriptType: 'educational',
    writingStyle: 'Clear, fast-paced, practical',
    hook: 'Most "AI editing" tools promise to save you five hours—then leave you spending six hours fixing weird cuts. So I timed seven tools inside the exact same 12-minute project to see which ones actually earn a spot in your timeline.',
    body: `[00:00 - 00:25] Cold open comparing raw timeline vs cleaned rough cut.\n[00:25 - 01:10] Explain the 3 scoring rules: time saved, edit quality, and export control.\n[01:10 - 03:30] Tool 1: Silence & filler removal with manual ripple review.\n[03:30 - 05:45] Tool 2: Dialogue isolation on untreated room audio.\n[05:45 - 08:10] Tool 3: Automated chapter marker & Shorts clip detection.`,
    cta: 'If you want my exact checklist for testing new creator software, grab it linked below and watch this next breakdown on packaging your first 30 seconds.',
    voiceoverNotes: 'Keep delivery grounded and conversational (~145 wpm). Pause half a beat before revealing each real time savings.',
    wordCount: 142,
    scenes: [
      { sceneNumber: 1, timestamp: '00:00–00:15', visual: 'Tight overhead shot of cluttered timeline', audio: 'Hook voiceover', bRoll: 'Fast timelapse scrubbing footage' },
      { sceneNumber: 2, timestamp: '00:15–00:40', visual: 'On-camera A-cam medium shot', audio: 'Set test criteria', bRoll: 'Minimal dark overlay checklist' },
    ],
  },
];

export const DEMO_THUMBNAILS: ThumbnailItem[] = [
  {
    id: 401,
    projectId: 101,
    title: 'AI Editing Test — High Contrast Split',
    overlayText: 'WORTH IT?',
    concept: 'Matte black microphone and glowing laptop edge against dark slate with clean left-side negative space for bold 2-word title.',
    imagePrompt: 'High-contrast editorial studio photo of a broadcast microphone and sleek anodized laptop edge on dark obsidian desk, warm tungsten rim light, clean negative space on left, Leica 35mm aesthetic, no text.',
    colorPalette: '#09090B obsidian, #F4F4F5 crisp white, #E11D48 subtle crimson accent',
    composition: 'Rule of thirds: subject anchored right 40%, clear 2-word text left 40%.',
  },
  {
    id: 402,
    projectId: 102,
    title: 'Dark Studio Rig — Cinema Close-up',
    overlayText: 'ONE LIGHT.',
    concept: 'Close-up cinema lens in foreground with color grading desk softly out of focus behind to signal production authority.',
    imagePrompt: 'Documentary close-up of a cinema camera lens in a dark color grading studio, subtle optical reflection, warm accent backlight, shallow depth of field, no text or logos.',
    colorPalette: '#0D0E12 charcoal, #D97706 warm amber reflection, #E4E4E7 white',
    composition: 'Foreground lens anchors right side, dark soft gradient on left for crisp text legibility.',
  },
];

export const DEMO_CALENDAR: CalendarItem[] = [
  {
    id: 501,
    projectId: 101,
    title: '7 AI Video Tools Benchmark',
    format: 'long-form',
    status: 'scripting',
    scheduledDate: '2027-01-12',
    reminderEnabled: true,
    notes: 'Lock final benchmark times before A-roll shoot.',
  },
  {
    id: 502,
    projectId: 101,
    title: 'Short: The 1 AI Cut That Ruined My Pacing',
    format: 'short',
    status: 'planned',
    scheduledDate: '2027-01-14',
    reminderEnabled: true,
    notes: 'Repurpose clip from 03:30 segment.',
  },
  {
    id: 503,
    projectId: 102,
    title: 'My Minimal Dark YouTube Desk Setup',
    format: 'long-form',
    status: 'filming',
    scheduledDate: '2027-01-19',
    reminderEnabled: true,
    notes: 'Shoot B-roll during evening lighting test.',
  },
  {
    id: 504,
    projectId: 103,
    title: 'Fixing a 38% First-30s Retention Drop',
    format: 'long-form',
    status: 'scheduled',
    scheduledDate: '2027-01-26',
    reminderEnabled: true,
    notes: 'Final thumbnail A/B test ready.',
  },
  {
    id: 505,
    projectId: null,
    title: 'Community Poll: Next Gear Breakdown',
    format: 'community',
    status: 'planned',
    scheduledDate: '2027-01-16',
    reminderEnabled: false,
    notes: 'Options: Mics, Audio Interfaces, Key Lights, Camera Lenses.',
  },
];

export const DEMO_TASKS: ProductionTaskItem[] = [
  { id: 601, projectId: 101, title: 'Confirm final export timings for all 7 tools', stage: 'pre-production', completed: true, dueDate: '2027-01-05' },
  { id: 602, projectId: 101, title: 'Record voiceover pickup lines for intro', stage: 'filming', completed: false, dueDate: '2027-01-08' },
  { id: 603, projectId: 102, title: 'Export 2 thumbnail concepts for mobile size check', stage: 'editing', completed: false, dueDate: '2027-01-15' },
  { id: 604, projectId: 103, title: 'Add chapters and end-screen card link', stage: 'publishing', completed: false, dueDate: '2027-01-24' },
];

// Clearly marked Demo Preview metrics (shown ONLY when no live YouTube channel is connected)
export const DEMO_ANALYTICS_SNAPSHOTS: AnalyticsSnapshotItem[] = [
  { id: 1, snapshotDate: '2026-11-01', views: 28400, subscribers: 14200, watchTimeHours: 1620, ctrPercent: '5.4', avgRetentionPercent: '44.2', source: 'demo' },
  { id: 2, snapshotDate: '2026-11-15', views: 34900, subscribers: 14890, watchTimeHours: 2010, ctrPercent: '6.1', avgRetentionPercent: '47.8', source: 'demo' },
  { id: 3, snapshotDate: '2026-12-01', views: 41200, subscribers: 15640, watchTimeHours: 2480, ctrPercent: '6.5', avgRetentionPercent: '49.1', source: 'demo' },
  { id: 4, snapshotDate: '2026-12-15', views: 47800, subscribers: 16520, watchTimeHours: 2940, ctrPercent: '6.9', avgRetentionPercent: '51.4', source: 'demo' },
  { id: 5, snapshotDate: '2026-12-30', views: 54600, subscribers: 17480, watchTimeHours: 3410, ctrPercent: '7.2', avgRetentionPercent: '53.0', source: 'demo' },
];
