import express, { type Request, type Response } from 'express';
import { z } from 'zod';
import { adminAuth } from '../lib/firebase-admin.ts';
import { requireAuth, type AuthRequest } from '../middleware/auth.ts';
import {
  addMessageRecord,
  createCalendarItemRecord,
  createConversationRecord,
  createIdeaRecord,
  createProjectRecord,
  createScriptRecord,
  createTaskRecord,
  createThumbnailRecord,
  deleteCalendarItemRecord,
  deleteIdeaRecord,
  deleteProjectRecord,
  deleteScriptRecord,
  getConversationMessages,
  getUserBootstrap,
  recordAiUsage,
  saveAnalyticsSnapshot,
  syncUser,
  toggleTaskRecord,
  updateCalendarItemRecord,
  updatePlanTier,
  updateProfileRecord,
  updateProjectRecord,
} from '../db/repository.ts';
import {
  AGENT_CREDITS,
  PLAN_LIMITS,
  classifyAgentIntent,
  type AgentKey,
} from '../lib/agentRouter.ts';
import {
  runJsonInteraction,
  runMultimodalCritique,
  runTextInteraction,
} from '../lib/gemini.ts';

async function tryOptionalAuth(req: Request): Promise<{ id: number; uid: string; email: string } | null> {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  if (!token) return null;
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const user = await syncUser(decoded.uid, decoded.email ?? '', decoded.name ?? '', decoded.picture ?? '');
    return { id: user.id, uid: decoded.uid, email: decoded.email ?? '' };
  } catch {
    return null;
  }
}

function handleAiError(res: Response, error: unknown, fallbackMessage: string) {
  console.error('AI route error:', error);
  const raw = error instanceof Error ? error.message : fallbackMessage;
  if (raw.includes('GEMINI_API_KEY') || raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED')) {
    res.status(503).json({
      error: 'Gemini API is not ready yet. Check your API key in Settings > Secrets and try again.',
    });
    return;
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    res.status(429).json({
      error: 'AI quota limit reached. Please wait a moment or check your billing tier in Settings > Secrets.',
    });
    return;
  }
  res.status(500).json({ error: raw || fallbackMessage });
}

