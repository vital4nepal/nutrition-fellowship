import React from 'react';
import { cn } from '../../lib/utils';

const MetricCard = ({ title, value, subtitle, className }) => {
  return (
    <div className={cn("border border-line bg-surface p-5", className)}>
      <h3 className="font-sans text-sm font-medium text-muted">{title}</h3>
      <p className="mt-2 font-serif text-3xl font-semibold text-green">{value}</p>
      {subtitle && (
        <p className="mt-2 text-sm text-muted">{subtitle}</p>
      )}
    </div>
  );
};

export default MetricCard;
