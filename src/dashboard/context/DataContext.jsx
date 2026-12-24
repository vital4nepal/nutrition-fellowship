import React, { createContext, useContext, useState } from 'react';
import { monthlySeries } from '../data/monthlyIndicators';
import { inputMetrics, impactMetrics } from '../data/outputData';
import { applyRows } from '../lib/importData';

const DataContext = createContext(undefined);

export const DataProvider = ({ children }) => {
  const [data, setData] = useState({ series: monthlySeries, inputMetrics, impactMetrics });

  /** Adds checked spreadsheet rows. Returns the count applied and the names of the rest. */
  const importData = (rows) => {
    const { state, applied, skipped } = applyRows(data, rows);
    setData(state);
    return { applied, skipped };
  };

  return <DataContext.Provider value={{ ...data, importData }}>{children}</DataContext.Provider>;
};

// Custom hook to use the data context
export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
