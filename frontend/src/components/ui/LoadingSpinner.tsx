import React from 'react';

export const LoadingSpinner: React.FC<{ label?: string }> = ({ label = 'Memuat data...' }) => (
  <div className="flex flex-col items-center justify-center py-16">
    <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600 dark:border-slate-700 dark:border-t-indigo-400" />
    <p className="mt-3 text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
  </div>
);
