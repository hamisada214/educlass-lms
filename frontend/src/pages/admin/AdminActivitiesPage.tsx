import React, { useEffect, useState } from 'react';
import { Activity } from 'lucide-react';
import api from '../../services/api';
import { ActivityLog } from '../../types';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';

export const AdminActivitiesPage: React.FC = () => {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/activities', { params: { per_page: 50 } }).then((res) => setLogs(res.data.data || [])).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Aktivitas Pembelajaran</h1>
        <p className="text-sm text-slate-500">Rekam jejak seluruh kegiatan login, pembuatan kelas, materi, tugas, dan penilaian.</p>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : logs.length === 0 ? (
        <EmptyState icon={Activity} title="Belum ada aktivitas" description="Log aktivitas akan muncul otomatis saat pengguna berinteraksi." />
      ) : (
        <div className="card divide-y divide-slate-100 p-0 dark:divide-slate-800">
          {logs.map((log) => (
            <div key={log.id} className="flex flex-col justify-between gap-2 px-6 py-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{log.description}</p>
                <p className="mt-0.5 text-xs text-slate-400">
                  Aksi: <span className="font-mono">{log.action}</span>
                </p>
              </div>
              <span className="text-xs text-slate-400">{new Date(log.created_at).toLocaleString('id-ID')}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
