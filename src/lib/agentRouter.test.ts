import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSafeMarkdownExport,
  calculateWordCountAndDuration,
  canConsumeCredits,
  classifyAgentIntent,
  evaluateSeoChecklist,
  isSafeHttpUrl,
} from './agentRouter';

test('classifyAgentIntent routes creator instructions accurately', () => {
  assert.equal(classifyAgentIntent('Write a documentary script about cameras').agent, 'script');
  assert.equal(classifyAgentIntent('Generate 10 SEO titles and tags').agent, 'seo');
  assert.equal(classifyAgentIntent('Critique my thumbnail concept').agent, 'thumbnail');
  assert.equal(classifyAgentIntent('Turn my long video into Shorts ideas').agent, 'shorts');
  assert.equal(classifyAgentIntent('Prepare a sponsorship proposal email').agent, 'monetization');
  assert.equal(classifyAgentIntent('Create a monthly content calendar').agent, 'calendar');
  assert.equal(classifyAgentIntent('Find 20 viral video ideas in my niche').agent, 'research');
  assert.equal(classifyAgentIntent('Analyze my audience retention drop').agent, 'analytics');
  assert.equal(classifyAgentIntent('Draft comment replies and a community poll').agent, 'community');
  assert.equal(classifyAgentIntent('Plan B-roll and background music').agent, 'production');
  assert.equal(classifyAgentIntent('Hello help me grow').agent, 'master');
});

test('calculateWordCountAndDuration computes voiceover pacing at 145 wpm', () => {
  const words = Array(145).fill('word').join(' ');
  const res = calculateWordCountAndDuration(words);
  assert.equal(res.wordCount, 145);
  assert.equal(res.estimatedMinutes, 1);
  assert.equal(res.estimatedSeconds, 0);
  assert.equal(calculateWordCountAndDuration('   ').wordCount, 0);
});

test('evaluateSeoChecklist validates length, keyword placement, tags, and hashtags', () => {
  const strong = evaluateSeoChecklist({
    title: '7 AI Video Editing Tools That Save Real Editing Hours',
    description: 'In this practical test of AI video editing tools, I measure real export speeds, audio cleanup, and timeline accuracy across seven popular apps so you can pick the right stack.',
    tags: ['ai video editing', 'youtube workflow', 'creator tools', 'video editing', 'solo youtuber'],
    hashtags: ['#ai', '#youtube', '#editing'],
    primaryKeyword: 'ai video editing',
  });
  assert.equal(strong.every((item) => item.passed), true);

  const weak = evaluateSeoChecklist({
    title: 'Hi',
    description: 'Short',
    tags: ['one'],
    hashtags: ['#only'],
    primaryKeyword: 'editing',
  });
  assert.equal(weak.every((item) => !item.passed), true);
});

test('canConsumeCredits enforces monthly allowance cleanly', () => {
  assert.deepEqual(canConsumeCredits(98, 100, 2), { allowed: true, remaining: 2 });
  assert.deepEqual(canConsumeCredits(99, 100, 2), { allowed: false, remaining: 1 });
});

test('isSafeHttpUrl rejects javascript and data URLs', () => {
  assert.equal(isSafeHttpUrl('https://youtube.com/watch?v=abc'), true);
  assert.equal(isSafeHttpUrl('http://example.com'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,<script>alert(1)</script>'), false);
});

test('buildSafeMarkdownExport formats non-empty sections cleanly', () => {
  const md = buildSafeMarkdownExport('Test Pack', [
    { heading: 'Hook', body: 'Hello world' },
    { heading: 'Empty', body: '   ' },
    { heading: 'CTA', body: 'Subscribe' },
  ]);
  assert.match(md, /# Test Pack/);
  assert.match(md, /## Hook/);
  assert.doesNotMatch(md, /## Empty/);
  assert.match(md, /## CTA/);
});
