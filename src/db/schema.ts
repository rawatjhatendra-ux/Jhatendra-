import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

// 1. users (linked to Firebase Auth UID)
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').default(''),
  avatarUrl: text('avatar_url').default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 2. profiles
export const profiles = pgTable('profiles', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  channelName: text('channel_name').default(''),
  niche: text('niche').default('Tech & AI Tutorials'),
  targetAudience: text('target_audience').default(''),
  brandVoice: text('brand_voice').default('Clear, energetic, practical'),
  uploadCadence: text('upload_cadence').default('1 long-form + 3 Shorts / week'),
  defaultModel: text('default_model').default('gemini-helium'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 3. youtube_channels
export const youtubeChannels = pgTable('youtube_channels', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  channelId: text('channel_id').notNull(),
  title: text('title').notNull(),
  handle: text('handle').default(''),
  subscriberCount: integer('subscriber_count').default(0),
  viewCount: integer('view_count').default(0),
  videoCount: integer('video_count').default(0),
  watchTimeHours: integer('watch_time_hours').default(0),
  isConnected: boolean('is_connected').default(false).notNull(),
  lastSyncedAt: timestamp('last_synced_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 4. projects
export const projects = pgTable('projects', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  folder: text('folder').default('General').notNull(),
  title: text('title').notNull(),
  topic: text('topic').default(''),
  status: text('status').default('idea').notNull(), // idea | scripting | filming | editing | scheduled | published
  description: text('description').default(''),
  workflowState: jsonb('workflow_state').default({}),
  targetPublishDate: text('target_publish_date').default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 5. video_ideas
export const videoIdeas = pgTable('video_ideas', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  projectId: integer('project_id').references(() => projects.id, { onDelete: 'set null' }),
  title: text('title').notNull(),
  niche: text('niche').default(''),
  angle: text('angle').default(''),
  keyword: text('keyword').default(''),
  score: integer('score').default(0),
  notes: text('notes').default(''),
  format: text('format').default('long-form').notNull(), // long-form | short
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 6. scripts
export const scripts = pgTable('scripts', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  projectId: integer('project_id').references(() => projects.id, { onDelete: 'set null' }),
  title: text('title').notNull(),
  scriptType: text('script_type').default('educational').notNull(),
  writingStyle: text('writing_style').default('engaging').notNull(),
  hook: text('hook').default(''),
  body: text('body').notNull(),
  cta: text('cta').default(''),
  scenes: jsonb('scenes').default([]),
  voiceoverNotes: text('voiceover_notes').default(''),
  wordCount: integer('word_count').default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 7. thumbnails
export const thumbnails = pgTable('thumbnails', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  projectId: integer('project_id').references(() => projects.id, { onDelete: 'set null' }),
  title: text('title').notNull(),
  overlayText: text('overlay_text').default(''),
  concept: text('concept').notNull(),
  imagePrompt: text('image_prompt').notNull(),
  colorPalette: text('color_palette').default(''),
  composition: text('composition').default(''),
  critique: text('critique').default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 8. content_calendar
export const contentCalendar = pgTable('content_calendar', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  projectId: integer('project_id').references(() => projects.id, { onDelete: 'set null' }),
  title: text('title').notNull(),
  format: text('format').default('long-form').notNull(), // long-form | short | live | community
  status: text('status').default('planned').notNull(), // planned | scripting | filming | editing | scheduled | published
  scheduledDate: text('scheduled_date').notNull(), // YYYY-MM-DD
  reminderEnabled: boolean('reminder_enabled').default(true).notNull(),
  notes: text('notes').default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 9. analytics_snapshots
export const analyticsSnapshots = pgTable('analytics_snapshots', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  channelId: text('channel_id').default(''),
  snapshotDate: text('snapshot_date').notNull(),
  views: integer('views').default(0).notNull(),
  subscribers: integer('subscribers').default(0).notNull(),
  watchTimeHours: integer('watch_time_hours').default(0).notNull(),
  ctrPercent: text('ctr_percent').default('0.0'),
  avgRetentionPercent: text('avg_retention_percent').default('0.0'),
  source: text('source').default('manual').notNull(), // youtube_api | manual
  metadata: jsonb('metadata').default({}),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 10. conversations
export const conversations = pgTable('conversations', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  agentType: text('agent_type').default('master').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 11. messages
export const messages = pgTable('messages', {
  id: serial('id').primaryKey(),
  conversationId: integer('conversation_id')
    .references(() => conversations.id, { onDelete: 'cascade' })
    .notNull(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  role: text('role').notNull(), // user | assistant
  content: text('content').notNull(),
  routedAgent: text('routed_agent').default('master'),
  structuredPayload: jsonb('structured_payload').default({}),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 12. subscriptions
export const subscriptions = pgTable('subscriptions', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  plan: text('plan').default('free').notNull(), // free | pro | agency
  status: text('status').default('active').notNull(),
  monthlyCreditLimit: integer('monthly_credit_limit').default(100).notNull(),
  creditsUsed: integer('credits_used').default(0).notNull(),
  stripeCustomerId: text('stripe_customer_id').default(''),
  stripeSubscriptionId: text('stripe_subscription_id').default(''),
  currentPeriodEnd: timestamp('current_period_end'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 13. ai_usage
export const aiUsage = pgTable('ai_usage', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  agentType: text('agent_type').notNull(),
  model: text('model').default('gemini-helium').notNull(),
  creditsCharged: integer('credits_charged').default(1).notNull(),
  inputChars: integer('input_chars').default(0).notNull(),
  outputChars: integer('output_chars').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 14. production_tasks
export const productionTasks = pgTable('production_tasks', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  projectId: integer('project_id').references(() => projects.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  stage: text('stage').default('pre-production').notNull(), // pre-production | filming | editing | publishing
  completed: boolean('completed').default(false).notNull(),
  dueDate: text('due_date').default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  profile: one(profiles, { fields: [users.id], references: [profiles.userId] }),
  subscription: one(subscriptions, { fields: [users.id], references: [subscriptions.userId] }),
  projects: many(projects),
  scripts: many(scripts),
  ideas: many(videoIdeas),
  thumbnails: many(thumbnails),
  calendarItems: many(contentCalendar),
  conversations: many(conversations),
  tasks: many(productionTasks),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  owner: one(users, { fields: [projects.userId], references: [users.id] }),
  scripts: many(scripts),
  ideas: many(videoIdeas),
  thumbnails: many(thumbnails),
  tasks: many(productionTasks),
}));
