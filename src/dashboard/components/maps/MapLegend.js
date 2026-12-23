import { t } from '../../../i18n/index.js';
import React from 'react';

const MapLegend = () => {
  return (
    <div className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm text-muted">
      <div className="flex items-center gap-2">
        <span aria-hidden="true" className="h-3 w-3 rounded-full bg-green" />
        <span>{t('capital')}</span>
      </div>
      <div className="flex items-center gap-2">
        <span aria-hidden="true" className="h-3 w-3 rounded-full bg-accent" />
        <span>{t('majorCity')}</span>
      </div>
      <div className="flex items-center gap-2">
        <span aria-hidden="true" className="h-3 w-6 border border-green bg-meadow/40" />
        <span>{t('provinceBoundary')}</span>
      </div>
    </div>
  );
};

export default MapLegend;
