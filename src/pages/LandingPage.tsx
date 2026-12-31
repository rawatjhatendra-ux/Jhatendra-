import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { Button, ResilientImage } from '../components/ui/Primitives';
import { HERO_IMAGE, THUMB_STUDIO_IMAGE, THUMB_TECH_IMAGE } from '../data/demoSeed';
import type { PageId } from '../types';

const AGENTS = [
  { num: '01', name: 'Research Agent', desc: 'Grounded trend discovery, competitor gap audits, and prioritized video ideas.' },
  { num: '02', name: 'Script Writer', desc: 'Retention-focused long-form, Shorts, documentary, and storytelling scripts with scenes.' },
  { num: '03', name: 'SEO Optimizer', desc: 'Search-intent titles, descriptions, tags, hashtags, and live checklist scoring.' },
  { num: '04', name: 'Thumbnail Studio', desc: 'Composition rules, text overlays, prompts, and uploaded thumbnail visual critique.' },
  { num: '05', name: 'Production Planner', desc: 'Editing cues, B-roll shot lists, music mood, and subtitle timing workflows.' },
  { num: '06', name: 'Shorts Repurposer', desc: 'Turn long videos into vertical 9:16 hooks, scripts, captions, and cut notes.' },
  { num: '07', name: 'Analytics Advisor', desc: 'Retention and CTR diagnostics strictly grounded in your real channel figures.' },
  { num: '08', name: 'Community Manager', desc: 'Comment sentiment, reply drafts, polls, and posts gated by your approval.' },
  { num: '09', name: 'Content Calendar', desc: 'Weekly and monthly publishing plans with status tracking and reminders.' },
  { num: '10', name: 'Monetization Hub', desc: 'Sponsorship proposals, outreach emails, media kit drafts, and rate structures.' },
];

