import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  aiUsage,
  analyticsSnapshots,
  contentCalendar,
  conversations,
  messages,
  productionTasks,
  profiles,
  projects,
  scripts,
  subscriptions,
  thumbnails,
  users,
  videoIdeas,
  youtubeChannels,
} from './schema.ts';
import { PLAN_LIMITS, type PlanTier } from '../lib/agentRouter.ts';

function wrapDbError(label: string, error: unknown): never {
  console.error(`Database error (${label}):`, error);
  throw new Error('Database request failed. Please try again later.', { cause: error });
}

export async function syncUser(uid: string, email: string, displayName = '', avatarUrl = '') {
  try {
    const [user] = await db
      .insert(users)
      .values({ uid, email, displayName, avatarUrl })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          ...(displayName ? { displayName } : {}),
          ...(avatarUrl ? { avatarUrl } : {}),
          updatedAt: new Date(),
        },
      })
      .returning();

    await db
      .insert(profiles)
      .values({ userId: user.id })
      .onConflictDoNothing({ target: profiles.userId });

    await db
      .insert(subscriptions)
      .values({
        userId: user.id,
        plan: 'free',
        status: 'active',
        monthlyCreditLimit: PLAN_LIMITS.free.monthlyCredits,
        creditsUsed: 0,
      })
      .onConflictDoNothing({ target: subscriptions.userId });

    return user;
  } catch (error) {
    wrapDbError('syncUser', error);
  }
}

export async function getUserBootstrap(uid: string) {
  try {
    const [user] = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (!user) return null;

    const [profile] = await db.select().from(profiles).where(eq(profiles.userId, user.id)).limit(1);
    const [subscription] = await db.select().from(subscriptions).where(eq(subscriptions.userId, user.id)).limit(1);
    const userChannels = await db.select().from(youtubeChannels).where(eq(youtubeChannels.userId, user.id));
    const userProjects = await db.select().from(projects).where(eq(projects.userId, user.id)).orderBy(desc(projects.updatedAt));
    const userIdeas = await db.select().from(videoIdeas).where(eq(videoIdeas.userId, user.id)).orderBy(desc(videoIdeas.createdAt));
    const userScripts = await db.select().from(scripts).where(eq(scripts.userId, user.id)).orderBy(desc(scripts.updatedAt));
    const userThumbnails = await db.select().from(thumbnails).where(eq(thumbnails.userId, user.id)).orderBy(desc(thumbnails.createdAt));
    const userCalendar = await db.select().from(contentCalendar).where(eq(contentCalendar.userId, user.id)).orderBy(contentCalendar.scheduledDate);
    const userTasks = await db.select().from(productionTasks).where(eq(productionTasks.userId, user.id)).orderBy(desc(productionTasks.createdAt));
    const userConversations = await db.select().from(conversations).where(eq(conversations.userId, user.id)).orderBy(desc(conversations.updatedAt));
    const userSnapshots = await db.select().from(analyticsSnapshots).where(eq(analyticsSnapshots.userId, user.id)).orderBy(analyticsSnapshots.snapshotDate);
    const recentUsage = await db.select().from(aiUsage).where(eq(aiUsage.userId, user.id)).orderBy(desc(aiUsage.createdAt)).limit(25);

    return {
      user,
      profile,
      subscription,
      channels: userChannels,
      projects: userProjects,
      ideas: userIdeas,
      scripts: userScripts,
      thumbnails: userThumbnails,
      calendar: userCalendar,
      tasks: userTasks,
      conversations: userConversations,
      snapshots: userSnapshots,
      usage: recentUsage,
    };
  } catch (error) {
    wrapDbError('getUserBootstrap', error);
  }
}

export async function recordAiUsage(userId: number, agentType: string, model: string, creditsCharged: number, inputChars: number, outputChars: number) {
  try {
    await db.insert(aiUsage).values({ userId, agentType, model, creditsCharged, inputChars, outputChars });
    const [sub] = await db.select().from(subscriptions).where(eq(subscriptions.userId, userId)).limit(1);
    if (sub) {
      await db
        .update(subscriptions)
        .set({ creditsUsed: sub.creditsUsed + creditsCharged, updatedAt: new Date() })
        .where(eq(subscriptions.id, sub.id));
    }
  } catch (error) {
    wrapDbError('recordAiUsage', error);
  }
}

export async function updateProfileRecord(userId: number, data: {
  channelName?: string;
  niche?: string;
  targetAudience?: string;
  brandVoice?: string;
  uploadCadence?: string;
  defaultModel?: string;
}) {
  try {
    const [row] = await db
      .update(profiles)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(profiles.userId, userId))
      .returning();
    return row;
  } catch (error) {
    wrapDbError('updateProfileRecord', error);
  }
}

