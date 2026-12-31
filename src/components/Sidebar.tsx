import React from 'react';
import {
  LayoutDashboard,
  MessageSquare,
  Compass,
  FileText,
  Search,
  Image as ImageIcon,
  Clapperboard,
  Smartphone,
  BarChart3,
  Users,
  CalendarDays,
  BadgeDollarSign,
  FolderKanban,
  Library,
  Settings,
  CreditCard,
  LogOut,
  LogIn,
  X,
} from 'lucide-react';
import type { PageId, SubscriptionState } from '../types';
import { AVATAR_IMAGE } from '../data/demoSeed';

interface NavGroup {
  heading: string;
  items: Array<{ id: PageId; label: string; icon: React.ComponentType<{ className?: string }> }>;
}

const NAV_GROUPS: NavGroup[] = [
  {
    heading: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'master', label: 'Creator Master', icon: MessageSquare },
      { id: 'projects', label: 'Projects & Flow', icon: FolderKanban },
      { id: 'calendar', label: 'Content Calendar', icon: CalendarDays },
    ],
  },
  {
    heading: 'AI Studios',
    items: [
      { id: 'research', label: 'Research Studio', icon: Compass },
      { id: 'scripts', label: 'Script Studio', icon: FileText },
      { id: 'seo', label: 'SEO Studio', icon: Search },
      { id: 'thumbnails', label: 'Thumbnail Studio', icon: ImageIcon },
      { id: 'production', label: 'Production Studio', icon: Clapperboard },
      { id: 'shorts', label: 'Shorts Studio', icon: Smartphone },
    ],
  },
  {
    heading: 'Channel & Business',
    items: [
      { id: 'analytics', label: 'Analytics', icon: BarChart3 },
      { id: 'community', label: 'Community', icon: Users },
      { id: 'monetization', label: 'Monetization', icon: BadgeDollarSign },
      { id: 'library', label: 'Content Library', icon: Library },
    ],
  },
  {
    heading: 'Account',
    items: [
      { id: 'settings', label: 'Settings', icon: Settings },
      { id: 'billing', label: 'Billing', icon: CreditCard },
    ],
  },
];

export function Sidebar({
  activePage,
  onNavigate,
  mobileOpen,
  onCloseMobile,
  userEmail,
  userName,
  subscription,
  onSignOut,
  onOpenAuth,
}: {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  userEmail: string | null;
  userName: string | null;
  subscription: SubscriptionState;
  onSignOut: () => void;
  onOpenAuth: () => void;
}) {
  const remaining = Math.max(0, subscription.monthlyCreditLimit - subscription.creditsUsed);

  const navContent = (
    <div className="flex flex-col h-full bg-[#0C0E12] border-r border-[#1E212B] w-[252px]">
      <div className="flex items-center justify-between px-5 h-16 border-b border-[#1E212B] shrink-0">
        <button
          type="button"
          onClick={() => {
            onNavigate('dashboard');
            onCloseMobile();
          }}
          className="text-base font-bold tracking-tight text-[#F4F4F5] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 rounded"
        >
          Creator AI
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 text-[#A1A1AA] hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4" aria-label="Workspace navigation">
        {NAV_GROUPS.map((group) => (
          <div key={group.heading} className="space-y-0.5">
            <p className="px-3 pb-1 text-[11px] font-medium text-[#71717A]">{group.heading}</p>
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate(item.id);
                    onCloseMobile();
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#181B23] text-[#F4F4F5] font-medium'
                      : 'text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#13161D]'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${isActive ? 'text-rose-500' : 'text-[#71717A]'}`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-[#1E212B] space-y-3 shrink-0">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#A1A1AA] capitalize">{subscription.plan} plan</span>
            <span className="font-mono tabular-nums text-[#E4E4E7]">
              {remaining} credits left
            </span>
          </div>
          <div className="h-1.5 bg-[#1B1E27] rounded-full overflow-hidden">
            <div
              className="h-full bg-rose-600 rounded-full transition-all"
              style={{
                width: `${Math.min(100, Math.round((subscription.creditsUsed / Math.max(1, subscription.monthlyCreditLimit)) * 100))}%`,
              }}
            />
          </div>
        </div>

        {userEmail ? (
          <div className="flex items-center gap-2.5 pt-1">
            <img
              src={AVATAR_IMAGE}
              alt="Creator profile"
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-full object-cover border border-[#272B36] shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-[#F4F4F5] truncate">{userName || 'Creator'}</p>
              <p className="text-[11px] text-[#71717A] truncate">{userEmail}</p>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              aria-label="Sign out"
              className="p-1.5 text-[#A1A1AA] hover:text-white rounded-md hover:bg-[#181B23] cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              onOpenAuth();
              onCloseMobile();
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-[#F4F4F5] bg-[#181B23] hover:bg-[#222632] border border-[#282C38] rounded-lg transition-colors cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign in to sync</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block h-screen sticky top-0 shrink-0">{navContent}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{navContent}</div>
        </div>
      )}
    </>
  );
}
