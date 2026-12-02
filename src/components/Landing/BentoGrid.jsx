// client/src/components/Landing/BentoGrid.jsx
// Section 3: High-contrast Kinetic Stat Pillars + Dual-Row Capability Stream (zero text walls).
import React, { useEffect, useRef, useState } from 'react';
import {
  Kanban,
  CalendarCheck2,
  CheckSquare,
  StickyNote,
  Bell,
  Paperclip,
  ListChecks,
  Clock,
  ShieldCheck,
  History,
  LockKeyhole,
  Building2,
  BarChart3,
  Download,
  Sparkles,
  SlidersHorizontal,
  Zap,
  Users,
} from 'lucide-react';
import { useInViewOnce } from '../../hooks/useInViewOnce';

const STAT_PILLARS = [
  {
    id: 'sync',
    target: 100,
    suffix: '%',
    label: 'Real-time sync',
    sub: 'Instant WebSocket updates',
    icon: Zap,
    tone: 'from-landing-wash-blue to-surface border-primary/20',
    iconTone: 'bg-primary text-white',
    numTone: 'landing-gradient-text',
  },
  {
    id: 'roles',
    target: 8,
    suffix: '',
    label: 'RBAC roles',
    sub: 'Owner to Guest control',
    icon: Users,
    tone: 'from-landing-wash-indigo to-surface border-landing-indigo/20',
    iconTone: 'bg-landing-indigo text-white',
    numTone: 'text-landing-indigo',
  },
  {
    id: 'checkin',
    target: 2,
    prefix: '< ',
    suffix: 'm',
    label: 'Daily check-in',
    sub: 'Zero status meetings',
    icon: CalendarCheck2,
    tone: 'from-landing-wash-mint to-surface border-success/25',
    iconTone: 'bg-success text-white',
    numTone: 'text-success-text',
  },
  {
    id: 'security',
    staticValue: '2FA',
    label: 'Enforced security',
    sub: 'TOTP + tamper-proof logs',
    icon: LockKeyhole,
    tone: 'from-landing-wash-cyan to-surface border-landing-cyan/25',
    iconTone: 'bg-landing-cyan text-white',
    numTone: 'text-landing-cyan',
  },
];

const ROW_ONE = [
  { label: 'Kanban boards', icon: Kanban, tone: 'bg-primary-tint text-primary' },
  { label: 'Daily Tracker', icon: CalendarCheck2, tone: 'bg-success-tint text-success-text' },
  { label: 'My Tasks queue', icon: CheckSquare, tone: 'bg-landing-wash-indigo text-landing-indigo' },
  { label: 'Private sticky notes', icon: StickyNote, tone: 'bg-warning-tint text-warning-text' },
  { label: 'Instant @mentions', icon: Bell, tone: 'bg-landing-wash-cyan text-landing-cyan' },
  { label: 'File attachments', icon: Paperclip, tone: 'bg-primary-tint text-primary' },
  { label: 'Subtask checklists', icon: ListChecks, tone: 'bg-success-tint text-success-text' },
  { label: 'Due date alerts', icon: Clock, tone: 'bg-danger-tint text-danger-text' },
];

const ROW_TWO = [
  { label: '8 granular roles', icon: ShieldCheck, tone: 'bg-landing-wash-indigo text-landing-indigo' },
  { label: 'HMAC-SHA256 audit log', icon: History, tone: 'bg-primary-tint text-primary' },
  { label: '2FA authentication', icon: LockKeyhole, tone: 'bg-landing-wash-cyan text-landing-cyan' },
  { label: 'Company isolation', icon: Building2, tone: 'bg-success-tint text-success-text' },
  { label: 'Velocity reports', icon: BarChart3, tone: 'bg-primary-tint text-primary' },
  { label: 'CSV & JSON export', icon: Download, tone: 'bg-warning-tint text-warning-text' },
  { label: 'Focus My Cards', icon: Sparkles, tone: 'bg-landing-wash-indigo text-landing-indigo' },
  { label: 'Instant board filters', icon: SlidersHorizontal, tone: 'bg-landing-wash-cyan text-landing-cyan' },
];