export function createApiApp() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/api/integrations/status', (_req, res) => {
    res.json({
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
      databaseConfigured: Boolean(process.env.SQL_HOST && process.env.SQL_DB_NAME),
      youtubeOAuthConfigured: Boolean(process.env.YOUTUBE_OAUTH_CLIENT_ID),
      youtubeApiKeyConfigured: Boolean(process.env.YOUTUBE_API_KEY),
      stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY),
    });
  });

  app.get('/api/workspace/bootstrap', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { uid, email = '', name = '', picture = '' } = req.user!;
      await syncUser(uid, email, name, picture);
      const data = await getUserBootstrap(uid);
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load workspace.' });
    }
  });

  const profileSchema = z.object({
    channelName: z.string().max(120).optional(),
    niche: z.string().max(120).optional(),
    targetAudience: z.string().max(300).optional(),
    brandVoice: z.string().max(200).optional(),
    uploadCadence: z.string().max(120).optional(),
    defaultModel: z.string().max(60).optional(),
  });

  app.put('/api/workspace/profile', requireAuth, async (req: AuthRequest, res) => {
    const parsed = profileSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid profile details provided.' });
      return;
    }
    try {
      const user = await syncUser(req.user!.uid, req.user!.email ?? '');
      const profile = await updateProfileRecord(user.id, parsed.data);
      res.json({ profile });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to update profile.' });
    }
  });

  const projectSchema = z.object({
    title: z.string().min(1).max(200),
    folder: z.string().max(80).optional(),
    topic: z.string().max(500).optional(),
    status: z.enum(['idea', 'scripting', 'filming', 'editing', 'scheduled', 'published']).optional(),
    description: z.string().max(2000).optional(),
    targetPublishDate: z.string().max(30).optional(),
    workflowState: z.record(z.string(), z.unknown()).optional(),
  });

  app.post('/api/projects', requireAuth, async (req: AuthRequest, res) => {
    const parsed = projectSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Project title is required.' });
      return;
    }
    try {
      const user = await syncUser(req.user!.uid, req.user!.email ?? '');
      const project = await createProjectRecord(user.id, parsed.data);
      res.status(201).json({ project });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to create project.' });
    }
  });

  app.patch('/api/projects/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = Number(req.params.id);
    const parsed = projectSchema.partial().safeParse(req.body);
    if (!Number.isInteger(id) || id <= 0 || !parsed.success) {
      res.status(400).json({ error: 'Invalid project update.' });
      return;
    }
    try {
      const user = await syncUser(req.user!.uid, req.user!.email ?? '');
      const project = await updateProjectRecord(user.id, id, parsed.data);
      if (!project) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }
      res.json({ project });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to update project.' });
    }
  });

  app.delete('/api/projects/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid project ID.' });
      return;
    }
    try {
      const user = await syncUser(req.user!.uid, req.user!.email ?? '');
      const deleted = await deleteProjectRecord(user.id, id);
      res.json({ deleted: Boolean(deleted) });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to delete project.' });
    }
  });

  const scriptSchema = z.object({
    projectId: z.number().int().positive().nullable().optional(),
    title: z.string().min(1).max(200),
    scriptType: z.string().max(50).optional(),
    writingStyle: z.string().max(60).optional(),
    hook: z.string().max(3000).optional(),
    body: z.string().min(1),
    cta: z.string().max(2000).optional(),
    scenes: z.array(z.unknown()).optional(),
    voiceoverNotes: z.string().max(3000).optional(),
    wordCount: z.number().int().min(0).optional(),
  });

  app.post('/api/scripts', requireAuth, async (req: AuthRequest, res) => {
    const parsed = scriptSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Script title and content are required.' });
      return;
    }
    try {
      const user = await syncUser(req.user!.uid, req.user!.email ?? '');
      const script = await createScriptRecord(user.id, parsed.data);
      res.status(201).json({ script });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to save script.' });
    }
  });

  app.delete('/api/scripts/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid script ID.' });
      return;
    }
    try {
      const user = await syncUser(req.user!.uid, req.user!.email ?? '');
      await deleteScriptRecord(user.id, id);
      res.json({ deleted: true });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to delete script.' });
    }
  });

  const ideaSchema = z.object({
    projectId: z.number().int().positive().nullable().optional(),
    title: z.string().min(1).max(200),
    niche: z.string().max(120).optional(),
    angle: z.string().max(300).optional(),
    keyword: z.string().max(120).optional(),
    score: z.number().int().min(0).max(100).optional(),
    notes: z.string().max(1500).optional(),
    format: z.enum(['long-form', 'short']).optional(),
  });

  app.post('/api/ideas', requireAuth, async (req: AuthRequest, res) => {
    const parsed = ideaSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Video idea title is required.' });
      return;
    }
    try {
      const user = await syncUser(req.user!.uid, req.user!.email ?? '');
      const idea = await createIdeaRecord(user.id, parsed.data);
      res.status(201).json({ idea });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to save idea.' });
    }
  });

  app.delete('/api/ideas/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid idea ID.' });
      return;
    }
    try {
      const user = await syncUser(req.user!.uid, req.user!.email ?? '');
      await deleteIdeaRecord(user.id, id);
      res.json({ deleted: true });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to delete idea.' });
    }
  });

  const thumbnailSchema = z.object({
    projectId: z.number().int().positive().nullable().optional(),
    title: z.string().min(1).max(200),
    overlayText: z.string().max(80).optional(),
    concept: z.string().min(1),
    imagePrompt: z.string().min(1),
    colorPalette: z.string().max(300).optional(),
    composition: z.string().max(500).optional(),
    critique: z.string().max(4000).optional(),
  });

  app.post('/api/thumbnails', requireAuth, async (req: AuthRequest, res) => {
    const parsed = thumbnailSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Thumbnail concept and prompt are required.' });
      return;
    }
    try {
      const user = await syncUser(req.user!.uid, req.user!.email ?? '');
      const thumbnail = await createThumbnailRecord(user.id, parsed.data);
      res.status(201).json({ thumbnail });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to save thumbnail concept.' });
    }
  });

  const calendarSchema = z.object({
    projectId: z.number().int().positive().nullable().optional(),
    title: z.string().min(1).max(200),
    format: z.enum(['long-form', 'short', 'live', 'community']).optional(),
    status: z.enum(['planned', 'scripting', 'filming', 'editing', 'scheduled', 'published']).optional(),
    scheduledDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    reminderEnabled: z.boolean().optional(),
    notes: z.string().max(1000).optional(),
  });

  app.post('/api/calendar', requireAuth, async (req: AuthRequest, res) => {
    const parsed = calendarSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Title and valid YYYY-MM-DD date are required.' });
      return;
    }
    try {
      const user = await syncUser(req.user!.uid, req.user!.email ?? '');
      const item = await createCalendarItemRecord(user.id, parsed.data);
      res.status(201).json({ item });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to create calendar item.' });
    }
  });

  app.patch('/api/calendar/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = Number(req.params.id);
    const parsed = calendarSchema.partial().safeParse(req.body);
    if (!Number.isInteger(id) || id <= 0 || !parsed.success) {
      res.status(400).json({ error: 'Invalid calendar update.' });
      return;
    }
    try {
      const user = await syncUser(req.user!.uid, req.user!.email ?? '');
      const item = await updateCalendarItemRecord(user.id, id, parsed.data);
      res.json({ item });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to update calendar item.' });
    }
  });

  app.delete('/api/calendar/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid calendar ID.' });
      return;
    }
    try {
      const user = await syncUser(req.user!.uid, req.user!.email ?? '');
      await deleteCalendarItemRecord(user.id, id);
      res.json({ deleted: true });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to delete calendar item.' });
    }
  });

  const taskSchema = z.object({
    projectId: z.number().int().positive().nullable().optional(),
    title: z.string().min(1).max(200),
    stage: z.enum(['pre-production', 'filming', 'editing', 'publishing']).optional(),
    dueDate: z.string().max(30).optional(),
  });

  app.post('/api/tasks', requireAuth, async (req: AuthRequest, res) => {
    const parsed = taskSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Task title is required.' });
      return;
    }
    try {
      const user = await syncUser(req.user!.uid, req.user!.email ?? '');
      const task = await createTaskRecord(user.id, parsed.data);
      res.status(201).json({ task });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to create task.' });
    }
  });

  app.patch('/api/tasks/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = Number(req.params.id);
    const completed = Boolean(req.body?.completed);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid task ID.' });
      return;
    }
    try {
      const user = await syncUser(req.user!.uid, req.user!.email ?? '');
      const task = await toggleTaskRecord(user.id, id, completed);
      res.json({ task });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to update task.' });
    }
  });

  app.get('/api/conversations/:id/messages', requireAuth, async (req: AuthRequest, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid conversation ID.' });
      return;
    }
    try {
      const user = await syncUser(req.user!.uid, req.user!.email ?? '');
      const rows = await getConversationMessages(user.id, id);
      res.json({ messages: rows });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load messages.' });
    }
  });

  const snapshotSchema = z.object({
    snapshotDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    views: z.number().int().min(0),
    subscribers: z.number().int().min(0),
    watchTimeHours: z.number().int().min(0),
    ctrPercent: z.string().max(10),
    avgRetentionPercent: z.string().max(10),
  });

  app.post('/api/analytics/snapshot', requireAuth, async (req: AuthRequest, res) => {
    const parsed = snapshotSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Valid analytics snapshot fields are required.' });
      return;
    }
    try {
      const user = await syncUser(req.user!.uid, req.user!.email ?? '');
      const snapshot = await saveAnalyticsSnapshot(user.id, { ...parsed.data, source: 'manual' });
      res.status(201).json({ snapshot });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to save snapshot.' });
    }
  });

  app.post('/api/billing/plan', requireAuth, async (req: AuthRequest, res) => {
    const rawPlan = req.body?.plan;
    if (rawPlan !== 'free' && rawPlan !== 'pro' && rawPlan !== 'agency') {
      res.status(400).json({ error: 'Invalid subscription plan.' });
      return;
    }
    const plan: 'free' | 'pro' | 'agency' = rawPlan;
    if (plan !== 'free' && !process.env.STRIPE_SECRET_KEY) {
      res.status(402).json({
        error: 'Paid checkout is not yet active because Stripe is not configured. Configure STRIPE_SECRET_KEY on the server to enable live billing.',
        requiresStripeSetup: true,
      });
      return;
    }
    try {
      const user = await syncUser(req.user!.uid, req.user!.email ?? '');
      const subscription = await updatePlanTier(user.id, plan);
      res.json({ subscription, planLimits: PLAN_LIMITS[plan] });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to update plan.' });
    }
  });

  async function logUsageIfAuthed(req: Request, agent: AgentKey, inputChars: number, outputChars: number) {
    const user = await tryOptionalAuth(req);
    if (user) {
      try {
        await recordAiUsage(user.id, agent, 'gemini-helium', AGENT_CREDITS[agent], inputChars, outputChars);
      } catch (e) {
        console.error('Could not record usage:', e);
      }
    }
    return user;
  }

  app.post('/api/ai/master', async (req, res) => {
    const schema = z.object({
      message: z.string().min(1).max(4000),
      channelContext: z.string().max(1500).optional(),
      history: z.array(z.object({ role: z.enum(['user', 'assistant']), content: z.string() })).max(12).optional(),
      conversationId: z.number().int().positive().nullable().optional(),
      useSearch: z.boolean().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please enter a message for Creator Master.' });
      return;
    }

    const routed = classifyAgentIntent(parsed.data.message);
    const historyBlock = (parsed.data.history ?? [])
      .slice(-8)
      .map((m) => `${m.role === 'user' ? 'Creator' : 'Creator Master'}: ${m.content}`)
      .join('\n\n');

    const prompt = `${historyBlock ? `Recent conversation:\n${historyBlock}\n\n` : ''}${parsed.data.channelContext ? `Channel context: ${parsed.data.channelContext}\n\n` : ''}Creator request: ${parsed.data.message}`;

    try {
      const result = await runTextInteraction({
        prompt,
        systemInstruction: `You are CREATOR MASTER, the lead AI strategist inside CREATOR AI (an all-in-one YouTube operating system). You are coordinating the "${routed.label}". Deliver structured, actionable, concrete Markdown guidance tailored to growing a real YouTube channel. Never invent fake channel analytics or sponsorship offers—when metrics are missing, clearly state what data is needed.`,
        useSearch: parsed.data.useSearch ?? (routed.agent === 'research'),
        thinkingLevel: 'low',
      });

      const user = await logUsageIfAuthed(req, routed.agent, prompt.length, result.text.length);
      let conversationId = parsed.data.conversationId ?? null;
      if (user) {
        if (!conversationId) {
          const conv = await createConversationRecord(user.id, parsed.data.message.slice(0, 60), routed.agent);
          conversationId = conv.id;
        }
        await addMessageRecord(user.id, conversationId, 'user', parsed.data.message, routed.agent);
        await addMessageRecord(user.id, conversationId, 'assistant', result.text, routed.agent, {
          sources: result.sources,
        });
      }

      res.json({
        reply: result.text,
        routedAgent: routed.agent,
        routedLabel: routed.label,
        routingReason: routed.reason,
        sources: result.sources,
        conversationId,
        creditsCharged: AGENT_CREDITS[routed.agent],
      });
    } catch (error) {
      handleAiError(res, error, 'Creator Master could not complete this request.');
    }
  });

  app.post('/api/ai/research', async (req, res) => {
    const schema = z.object({
      niche: z.string().min(2).max(160),
      topic: z.string().max(300).optional(),
      competitors: z.string().max(300).optional(),
      mode: z.enum(['ideas', 'trends', 'competitors', 'keywords', 'gaps']).default('ideas'),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please specify a YouTube niche to research.' });
      return;
    }

    try {
      const useSearch = parsed.data.mode === 'trends' || parsed.data.mode === 'competitors';
      if (useSearch) {
        const prompt = `Conduct live YouTube ${parsed.data.mode} research for the niche "${parsed.data.niche}".${parsed.data.topic ? ` Topic focus: ${parsed.data.topic}.` : ''}${parsed.data.competitors ? ` Competitor channels to compare: ${parsed.data.competitors}.` : ''} Return a sharp, structured Markdown brief with: 1) Key current findings, 2) 5 specific video angles with why they work now, 3) Content gaps, and 4) Target search keywords.`;
        const result = await runTextInteraction({
          prompt,
          systemInstruction: 'You are the YouTube Research Agent. Ground trend and competitor findings with real web search results. Cite what you actually found and do not fabricate private analytics or subscriber figures.',
          useSearch: true,
          thinkingLevel: 'medium',
        });
        await logUsageIfAuthed(req, 'research', prompt.length, result.text.length);
        res.json({ mode: parsed.data.mode, markdown: result.text, sources: result.sources, ideas: [] });
        return;
      }

      const prompt = `Generate 8 high-potential YouTube video ideas for the niche "${parsed.data.niche}".${parsed.data.topic ? ` Focus area: ${parsed.data.topic}.` : ''} Mode: ${parsed.data.mode}.`;
      const data = await runJsonInteraction<{
        summary: string;
        keywords: string[];
        ideas: Array<{
          title: string;
          angle: string;
          primaryKeyword: string;
          format: 'long-form' | 'short';
          score: number;
          whyItWorks: string;
        }>;
      }>({
        prompt,
        systemInstruction: 'You are the YouTube Research Agent. Return crisp, clickable, non-clickbait YouTube concepts with honest editorial priority scores (60-98) based on curiosity gap, search intent, and broad appeal.',
        schema: {
          type: 'object',
          properties: {
            summary: { type: 'string' },
            keywords: { type: 'array', items: { type: 'string' } },
            ideas: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  angle: { type: 'string' },
                  primaryKeyword: { type: 'string' },
                  format: { type: 'string', enum: ['long-form', 'short'] },
                  score: { type: 'integer' },
                  whyItWorks: { type: 'string' },
                },
                required: ['title', 'angle', 'primaryKeyword', 'format', 'score', 'whyItWorks'],
              },
            },
          },
          required: ['summary', 'keywords', 'ideas'],
        },
        thinkingLevel: 'low',
      });

      await logUsageIfAuthed(req, 'research', prompt.length, JSON.stringify(data).length);
      res.json({ mode: parsed.data.mode, ...data, sources: [] });
    } catch (error) {
      handleAiError(res, error, 'Research Agent failed to complete this query.');
    }
  });

  app.post('/api/ai/script', async (req, res) => {
    const schema = z.object({
      topic: z.string().min(3).max(240),
      scriptType: z.enum(['long-form', 'shorts', 'documentary', 'educational', 'storytelling', 'explainer']),
      style: z.string().min(2).max(100),
      targetDuration: z.string().max(40).default('10 minutes'),
      audience: z.string().max(200).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please enter a video topic for your script.' });
      return;
    }

    try {
      const prompt = `Write a production-ready YouTube ${parsed.data.scriptType} script about "${parsed.data.topic}". Style/tone: ${parsed.data.style}. Target duration: ${parsed.data.targetDuration}.${parsed.data.audience ? ` Target audience: ${parsed.data.audience}.` : ''}`;
      const data = await runJsonInteraction<{
        title: string;
        hook: string;
        intro: string;
        fullScript: string;
        cta: string;
        voiceoverNotes: string;
        scenes: Array<{ sceneNumber: number; timestamp: string; visual: string; audio: string; bRoll: string }>;
      }>({
        prompt,
        systemInstruction: 'You are an elite YouTube Script Writer Agent. Write tight, spoken-word scripts with zero robotic filler, strong retention loops, concrete examples, clear visual cues, and a natural call to action.',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            hook: { type: 'string' },
            intro: { type: 'string' },
            fullScript: { type: 'string' },
            cta: { type: 'string' },
            voiceoverNotes: { type: 'string' },
            scenes: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  sceneNumber: { type: 'integer' },
                  timestamp: { type: 'string' },
                  visual: { type: 'string' },
                  audio: { type: 'string' },
                  bRoll: { type: 'string' },
                },
                required: ['sceneNumber', 'timestamp', 'visual', 'audio', 'bRoll'],
              },
            },
          },
          required: ['title', 'hook', 'intro', 'fullScript', 'cta', 'voiceoverNotes', 'scenes'],
        },
        thinkingLevel: 'low',
      });

      await logUsageIfAuthed(req, 'script', prompt.length, JSON.stringify(data).length);
      res.json(data);
    } catch (error) {
      handleAiError(res, error, 'Script Writer Agent could not generate the script.');
    }
  });

  app.post('/api/ai/seo', async (req, res) => {
    const schema = z.object({
      topic: z.string().min(3).max(240),
      primaryKeyword: z.string().min(2).max(120),
      summary: z.string().max(1500).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Topic and primary keyword are required.' });
      return;
    }

    try {
      const prompt = `Build a complete YouTube SEO optimization pack for "${parsed.data.topic}" targeting primary keyword "${parsed.data.primaryKeyword}".${parsed.data.summary ? ` Video summary: ${parsed.data.summary}` : ''}`;
      const data = await runJsonInteraction<{
        searchIntent: string;
        titles: Array<{ title: string; angle: string }>;
        description: string;
        tags: string[];
        hashtags: string[];
        keywords: string[];
      }>({
        prompt,
        systemInstruction: 'You are the YouTube SEO Agent. Produce high-CTR, accurate, non-spammy titles (40-70 chars), keyword-rich descriptions with chapter placeholders, targeted tags, and 3-5 hashtags.',
        schema: {
          type: 'object',
          properties: {
            searchIntent: { type: 'string' },
            titles: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  angle: { type: 'string' },
                },
                required: ['title', 'angle'],
              },
            },
            description: { type: 'string' },
            tags: { type: 'array', items: { type: 'string' } },
            hashtags: { type: 'array', items: { type: 'string' } },
            keywords: { type: 'array', items: { type: 'string' } },
          },
          required: ['searchIntent', 'titles', 'description', 'tags', 'hashtags', 'keywords'],
        },
        thinkingLevel: 'low',
      });

      await logUsageIfAuthed(req, 'seo', prompt.length, JSON.stringify(data).length);
      res.json(data);
    } catch (error) {
      handleAiError(res, error, 'SEO Agent could not generate metadata.');
    }
  });

  app.post('/api/ai/thumbnail', async (req, res) => {
    const schema = z.object({
      title: z.string().min(3).max(200),
      niche: z.string().max(120).optional(),
      emotion: z.string().max(100).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please enter a video title for thumbnail concepts.' });
      return;
    }

    try {
      const prompt = `Create 3 distinct high-CTR YouTube thumbnail concepts for "${parsed.data.title}".${parsed.data.niche ? ` Niche: ${parsed.data.niche}.` : ''}${parsed.data.emotion ? ` Target emotion: ${parsed.data.emotion}.` : ''}`;
      const data = await runJsonInteraction<{
        concepts: Array<{
          name: string;
          overlayText: string;
          visualConcept: string;
          composition: string;
          colorPalette: string;
          imagePrompt: string;
        }>;
      }>({
        prompt,
        systemInstruction: 'You are the YouTube Thumbnail Agent. Follow rule-of-thirds, 2-4 word bold overlay text max, high figure-ground contrast, and clean photographic image prompts with no cluttered text inside the generated photo.',
        schema: {
          type: 'object',
          properties: {
            concepts: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  overlayText: { type: 'string' },
                  visualConcept: { type: 'string' },
                  composition: { type: 'string' },
                  colorPalette: { type: 'string' },
                  imagePrompt: { type: 'string' },
                },
                required: ['name', 'overlayText', 'visualConcept', 'composition', 'colorPalette', 'imagePrompt'],
              },
            },
          },
          required: ['concepts'],
        },
        thinkingLevel: 'low',
      });

      await logUsageIfAuthed(req, 'thumbnail', prompt.length, JSON.stringify(data).length);
      res.json(data);
    } catch (error) {
      handleAiError(res, error, 'Thumbnail Agent could not generate concepts.');
    }
  });

  app.post('/api/ai/thumbnail-critique', async (req, res) => {
    const schema = z.object({
      imageBase64: z.string().min(20),
      mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
      videoTitle: z.string().max(200).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please upload a valid JPEG, PNG, or WebP thumbnail.' });
      return;
    }

    try {
      const critique = await runMultimodalCritique({
        imageBase64: parsed.data.imageBase64,
        mimeType: parsed.data.mimeType,
        prompt: `Critique this YouTube thumbnail${parsed.data.videoTitle ? ` for the video title "${parsed.data.videoTitle}"` : ''}. Evaluate: 1) Mobile legibility at small size, 2) Focal subject clarity, 3) Contrast & color separation, 4) Curiosity gap & title synergy, 5) 3 specific improvements.`,
        systemInstruction: 'You are a brutally honest senior YouTube thumbnail designer. Give concrete, visual, actionable feedback in clean Markdown.',
      });
      await logUsageIfAuthed(req, 'thumbnail', 1000, critique.length);
      res.json({ critique });
    } catch (error) {
      handleAiError(res, error, 'Could not critique uploaded thumbnail.');
    }
  });

  const genericToolSchema = z.object({
    prompt: z.string().min(5).max(8000),
    context: z.string().max(4000).optional(),
  });

  const AGENT_PROMPTS: Record<Exclude<AgentKey, 'master' | 'research' | 'script' | 'seo' | 'thumbnail'>, { system: string; label: string }> = {
    production: {
      label: 'Video Production Agent',
      system: 'You are the YouTube Video Production Agent. Output practical Markdown covering editing pace, scene breakdown, B-roll shot list, sound effects & background music mood, color notes, and SRT-ready subtitle timing when a transcript is supplied.',
    },
    shorts: {
      label: 'YouTube Shorts Agent',
      system: 'You are the YouTube Shorts Agent. Repurpose topics or long-form scripts into punchy vertical 9:16 Shorts concepts with 2-second scroll-stopping hooks, 45-60s voiceover scripts, on-screen captions, editing cut notes, titles, and hashtags.',
    },
    analytics: {
      label: 'Analytics Agent',
      system: 'You are the YouTube Analytics Agent. ONLY analyze numbers explicitly provided by the user. Never invent views, CTR, watch time, or retention metrics. Deliver clear diagnosis, top hypotheses, and prioritized experiments.',
    },
    community: {
      label: 'Community Manager Agent',
      system: 'You are the YouTube Community Manager Agent. Analyze comment sentiment, draft warm on-brand reply options (noting they require creator approval before posting), write community posts, poll ideas, and viewer FAQs.',
    },
    calendar: {
      label: 'Content Planner Agent',
      system: 'You are the YouTube Content Planner Agent. Build realistic weekly or monthly publishing calendars balancing search, browse, and Shorts formats with clear production milestones and upload reminders.',
    },
    monetization: {
      label: 'Monetization Agent',
      system: 'You are the YouTube Monetization Agent. Draft persuasive sponsorship proposals, brand outreach emails, affiliate integration angles, media kit templates, and deliverable packages. Never fabricate sponsorship offers, brands deals, or projected revenue figures.',
    },
  };

  for (const key of Object.keys(AGENT_PROMPTS) as Array<keyof typeof AGENT_PROMPTS>) {
    app.post(`/api/ai/${key}`, async (req, res) => {
      const parsed = genericToolSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: `Please provide details for the ${AGENT_PROMPTS[key].label}.` });
        return;
      }
      try {
        const fullPrompt = `${parsed.data.context ? `Context:\n${parsed.data.context}\n\n` : ''}${parsed.data.prompt}`;
        const result = await runTextInteraction({
          prompt: fullPrompt,
          systemInstruction: AGENT_PROMPTS[key].system,
          thinkingLevel: 'low',
        });
        await logUsageIfAuthed(req, key, fullPrompt.length, result.text.length);
        res.json({ output: result.text, agent: key, creditsCharged: AGENT_CREDITS[key] });
      } catch (error) {
        handleAiError(res, error, `${AGENT_PROMPTS[key].label} failed to run.`);
      }
    });
  }

  app.post('/api/ai/workflow', async (req, res) => {
    const schema = z.object({
      topic: z.string().min(4).max(300),
      niche: z.string().max(120).default('Tech & AI'),
      audience: z.string().max(200).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please describe the video topic to automate.' });
      return;
    }

    try {
      const prompt = `Execute an end-to-end YouTube video preparation workflow for the topic: "${parsed.data.topic}". Niche: ${parsed.data.niche}.${parsed.data.audience ? ` Audience: ${parsed.data.audience}.` : ''}`;
      const pack = await runJsonInteraction<{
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
      }>({
        prompt,
        systemInstruction: 'You are the Creator AI autonomous workflow engine. Produce a cohesive, launch-ready YouTube video pack covering all planning, scripting, SEO, thumbnail, Shorts, and publishing steps.',
        schema: {
          type: 'object',
          properties: {
            understoodGoal: { type: 'string' },
            researchSummary: { type: 'string' },
            videoAngles: { type: 'array', items: { type: 'string' } },
            selectedAngle: { type: 'string' },
            scriptOutline: { type: 'string' },
            titleOptions: { type: 'array', items: { type: 'string' } },
            description: { type: 'string' },
            thumbnailConcepts: { type: 'array', items: { type: 'string' } },
            shortsIdeas: { type: 'array', items: { type: 'string' } },
            publishingChecklist: { type: 'array', items: { type: 'string' } },
          },
          required: [
            'understoodGoal',
            'researchSummary',
            'videoAngles',
            'selectedAngle',
            'scriptOutline',
            'titleOptions',
            'description',
            'thumbnailConcepts',
            'shortsIdeas',
            'publishingChecklist',
          ],
        },
        thinkingLevel: 'medium',
      });

      await logUsageIfAuthed(req, 'master', prompt.length, JSON.stringify(pack).length);
      res.json({ pack });
    } catch (error) {
      handleAiError(res, error, 'Autonomous workflow could not finish.');
    }
  });

  return app;
}
