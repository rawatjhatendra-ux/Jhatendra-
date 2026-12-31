import React, { useState } from 'react';
import { Check } from 'lucide-react';
import {
  Button,
  NoticeBanner,
  Panel,
  SectionHeader,
} from '../components/ui/Primitives';
import { apiRequest } from '../lib/api';
import { PLAN_LIMITS, type PlanTier } from '../lib/agentRouter';
import type { IntegrationStatus, SubscriptionState } from '../types';

export function BillingPage({
  subscription,
  integrations,
  isSignedIn,
  onPlanUpdated,
}: {
  subscription: SubscriptionState;
  integrations: IntegrationStatus;
  isSignedIn: boolean;
  onPlanUpdated: (next: SubscriptionState) => void;
}) {
  const [loadingPlan, setLoadingPlan] = useState<PlanTier | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const remaining = Math.max(0, subscription.monthlyCreditLimit - subscription.creditsUsed);
  const usagePct = Math.min(
    100,
    Math.round((subscription.creditsUsed / Math.max(1, subscription.monthlyCreditLimit)) * 100)
  );

  const handleSelectPlan = async (plan: PlanTier) => {
    setError(null);
    setNotice(null);
    if (!isSignedIn) {
      setError('Sign in with Google to manage your subscription plan.');
      return;
    }
    setLoadingPlan(plan);
    try {
      const res = await apiRequest<{ subscription: SubscriptionState }>('/api/billing/plan', {
        body: { plan },
        requireToken: true,
      });
      onPlanUpdated(res.subscription);
      setNotice(`Updated plan to ${PLAN_LIMITS[plan].name}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to switch plans right now.');
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Subscription & Billing"
        description="Track monthly AI credits and manage your plan tier. Paid checkout requires Stripe server configuration—no simulated payments are processed."
      />

      {!integrations.stripeConfigured && (
        <NoticeBanner
          tone="info"
          message="Billing architecture ready: Configure STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET on the server to activate live Pro and Agency checkout."
        />
      )}

      {error && <NoticeBanner tone="error" message={error} onDismiss={() => setError(null)} />}
      {notice && <NoticeBanner tone="success" message={notice} onDismiss={() => setNotice(null)} />}

      <Panel className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[#91919D]">Current plan</p>
            <h2 className="text-xl font-semibold text-[#F4F4F5] capitalize">{subscription.plan}</h2>
          </div>
          <div className="text-right">
            <p className="text-xs text-[#91919D]">Monthly AI credits</p>
            <p className="text-xl font-semibold font-mono tabular-nums text-[#F4F4F5]">
              {remaining.toLocaleString()} / {subscription.monthlyCreditLimit.toLocaleString()} left
            </p>
          </div>
        </div>
        <div className="h-2 bg-[#1A1D26] rounded-full overflow-hidden">
          <div className="h-full bg-rose-600 rounded-full transition-all" style={{ width: `${usagePct}%` }} />
        </div>
      </Panel>

      <div className="grid md:grid-cols-3 gap-5">
        {(['free', 'pro', 'agency'] as PlanTier[]).map((tier) => {
          const info = PLAN_LIMITS[tier];
          const isCurrent = subscription.plan === tier;
          const features =
            tier === 'free'
              ? ['5 active projects', 'All 10 specialized studios', 'Local preview & cloud sync']
              : tier === 'pro'
                ? ['100 active projects', 'Autonomous 11-step workflow', 'Multimodal thumbnail critique']
                : ['Unlimited folders', 'Multi-channel agency kits', 'Expanded credit pool'];
          return (
            <Panel
              key={tier}
              className={`flex flex-col justify-between gap-6 ${tier === 'pro' ? 'border-rose-500/50' : ''}`}
            >
              <div className="space-y-3">
                <h3 className="text-lg font-semibold text-[#F4F4F5]">{info.name}</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold font-mono tabular-nums text-[#F4F4F5]">
                    ${info.priceMonthly}
                  </span>
                  <span className="text-xs text-[#71717A]">/ month</span>
                </div>
                <p className="text-xs font-mono tabular-nums text-[#A1A1AA]">
                  {info.monthlyCredits.toLocaleString()} AI credits / mo
                </p>
                <ul className="space-y-2 pt-2 text-sm text-[#D4D4D8]">
                  {features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-rose-500 shrink-0" aria-hidden="true" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Button
                variant={isCurrent ? 'secondary' : tier === 'pro' ? 'primary' : 'secondary'}
                disabled={isCurrent}
                loading={loadingPlan === tier}
                onClick={() => handleSelectPlan(tier)}
              >
                {isCurrent ? 'Current plan' : tier === 'free' ? 'Switch to Free' : `Upgrade to ${info.name}`}
              </Button>
            </Panel>
          );
        })}
      </div>
    </div>
  );
}