export async function createProjectRecord(userId: number, data: {
  title: string;
  folder?: string;
  topic?: string;
  status?: string;
  description?: string;
  targetPublishDate?: string;
  workflowState?: Record<string, unknown>;
}) {
  try {
    const [row] = await db
      .insert(projects)
      .values({
        userId,
        title: data.title,
        folder: data.folder || 'General',
        topic: data.topic || '',
        status: data.status || 'idea',
        description: data.description || '',
        targetPublishDate: data.targetPublishDate || '',
        workflowState: data.workflowState || {},
      })
      .returning();
    return row;
  } catch (error) {
    wrapDbError('createProjectRecord', error);
  }
}

export async function updateProjectRecord(userId: number, id: number, data: Partial<{
  title: string;
  folder: string;
  topic: string;
  status: string;
  description: string;
  targetPublishDate: string;
  workflowState: Record<string, unknown>;
}>) {
  try {
    const [row] = await db
      .update(projects)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(projects.id, id), eq(projects.userId, userId)))
      .returning();
    return row;
  } catch (error) {
    wrapDbError('updateProjectRecord', error);
  }
}

export async function deleteProjectRecord(userId: number, id: number) {
  try {
    const [deleted] = await db
      .delete(projects)
      .where(and(eq(projects.id, id), eq(projects.userId, userId)))
      .returning();
    return deleted;
  } catch (error) {
    wrapDbError('deleteProjectRecord', error);
  }
}

export async function createScriptRecord(userId: number, data: {
  projectId?: number | null;
  title: string;
  scriptType?: string;
  writingStyle?: string;
  hook?: string;
  body: string;
  cta?: string;
  scenes?: unknown[];
  voiceoverNotes?: string;
  wordCount?: number;
}) {
  try {
    const [row] = await db
      .insert(scripts)
      .values({
        userId,
        projectId: data.projectId ?? null,
        title: data.title,
        scriptType: data.scriptType || 'educational',
        writingStyle: data.writingStyle || 'engaging',
        hook: data.hook || '',
        body: data.body,
        cta: data.cta || '',
        scenes: data.scenes || [],
        voiceoverNotes: data.voiceoverNotes || '',
        wordCount: data.wordCount || 0,
      })
      .returning();
    return row;
  } catch (error) {
    wrapDbError('createScriptRecord', error);
  }
}

export async function deleteScriptRecord(userId: number, id: number) {
  try {
    const [row] = await db.delete(scripts).where(and(eq(scripts.id, id), eq(scripts.userId, userId))).returning();
    return row;
  } catch (error) {
    wrapDbError('deleteScriptRecord', error);
  }
}

export async function createIdeaRecord(userId: number, data: {
  projectId?: number | null;
  title: string;
  niche?: string;
  angle?: string;
  keyword?: string;
  score?: number;
  notes?: string;
  format?: string;
}) {
  try {
    const [row] = await db
      .insert(videoIdeas)
      .values({
        userId,
        projectId: data.projectId ?? null,
        title: data.title,
        niche: data.niche || '',
        angle: data.angle || '',
        keyword: data.keyword || '',
        score: data.score || 0,
        notes: data.notes || '',
        format: data.format || 'long-form',
      })
      .returning();
    return row;
  } catch (error) {
    wrapDbError('createIdeaRecord', error);
  }
}

export async function deleteIdeaRecord(userId: number, id: number) {
  try {
    const [row] = await db.delete(videoIdeas).where(and(eq(videoIdeas.id, id), eq(videoIdeas.userId, userId))).returning();
    return row;
  } catch (error) {
    wrapDbError('deleteIdeaRecord', error);
  }
}

export async function createThumbnailRecord(userId: number, data: {
  projectId?: number | null;
  title: string;
  overlayText?: string;
  concept: string;
  imagePrompt: string;
  colorPalette?: string;
  composition?: string;
  critique?: string;
}) {
  try {
    const [row] = await db
      .insert(thumbnails)
      .values({
        userId,
        projectId: data.projectId ?? null,
        title: data.title,
        overlayText: data.overlayText || '',
        concept: data.concept,
        imagePrompt: data.imagePrompt,
        colorPalette: data.colorPalette || '',
        composition: data.composition || '',
        critique: data.critique || '',
      })
      .returning();
    return row;
  } catch (error) {
    wrapDbError('createThumbnailRecord', error);
  }
}