function MarqueeChip({ item }) {
  const Icon = item.icon;
  return (
    <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-surface border border-border/80 shadow-xs hover:border-primary/45 hover:-translate-y-0.5 transition-all duration-200 shrink-0">
      <span className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${item.tone}`}>
        <Icon className="w-3.5 h-3.5" aria-hidden="true" />
      </span>
      <span className="text-[14px] font-semibold text-text-primary whitespace-nowrap">{item.label}</span>
    </div>
  );
}

export default function BentoGrid({ reducedMotion }) {
  const sectionRef = useRef(null);
  const isVisible = useInViewOnce(sectionRef, { threshold: 0.15 });
  const [ratio, setRatio] = useState(reducedMotion ? 1 : 0);

  useEffect(() => {
    if (reducedMotion || !isVisible) {
      if (reducedMotion) setRatio(1);
      return undefined;
    }
    let start = null;
    let raf = null;
    const step = (ts) => {
      if (!start) start = ts;
      const raw = Math.min(1, (ts - start) / 650);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - raw, 3);
      setRatio(eased);
      if (raw < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
  }, [isVisible, reducedMotion]);

  return (
    <section id="bento" ref={sectionRef} className="relative bg-surface py-20 lg:py-28 overflow-hidden">
      <div className="absolute inset-0 landing-dot-grid opacity-45 pointer-events-none" aria-hidden="true" />
      <div
        className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-landing-wash-blue/40 to-transparent pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-[1220px] mx-auto px-6 lg:px-10">
        {/* Heading + Subheading */}
        <div className="max-w-2xl mx-auto text-center mb-14">
          <h2 className="text-[32px] leading-[38px] tracking-[-0.025em] sm:text-[48px] sm:leading-[54px] lg:text-[54px] lg:leading-[60px] font-bold text-text-primary text-balance">
            Everything your team needs, <span className="font-light landing-gradient-text">in one place</span>
          </h2>
          <p className="text-[17px] leading-[27px] font-normal text-text-secondary mt-3">
            Focused operational tools designed to work together without switching tabs or spreadsheets.
          </p>
        </div>

        {/* 4 Bold Kinetic Stat Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-14">
          {STAT_PILLARS.map((stat, idx) => {
            const Icon = stat.icon;
            const displayVal = stat.staticValue
              ? stat.staticValue
              : `${stat.prefix || ''}${Math.round(stat.target * ratio)}${stat.suffix || ''}`;
            return (
              <div
                key={stat.id}
                style={reducedMotion ? undefined : { transitionDelay: `${idx * 70}ms` }}
                className={`rounded-3xl bg-gradient-to-b ${stat.tone} border p-6 landing-shadow-soft hover:shadow-lg hover:-translate-y-1 transition-all duration-300 ${
                  isVisible || reducedMotion ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
              >
                <div className="flex items-center justify-between mb-6">
                  <span className={`w-10 h-10 rounded-2xl flex items-center justify-center ${stat.iconTone}`}>
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                </div>
                <div className={`text-[44px] leading-[48px] font-extrabold tracking-[-0.03em] tabular-nums ${stat.numTone}`}>
                  {displayVal}
                </div>
                <div className="text-[16px] font-bold text-text-primary mt-2">{stat.label}</div>
                <div className="text-[13px] text-text-muted mt-0.5">{stat.sub}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dual-Row Opposing Kinetic Capability Stream */}
      <div className="relative z-10 max-w-[1360px] mx-auto landing-marquee-mask landing-marquee-group space-y-4 py-2">
        {/* Row 1 */}
        <div className={reducedMotion ? 'flex flex-wrap justify-center gap-3 px-6' : 'landing-marquee-track-left gap-3.5'}>
          {(reducedMotion ? ROW_ONE : [...ROW_ONE, ...ROW_ONE]).map((item, idx) => (
            <MarqueeChip key={`r1-${idx}-${item.label}`} item={item} />
          ))}
        </div>

        {/* Row 2 */}
        <div className={reducedMotion ? 'flex flex-wrap justify-center gap-3 px-6' : 'landing-marquee-track-right gap-3.5'}>
          {(reducedMotion ? ROW_TWO : [...ROW_TWO, ...ROW_TWO]).map((item, idx) => (
            <MarqueeChip key={`r2-${idx}-${item.label}`} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