export function LandingPage({
  onEnterWorkspace,
  onOpenAuth,
  onNavigate,
}: {
  onEnterWorkspace: () => void;
  onOpenAuth: () => void;
  onNavigate: (page: PageId) => void;
}) {
  return (
    <div className="min-h-screen bg-[#09090B] text-[#F4F4F5]">
      {/* Exact 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#09090B]/90 backdrop-blur-md border-b border-[#1C1F28]">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-[#F4F4F5] whitespace-nowrap shrink-0"
          >
            Creator AI
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#A1A1AA]">
            <a href="#platform" className="hover:text-[#F4F4F5] transition-colors whitespace-nowrap shrink-0">
              Platform
            </a>
            <a href="#agents" className="hover:text-[#F4F4F5] transition-colors whitespace-nowrap shrink-0">
              Agents
            </a>
            <a href="#workflow" className="hover:text-[#F4F4F5] transition-colors whitespace-nowrap shrink-0">
              Workflow
            </a>
            <a href="#pricing" className="hover:text-[#F4F4F5] transition-colors whitespace-nowrap shrink-0">
              Pricing
            </a>
          </nav>

          <div className="shrink-0">
            <Button onClick={onEnterWorkspace} size="sm">
              Open Studio
            </Button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero Split */}
        <section className="max-w-6xl mx-auto px-6 pt-16 pb-20 lg:pt-24 lg:pb-24">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs font-medium text-[#A1A1AA] tracking-wide">
                YouTube Operating System · Built for creators and agencies
              </p>
              <h1 className="text-[clamp(2.25rem,4.5vw,3.5rem)] font-bold leading-[1.08] tracking-tight text-[#F4F4F5]">
                Your entire YouTube business, run from one desk.
              </h1>
              <p className="text-base text-[#A1A1AA] leading-relaxed max-w-xl">
                Creator Master coordinates ten specialized agents for research, scripting, SEO, thumbnails, Shorts, scheduling, and sponsorships—saving every draft directly inside your project workspace.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button size="lg" onClick={onEnterWorkspace}>
                  <span>Open Studio</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
                <Button size="lg" variant="secondary" onClick={onOpenAuth}>
                  Sign in with Google
                </Button>
              </div>
              <p className="text-xs text-[#71717A]">
                Explore immediately with preview data or sign in to save projects in PostgreSQL.
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] rounded-2xl overflow-hidden border border-[#222530] bg-[#111318]">
                <ResilientImage
                  src={HERO_IMAGE}
                  alt="Dark minimalist YouTube creator production desk with camera and dual reference monitors"
                  className="w-full h-full object-cover"
                  fallbackTitle="Creator AI Studio Desk"
                />
              </div>
            </div>
          </div>

          {/* Full-width 4-column metric/capability summary strip below split */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#1F222C] border border-[#1F222C] rounded-xl overflow-hidden mt-14">
            {[
              { value: '10', label: 'Specialized AI agents' },
              { value: '11 steps', label: 'Autonomous video workflow' },
              { value: '14 tables', label: 'Relational creator workspace' },
              { value: '18 views', label: 'From research to sponsorship' },
            ].map((item) => (
              <div key={item.label} className="bg-[#0D0F14] px-6 py-5">
                <p className="text-xl font-semibold font-mono tabular-nums text-[#F4F4F5]">{item.value}</p>
                <p className="text-xs text-[#91919D] mt-1">{item.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Platform Visual Proof */}
        <section id="platform" className="max-w-6xl mx-auto px-6 py-20 border-t border-[#181B23]">
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-4">
              <h2 className="text-3xl font-semibold tracking-tight text-[#F4F4F5]">
                Structured output, not blank chat boxes.
              </h2>
              <p className="text-sm text-[#A1A1AA] leading-relaxed">
                Every studio formats deliverables ready for filming, editing, and publishing. Copy titles straight into YouTube Studio, critique uploaded thumbnails side by side, and export complete production packs as Markdown.
              </p>
              <div className="pt-2 space-y-2.5 text-sm text-[#D4D4D8]">
                <p>01. Grounded web search citations for trend and competitor research</p>
                <p>02. Multimodal image critique for uploaded thumbnails</p>
                <p>03. Real channel separation—preview figures are always clearly labeled</p>
              </div>
            </div>
            <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
              <div className="rounded-xl overflow-hidden border border-[#222530] bg-[#111318]">
                <ResilientImage
                  src={THUMB_TECH_IMAGE}
                  alt="High-contrast studio microphone and laptop composition for thumbnail testing"
                  className="w-full aspect-video object-cover"
                />
                <div className="p-4 space-y-1">
                  <p className="text-sm font-medium text-[#F4F4F5]">Thumbnail Direction</p>
                  <p className="text-xs text-[#91919D]">Rule-of-thirds copy layout · 2–4 word overlays</p>
                </div>
              </div>
              <div className="rounded-xl overflow-hidden border border-[#222530] bg-[#111318]">
                <ResilientImage
                  src={THUMB_STUDIO_IMAGE}
                  alt="Cinema lens close-up in dark color grading studio"
                  className="w-full aspect-video object-cover"
                />
                <div className="p-4 space-y-1">
                  <p className="text-sm font-medium text-[#F4F4F5]">Production Breakdown</p>
                  <p className="text-xs text-[#91919D]">B-roll cues · scene timing · voiceover pacing</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Ten Specialized Agents */}
        <section id="agents" className="max-w-6xl mx-auto px-6 py-20 border-t border-[#181B23]">
          <div className="max-w-2xl space-y-3 mb-12">
            <h2 className="text-3xl font-semibold tracking-tight text-[#F4F4F5]">
              One coordinator, ten dedicated desks.
            </h2>
            <p className="text-sm text-[#A1A1AA] leading-relaxed">
              Ask Creator Master in plain language and it routes your task automatically, or jump directly into any specialized studio.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-x-6 gap-y-8">
            {AGENTS.map((agent) => (
              <div key={agent.num} className="space-y-2 border-t border-[#222530] pt-4">
                <p className="font-mono tabular-nums text-xs text-[#71717A]">{agent.num}</p>
                <h3 className="text-sm font-semibold text-[#F4F4F5]">{agent.name}</h3>
                <p className="text-xs text-[#91919D] leading-relaxed">{agent.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Autonomous Workflow */}
        <section id="workflow" className="max-w-6xl mx-auto px-6 py-20 border-t border-[#181B23]">
          <div className="grid lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <h2 className="text-3xl font-semibold tracking-tight text-[#F4F4F5]">
                From single prompt to full production pack.
              </h2>
              <p className="text-sm text-[#A1A1AA] leading-relaxed">
                Run the autonomous 11-step workflow inside Projects to prepare your next upload end to end, review every deliverable, and save it cleanly to your library.
              </p>
              <Button variant="secondary" onClick={() => onNavigate('projects')}>
                Run workflow builder
              </Button>
            </div>
            <div className="lg:col-span-7 bg-[#101217] border border-[#20232D] rounded-xl p-6">
              <p className="text-xs text-[#71717A] mb-4">Example command: “Prepare my next video about the best AI tools.”</p>
              <ol className="grid sm:grid-cols-2 gap-x-8 gap-y-3 text-sm text-[#D4D4D8]">
                {[
                  '01. Understand topic & audience',
                  '02. Research live trends',
                  '03. Generate video angles',
                  '04. Select strongest angle',
                  '05. Write structured script',
                  '06. Generate SEO title options',
                  '07. Write optimized description',
                  '08. Design thumbnail concepts',
                  '09. Repurpose Shorts ideas',
                  '10. Build publishing checklist',
                  '11. Save pack to project',
                ].map((step) => (
                  <li key={step} className="tabular-nums py-1.5 border-b border-[#1A1D26]">
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="max-w-6xl mx-auto px-6 py-20 border-t border-[#181B23]">
          <div className="max-w-2xl space-y-3 mb-12">
            <h2 className="text-3xl font-semibold tracking-tight text-[#F4F4F5]">
              Simple plans for solo creators and teams.
            </h2>
            <p className="text-sm text-[#A1A1AA]">
              Transparent monthly credit limits. Billing checkout activates once your Stripe keys are connected.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                name: 'Free',
                audience: 'For getting started',
                price: '$0',
                credits: '100 AI credits / month',
                features: ['Up to 5 projects', 'Creator Master & all 10 studios', 'Local preview + cloud sync', 'Markdown export'],
              },
              {
                name: 'Pro',
                audience: 'For full-time YouTubers',
                price: '$29',
                credits: '1,500 AI credits / month',
                features: ['Up to 100 projects', 'Autonomous 11-step workflows', 'Multimodal thumbnail critique', 'Priority database workspace'],
                featured: true,
              },
              {
                name: 'Agency',
                audience: 'For multi-channel teams',
                price: '$99',
                credits: '10,000 AI credits / month',
                features: ['Unlimited project folders', 'Client sponsorship media kits', 'Channel analytics history', 'Stripe-ready billing hooks'],
              },
            ].map((tier) => (
              <div
                key={tier.name}
                className={`rounded-xl p-6 flex flex-col justify-between border ${
                  tier.featured
                    ? 'bg-[#14161D] border-rose-500/50'
                    : 'bg-[#101217] border-[#20232D]'
                }`}
              >
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold text-[#F4F4F5]">{tier.name}</h3>
                    <p className="text-xs text-[#91919D] mt-0.5">{tier.audience}</p>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold font-mono tabular-nums text-[#F4F4F5]">{tier.price}</span>
                    <span className="text-xs text-[#71717A]">/ month</span>
                  </div>
                  <p className="text-xs font-mono tabular-nums text-[#D4D4D8] pb-3 border-b border-[#222530]">
                    {tier.credits}
                  </p>
                  <ul className="space-y-2.5 text-sm text-[#A1A1AA]">
                    {tier.features.map((f) => (
                      <li key={f} className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 text-rose-500 shrink-0" aria-hidden="true" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="pt-6">
                  <Button
                    variant={tier.featured ? 'primary' : 'secondary'}
                    className="w-full"
                    onClick={() => onNavigate('billing')}
                  >
                    {tier.name === 'Free' ? 'Start Free' : `Select ${tier.name}`}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-[#181B23] py-10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#71717A]">
          <p>Creator AI · Your Entire YouTube Business, Powered by AI.</p>
          <div className="flex items-center gap-6">
            <button type="button" onClick={onEnterWorkspace} className="hover:text-[#F4F4F5] cursor-pointer">
              Dashboard
            </button>
            <button type="button" onClick={() => onNavigate('settings')} className="hover:text-[#F4F4F5] cursor-pointer">
              Integrations
            </button>
            <button type="button" onClick={onOpenAuth} className="hover:text-[#F4F4F5] cursor-pointer">
              Sign in
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