export async function createCalendarItemRecord(userId: number, data: {
  projectId?: number | null;
  title: string;
  format?: string;
  status?: string;
  scheduledDate: string;
  reminderEnabled?: boolean;
  notes?: string;
}) {
  try {
    const [row] = await db
      .insert(contentCalendar)
      .values({
        userId,
        projectId: data.projectId ?? null,
        title: data.title,
        format: data.format || 'long-form',
        status: data.status || 'planned',
        scheduledDate: data.scheduledDate,
        reminderEnabled: data.reminderEnabled ?? true,
        notes: data.notes || '',
      })
      .returning();
    return row;
  } catch (error) {
    wrapDbError('createCalendarItemRecord', error);
  }
}

export async function updateCalendarItemRecord(userId: number, id: number, data: Partial<{
  title: string;
  format: string;
  status: string;
  scheduledDate: string;
  reminderEnabled: boolean;
  notes: string;
}>) {
  try {
    const [row] = await db
      .update(contentCalendar)
      .set(data)
      .where(and(eq(contentCalendar.id, id), eq(contentCalendar.userId, userId)))
      .returning();
    return row;
  } catch (error) {
    wrapDbError('updateCalendarItemRecord', error);
  }
}

export async function deleteCalendarItemRecord(userId: number, id: number) {
  try {
    const [row] = await db.delete(contentCalendar).where(and(eq(contentCalendar.id, id), eq(contentCalendar.userId, userId))).returning();
    return row;
  } catch (error) {
    wrapDbError('deleteCalendarItemRecord', error);
  }
}

export async function createTaskRecord(userId: number, data: {
  projectId?: number | null;
  title: string;
  stage?: string;
  dueDate?: string;
}) {
  try {
    const [row] = await db
      .insert(productionTasks)
      .values({
        userId,
        projectId: data.projectId ?? null,
        title: data.title,
        stage: data.stage || 'pre-production',
        dueDate: data.dueDate || '',
        completed: false,
      })
      .returning();
    return row;
  } catch (error) {
    wrapDbError('createTaskRecord', error);
  }
}

export async function toggleTaskRecord(userId: number, id: number, completed: boolean) {
  try {
    const [row] = await db
      .update(productionTasks)
      .set({ completed })
      .where(and(eq(productionTasks.id, id), eq(productionTasks.userId, userId)))
      .returning();
    return row;
  } catch (error) {
    wrapDbError('toggleTaskRecord', error);
  }
}

export async function createConversationRecord(userId: number, title: string, agentType = 'master') {
  try {
    const [row] = await db.insert(conversations).values({ userId, title, agentType }).returning();
    return row;
  } catch (error) {
    wrapDbError('createConversationRecord', error);
  }
}

export async function getConversationMessages(userId: number, conversationId: number) {
  try {
    return await db
      .select()
      .from(messages)
      .where(and(eq(messages.conversationId, conversationId), eq(messages.userId, userId)))
      .orderBy(messages.createdAt);
  } catch (error) {
    wrapDbError('getConversationMessages', error);
  }
}

export async function addMessageRecord(userId: number, conversationId: number, role: 'user' | 'assistant', content: string, routedAgent = 'master', structuredPayload: Record<string, unknown> = {}) {
  try {
    const [row] = await db
      .insert(messages)
      .values({ userId, conversationId, role, content, routedAgent, structuredPayload })
      .returning();
    await db.update(conversations).set({ updatedAt: new Date() }).where(and(eq(conversations.id, conversationId), eq(conversations.userId, userId)));
    return row;
  } catch (error) {
    wrapDbError('addMessageRecord', error);
  }
}

export async function saveAnalyticsSnapshot(userId: number, data: {
  channelId?: string;
  snapshotDate: string;
  views: number;
  subscribers: number;
  watchTimeHours: number;
  ctrPercent: string;
  avgRetentionPercent: string;
  source?: string;
}) {
  try {
    const [row] = await db
      .insert(analyticsSnapshots)
      .values({
        userId,
        channelId: data.channelId || '',
        snapshotDate: data.snapshotDate,
        views: data.views,
        subscribers: data.subscribers,
        watchTimeHours: data.watchTimeHours,
        ctrPercent: data.ctrPercent,
        avgRetentionPercent: data.avgRetentionPercent,
        source: data.source || 'manual',
      })
      .returning();
    return row;
  } catch (error) {
    wrapDbError('saveAnalyticsSnapshot', error);
  }
}

export async function updatePlanTier(userId: number, plan: PlanTier) {
  try {
    const limits = PLAN_LIMITS[plan];
    const [row] = await db
      .update(subscriptions)
      .set({ plan, monthlyCreditLimit: limits.monthlyCredits, updatedAt: new Date() })
      .where(eq(subscriptions.userId, userId))
      .returning();
    return row;
  } catch (error) {
    wrapDbError('updatePlanTier', error);
  }
}
