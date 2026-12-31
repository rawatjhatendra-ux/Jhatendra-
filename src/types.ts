export type PageId =
  | 'landing'
  | 'auth'
  | 'dashboard'
  | 'master'
  | 'research'
  | 'scripts'
  | 'seo'
  | 'thumbnails'
  | 'production'
  | 'shorts'
  | 'analytics'
  | 'community'
  | 'calendar'
  | 'monetization'
  | 'projects'
  | 'library'
  | 'settings'
  | 'billing';

export interface WorkspaceProfile {
  channelName: string;
  niche: string;
  targetAudience: string;
  brandVoice: string;
  uploadCadence: string;
  defaultModel: string;
}

export interface ProjectItem {
  id: number;
  folder: string;
  title: string;
  topic: string;
  status: 'idea' | 'scripting' | 'filming' | 'editing' | 'scheduled' | 'published';
  description: string;
  targetPublishDate: string;
  workflowState?: Record<string, unknown>;
  createdAt?: string;
}

export interface VideoIdeaItem {
  id: number;
  projectId?: number | null;
  title: string;
  niche: string;
  angle: string;
  keyword: string;
  score: number;
  notes: string;
  format: 'long-form' | 'short';
  createdAt?: string;
}

export interface ScriptItem {
  id: number;
  projectId?: number | null;
  title: string;
  scriptType: string;
  writingStyle: string;
  hook: string;
  body: string;
  cta: string;
  scenes?: Array<{ sceneNumber: number; timestamp: string; visual: string; audio: string; bRoll: string }>;
  voiceoverNotes?: string;
  wordCount: number;
  createdAt?: string;
}

export interface ThumbnailItem {
  id: number;
  projectId?: number | null;
  title: string;
  overlayText: string;
  concept: string;
  imagePrompt: string;
  colorPalette: string;
  composition: string;
  critique?: string;
  createdAt?: string;
}

export interface CalendarItem {
  id: number;
  projectId?: number | null;
  title: string;
  format: 'long-form' | 'short' | 'live' | 'community';
  status: 'planned' | 'scripting' | 'filming' | 'editing' | 'scheduled' | 'published';
  scheduledDate: string;
  reminderEnabled: boolean;
  notes: string;
}

export interface ProductionTaskItem {
  id: number;
  projectId?: number | null;
  title: string;
  stage: 'pre-production' | 'filming' | 'editing' | 'publishing';
  completed: boolean;
  dueDate: string;
}

export interface AnalyticsSnapshotItem {
  id: number;
  snapshotDate: string;
  views: number;
  subscribers: number;
  watchTimeHours: number;
  ctrPercent: string;
  avgRetentionPercent: string;
  source: string;
}

export interface SubscriptionState {
  plan: 'free' | 'pro' | 'agency';
  status: string;
  monthlyCreditLimit: number;
  creditsUsed: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  routedAgent?: string;
  routedLabel?: string;
  routingReason?: string;
  sources?: Array<{ url: string; title?: string }>;
  timestamp: string;
}

export interface ConversationItem {
  id: number;
  title: string;
  agentType: string;
  createdAt?: string;
}

export interface IntegrationStatus {
  geminiConfigured: boolean;
  databaseConfigured: boolean;
  youtubeOAuthConfigured: boolean;
  youtubeApiKeyConfigured: boolean;
  stripeConfigured: boolean;
}
