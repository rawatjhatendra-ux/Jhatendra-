export type AgentKey =
  | 'master'
  | 'research'
  | 'script'
  | 'seo'
  | 'thumbnail'
  | 'production'
  | 'shorts'
  | 'analytics'
  | 'community'
  | 'calendar'
  | 'monetization';

export const AGENT_CREDITS: Record<AgentKey, number> = {
  master: 2,
  research: 3,
  script: 4,
  seo: 2,
  thumbnail: 2,
  production: 3,
  shorts: 2,
  analytics: 2,
  community: 1,
  calendar: 2,
  monetization: 3,
};

export const PLAN_LIMITS = {
  free: { name: 'Free', monthlyCredits: 100, priceMonthly: 0, maxProjects: 5 },
  pro: { name: 'Pro', monthlyCredits: 1500, priceMonthly: 29, maxProjects: 100 },
  agency: { name: 'Agency', monthlyCredits: 10000, priceMonthly: 99, maxProjects: 9999 },
} as const;

export type PlanTier = keyof typeof PLAN_LIMITS;

export function classifyAgentIntent(instruction: string): {
  agent: AgentKey;
  label: string;
  reason: string;
} {
  const text = instruction.toLowerCase();

  if (/(sponsor|brand deal|media kit|affiliate|monetiz|rate card|revenue|pitch email)/.test(text)) {
    return {
      agent: 'monetization',
      label: 'Monetization Agent',
      reason: 'Detected sponsorship, affiliate, or creator business planning intent.',
    };
  }
  if (/(comment|reply|poll|community post|sentiment|faq|audience question)/.test(text)) {
    return {
      agent: 'community',
      label: 'Community Manager Agent',
      reason: 'Detected audience engagement, comment, or community post intent.',
    };
  }
  if (/(short|reel|vertical|repurpose|60 second|clip|tiktok)/.test(text)) {
    return {
      agent: 'shorts',
      label: 'YouTube Shorts Agent',
      reason: 'Detected vertical short-form repurposing or Shorts script intent.',
    };
  }
  if (/(thumbnail|cover|ctr visual|poster|midjourney|image prompt|critique)/.test(text)) {
    return {
      agent: 'thumbnail',
      label: 'Thumbnail Agent',
      reason: 'Detected thumbnail concept, overlay copy, or visual prompt intent.',
    };
  }
  if (/(seo|title|description|tag|hashtag|keyword|metadata|search intent)/.test(text)) {
    return {
      agent: 'seo',
      label: 'YouTube SEO Agent',
      reason: 'Detected title optimization, metadata, or search keyword intent.',
    };
  }
  if (/(script|hook|voiceover|cta|storytell|documentary|explainer|scene-by-scene)/.test(text)) {
    return {
      agent: 'script',
      label: 'Script Writer Agent',
      reason: 'Detected script drafting, hook writing, or scene structure intent.',
    };
  }
  if (/(b-roll|editing|subtitle|caption|music|production|shot list|workflow)/.test(text)) {
    return {
      agent: 'production',
      label: 'Video Production Agent',
      reason: 'Detected editing plan, B-roll, audio, or subtitle generation intent.',
    };
  }
  if (/(calendar|schedule|weekly|monthly plan|roadmap|pipeline|upload reminder|cadence)/.test(text)) {
    return {
      agent: 'calendar',
      label: 'Content Planner Agent',
      reason: 'Detected content calendar or publishing schedule intent.',
    };
  }
  if (/(analytic|retention|watch time|views|subscriber|ctr|underperform|top video|audit)/.test(text)) {
    return {
      agent: 'analytics',
      label: 'Analytics Agent',
      reason: 'Detected channel performance or retention analysis intent.',
    };
  }
  if (/(research|niche|viral idea|competitor|content gap|trend|video idea|topic)/.test(text)) {
    return {
      agent: 'research',
      label: 'YouTube Research Agent',
      reason: 'Detected niche research, trend discovery, or video ideation intent.',
    };
  }

  return {
    agent: 'master',
    label: 'Creator Master',
    reason: 'Coordinating a multi-agent YouTube strategy response.',
  };
}

export function calculateWordCountAndDuration(text: string): {
  wordCount: number;
  estimatedMinutes: number;
  estimatedSeconds: number;
} {
  const cleaned = text.trim();
  if (!cleaned) {
    return { wordCount: 0, estimatedMinutes: 0, estimatedSeconds: 0 };
  }
  const words = cleaned.split(/\s+/).filter(Boolean).length;
  // Standard YouTube voiceover pacing: ~145 words per minute
  const totalSeconds = Math.round((words / 145) * 60);
  return {
    wordCount: words,
    estimatedMinutes: Math.floor(totalSeconds / 60),
    estimatedSeconds: totalSeconds % 60,
  };
}

export function evaluateSeoChecklist(input: {
  title: string;
  description: string;
  tags: string[];
  hashtags: string[];
  primaryKeyword: string;
}): Array<{ id: string; label: string; passed: boolean; tip: string }> {
  const title = input.title.trim();
  const desc = input.description.trim();
  const kw = input.primaryKeyword.trim().toLowerCase();

  return [
    {
      id: 'title-length',
      label: 'Title length (40–70 characters)',
      passed: title.length >= 40 && title.length <= 70,
      tip: title.length < 40 ? 'Add clarity or curiosity hook.' : title.length > 70 ? 'Trim to avoid mobile truncation.' : 'Optimal length for desktop and mobile.',
    },
    {
      id: 'keyword-in-title',
      label: 'Primary keyword inside title',
      passed: kw.length > 0 && title.toLowerCase().includes(kw),
      tip: kw ? 'Include exact or close match in the first 50 chars.' : 'Set a primary keyword first.',
    },
    {
      id: 'description-depth',
      label: 'Description depth (150+ characters)',
      passed: desc.length >= 150,
      tip: 'Explain the video outcome, chapters, and key links.',
    },
    {
      id: 'keyword-in-desc',
      label: 'Keyword in opening description',
      passed: kw.length > 0 && desc.slice(0, 200).toLowerCase().includes(kw),
      tip: 'Place your target keyword in the first two lines.',
    },
    {
      id: 'tags-count',
      label: 'At least 5 targeted tags',
      passed: input.tags.filter((t) => t.trim().length > 0).length >= 5,
      tip: 'Combine broad category tags with long-tail variations.',
    },
    {
      id: 'hashtags-range',
      label: '2–5 focused hashtags',
      passed: input.hashtags.length >= 2 && input.hashtags.length <= 5,
      tip: 'YouTube displays the first 3 hashtags above your title.',
    },
  ];
}

export function canConsumeCredits(used: number, limit: number, cost: number): {
  allowed: boolean;
  remaining: number;
} {
  const remaining = Math.max(0, limit - used);
  return {
    allowed: used + cost <= limit,
    remaining,
  };
}

export const AUTONOMOUS_WORKFLOW_STEPS = [
  'Understand topic & audience',
  'Research live context & trends',
  'Generate video angles',
  'Select strongest angle',
  'Write structured script',
  'Generate SEO title options',
  'Write optimized description',
  'Design thumbnail concepts',
  'Repurpose into Shorts ideas',
  'Build publishing checklist',
  'Save full pack to project',
] as const;

export function buildSafeMarkdownExport(title: string, sections: Array<{ heading: string; body: string }>): string {
  const header = `# ${title.trim() || 'Creator AI Export'}\n`;
  const content = sections
    .filter((s) => s.body.trim().length > 0)
    .map((s) => `## ${s.heading}\n\n${s.body.trim()}`)
    .join('\n\n---\n\n');
  return `${header}\n${content}\n`;
}

export function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
