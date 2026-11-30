import React from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';

const ProgressBar = ({
  label,
  current,
  target,
  showTargetIndicator = true,
  isReduction = false
}) => {
  // A reduction metric (stunting, anaemia, wasting) is better when lower, the others when higher.
  const isOnTrack = isReduction ? current <= target : current >= target;

  // Standard scale per metric type.
  const maxValue = isReduction ? 50 : 100;

  // Cap the target at 98% so its marker stays visible.
  const targetPercentage = Math.min((target / maxValue) * 100, 98);
  const currentPercentage = Math.min((current / maxValue) * 100, 100);

  const barColor = isOnTrack ? 'bg-chart-pos-strong' : 'bg-chart-neg-strong';
  const arrowColor = (behind) => (behind ? 'text-chart-neg-strong' : 'text-chart-pos-strong');
  const ArrowIcon = isReduction ? ArrowDown : ArrowUp;
  const behind = isReduction ? current > target : current < target;

  return (
    <div className="space-y-2">
      <h3 className="font-sans text-sm font-medium text-muted">{label}</h3>

      <div className="flex items-center gap-1">
        <span className="font-serif text-2xl font-semibold text-ink">{current}%</span>
        <ArrowIcon className={`h-5 w-5 ${arrowColor(behind)}`} aria-hidden="true" />
      </div>

      {/* The goal side of the target is tinted green, so the target reads without a hard line. */}
      <div className="relative h-3 overflow-hidden border border-line bg-paper">
        {showTargetIndicator && (
          <div
            className="absolute inset-y-0 bg-meadow/50"
            style={
              isReduction
                ? { left: 0, width: `${targetPercentage}%` }
                : { left: `${targetPercentage}%`, right: 0 }
            }
            aria-hidden="true"
          />
        )}
        <div
          className={`relative h-full transition-all duration-500 ease-out ${barColor}`}
          style={{ width: `${currentPercentage}%` }}
        />
        {showTargetIndicator && (
          <div
            className="absolute inset-y-0 w-0.5 bg-green"
            style={{ left: `${targetPercentage}%`, transform: 'translateX(-50%)' }}
            aria-hidden="true"
          />
        )}
      </div>

      <div className="flex justify-between text-sm text-muted">
        <span>Current: {current}%</span>
        <span className="font-medium text-green">Target: {target}%</span>
      </div>

      <p className="text-sm text-muted">
        Goal: {isReduction ? 'Reduce' : 'Increase'} {label.toLowerCase()} from {current}% to {target}%
        {isReduction ? ' or lower' : ' or higher'}
        <span className={`font-medium ${isOnTrack ? 'text-green' : 'text-chart-neg-strong'}`}>
          {isOnTrack ? ' (On Track)' : ' (Needs Attention)'}
        </span>
      </p>
    </div>
  );
};

export default ProgressBar;
