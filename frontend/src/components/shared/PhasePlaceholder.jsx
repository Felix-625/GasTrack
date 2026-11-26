/**
 * Friendly placeholder shown on screens scheduled for a later phase.
 * It keeps every route navigable during development instead of showing a
 * blank page or a 404 while the rest of GasTrack is being built.
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { Badge, Card } from '@/components/ui';

export function PhasePlaceholder({
  title,
  eyebrow = 'GasTrack',
  description,
  phase = 'Next phase',
  icon: Icon,
  bullets = [],
  action,
}) {
  return (
    <div className="space-y-6">
      <header className="max-w-3xl">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate">
            {eyebrow}
          </span>
          <Badge variant="honey" size="sm">
            {phase}
          </Badge>
        </div>

        <h1 className="font-display text-4xl uppercase tracking-[0.03em] text-onyx sm:text-5xl">
          {title}
        </h1>

        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-6 text-onyx-500">
            {description}
          </p>
        )}
      </header>

      <Card className="overflow-hidden">
        <div className="grid gap-0 md:grid-cols-[1.2fr_1fr]">
          <div className="p-6 sm:p-8">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-[8px] bg-honey/25 text-onyx">
              {Icon ? (
                <Icon className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Sparkles className="h-6 w-6" aria-hidden="true" />
              )}
            </div>

            <h2 className="font-display text-2xl uppercase tracking-wide text-onyx">
              This screen is on the way
            </h2>
            <p className="mt-2 max-w-lg text-sm leading-6 text-onyx-500">
              The layout, navigation, and access rules for this area are ready.
              The working screen will replace this placeholder in {phase.toLowerCase()}.
            </p>

            {action && (
              <Link
                to={action.to}
                className="mt-6 inline-flex h-10 items-center gap-2 rounded-[6px] bg-onyx px-4 text-sm font-medium text-bone transition-colors hover:bg-onyx-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-honey focus-visible:ring-offset-2"
              >
                {action.label}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </div>

          <div className="border-t border-onyx/10 bg-bone-50 p-6 sm:p-8 md:border-l md:border-t-0">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-onyx-400">
              Planned on this screen
            </p>

            {bullets.length > 0 ? (
              <ul className="space-y-3">
                {bullets.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-onyx-600">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-fern"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-onyx-400">
                Details for this screen are listed in the project brief.
              </p>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}

export default PhasePlaceholder;

