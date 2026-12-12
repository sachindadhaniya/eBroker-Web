import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import KanbanLeadBoard from '../../../src/components/crm/KanbanLeadBoard';
import api from '@/api/axiosMiddleware';
import withRoleGuard from '@/hooks/withRoleGuard';
import { Users, Clock, Flame, RefreshCw, Plus, Filter, AlertCircle } from 'lucide-react';

function DeveloperCrmPage() {
  const [loading, setLoading] = useState(false);
  const [boardData, setBoardData] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchKanbanData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await api.get('v1/crm/leads/kanban');
      if (res.data?.data) {
        setBoardData(res.data.data);
      } else {
        setBoardData(null);
      }
    } catch (err) {
      console.error('Failed to load CRM board:', err);
      setBoardData(null);
      setErrorMsg(err?.response?.data?.message || 'Unable to load CRM leads. Please check your permissions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKanbanData();
  }, []);

  const handleStageChange = async (leadId, targetStage) => {
    try {
      await api.put(`v1/crm/leads/${leadId}/stage`, { stage: targetStage });
    } catch (err) {
      console.error('Failed to update stage:', err);
    }
  };

  const handleRecordResponse = async (leadId, channel, disposition, notes) => {
    try {
      await api.post(`v1/crm/leads/${leadId}/first-response`, {
        channel,
        call_disposition: disposition,
        notes
      });
    } catch (err) {
      console.error('Failed to record response:', err);
    }
  };

  return (
    <>
      <Head>
        <title>Centralized Lead CRM & 15-Min SLA Tracker | eBroker Developer</title>
        <meta name="description" content="Manage buyer inquiries, 15-minute SLA countdowns, and automated round-robin lead routing." />
      </Head>

      <div className="min-h-screen bg-slate-50 p-4 md:p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-200 shadow-xs">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-wider mb-1">
                <Users className="w-4 h-4" /> Builder & Agency Sales Workspace
              </div>
              <h1 className="text-2xl font-black text-gray-900 tracking-tight">
                Centralized Lead CRM & 15-Min SLA Control Center
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Real-time buyer deduplication (30-day window), AI intent scoring, and automated sales rep distribution.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={fetchKanbanData}
                disabled={loading}
                className="flex items-center gap-1.5 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-xl transition"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="flex items-center gap-2 p-4 bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Kanban Board */}
          <KanbanLeadBoard
            initialData={boardData}
            onStageChange={handleStageChange}
            onRecordResponse={handleRecordResponse}
          />
        </div>
      </div>
    </>
  );
}

export default withRoleGuard(
  DeveloperCrmPage,
  ['builder', 'builder_team', 'developer', 'agency', 'agent', 'admin'],
  '/'
);
