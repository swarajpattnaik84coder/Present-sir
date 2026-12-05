import { useEffect, useState, useCallback } from 'react';
import {
  Check,
  X,
  ChevronDown,
  ChevronUp,
  Inbox,
  Loader2,
  AlertTriangle,
  RefreshCw,
  PencilLine,
} from 'lucide-react';
import api from '../api/axios.js';
import IngestEditor from '../components/IngestEditor.jsx';

const FILTER_OPTIONS = ['ALL', 'CONDONATION', 'BATCH_CONSENSUS', 'TIMETABLE_INGEST'];

const agentBadgeStyle = {
  CONDONATION:
    'bg-[#FF5733]/12 dark:bg-[#FF6542]/15 text-[#FF5733] dark:text-[#FF6542] border-[#FF5733]/30 dark:border-[#FF6542]/30',
  BATCH_CONSENSUS:
    'bg-[#D9822B]/15 dark:bg-[#EAB308]/15 text-[#D9822B] dark:text-[#EAB308] border-[#D9822B]/30 dark:border-[#EAB308]/30',
  TIMETABLE_INGEST:
    'bg-[#4A827D]/15 dark:bg-[#5FA8A1]/15 text-[#4A827D] dark:text-[#5FA8A1] border-[#4A827D]/30 dark:border-[#5FA8A1]/30',
  SELF_HEALING:
    'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30',
};

export default function Approvals() {
  // --- State & API Logic ---
  const [actions, setActions] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [resolvingId, setResolvingId] = useState(null);
  const [expandedIds, setExpandedIds] = useState({});

  const fetchPending = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/agents/pending');
      setActions(res.data.actions || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load pending approvals.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPending();
  }, [fetchPending]);

  const handleResolve = async (id, decision) => {
    setResolvingId(id);
    setError('');
    try {
      await api.post(`/agents/pending/${id}/resolve`, { decision });
      setActions((prev) => prev.filter((a) => a._id !== id));
      window.dispatchEvent(new Event('pending:updated'));
    } catch (err) {
      setError(err.response?.data?.error || `Failed to ${decision.toLowerCase()} action.`);
    } finally {
      setResolvingId(null);
    }
  };

  const removeActionLocally = (id) => {
    setActions((prev) => prev.filter((a) => a._id !== id));
  };

  const toggleDetails = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredActions =
    filter === 'ALL' ? actions : actions.filter((a) => a.agentType === filter);

  // --- UI ---
  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#132224] dark:text-[#F3E9D2]">
            HITL Approvals Inbox
          </h1>
          <p className="text-sm text-[#4E6264] dark:text-[#94ABA8] mt-1">
            Review, edit, and approve or reject agent-staged database mutations
          </p>
        </div>

        <button
          type="button"
          onClick={fetchPending}
          disabled={loading}
          className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-xl bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] hover:border-[#132224] dark:hover:border-[#5FA8A1] text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] hover:text-[#132224] dark:hover:text-[#F3E9D2] shadow-[2px_2px_0px_#D8CCB2] dark:shadow-none transition-all"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => setFilter(opt)}
            className={`tabular-nums px-4 py-1.5 rounded-full text-xs font-semibold border transition-all ${
              filter === opt
                ? 'bg-[#FF5733] dark:bg-[#FF6542] text-white border-[#132224] dark:border-transparent shadow-[2px_2px_0px_#132224] dark:shadow-none'
                : 'bg-[#FAF4E6] dark:bg-[#152224] text-[#4E6264] dark:text-[#94ABA8] border-[#D8CCB2] dark:border-[#24383B] hover:border-[#132224] dark:hover:border-[#5FA8A1] hover:text-[#132224] dark:hover:text-[#F3E9D2]'
            }`}
          >
            {opt === 'ALL' ? `All (${actions.length})` : opt}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-[#D93829]/10 dark:bg-[#F43F5E]/10 border border-[#D93829]/30 dark:border-[#F43F5E]/30 text-[#D93829] dark:text-[#F43F5E] text-sm font-medium flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-32 rounded-2xl bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] animate-pulse"
            />
          ))}
        </div>
      ) : filteredActions.length === 0 ? (
        <div className="bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] shadow-[3px_3px_0px_#D8CCB2] dark:shadow-none rounded-2xl p-12 text-center space-y-2.5">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-[#4E6264] dark:text-[#94ABA8]">
            <Inbox className="w-6 h-6" />
          </div>
          <p className="font-display text-[#132224] dark:text-[#F3E9D2] font-bold">Inbox Zero</p>
          <p className="text-xs text-[#4E6264] dark:text-[#94ABA8]">
            No pending actions waiting for approval in this category.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredActions.map((action) => {
            const isResolving = resolvingId === action._id;
            const isExpanded = !!expandedIds[action._id];
            const isIngest = action.agentType === 'TIMETABLE_INGEST';

            return (
              <div
                key={action._id}
                className="bg-[#FAF4E6] dark:bg-[#152224] border border-[#D8CCB2] dark:border-[#24383B] hover:border-[#132224] dark:hover:border-[#5FA8A1]/50 shadow-[3px_3px_0px_#D8CCB2] dark:shadow-none transition-all rounded-2xl p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                          agentBadgeStyle[action.agentType] || agentBadgeStyle.CONDONATION
                        }`}
                      >
                        {action.agentType}
                      </span>
                      <span className="tabular-nums text-xs text-[#4E6264] dark:text-[#94ABA8]">
                        {new Date(action.createdAt).toLocaleString()}
                      </span>
                    </div>

                    <p className="text-sm font-semibold text-[#132224] dark:text-[#F3E9D2] leading-relaxed">
                      {action.summary || 'Staged action awaiting review'}
                    </p>
                  </div>

                  {isIngest ? (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleDetails(action._id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF5733] hover:bg-[#E04524] dark:bg-[#FF6542] dark:hover:bg-[#FF5029] text-white text-xs font-semibold border border-[#132224] dark:border-transparent shadow-[2px_2px_0px_#132224] dark:shadow-none transition-all"
                      >
                        <PencilLine className="w-3.5 h-3.5" />
                        {isExpanded ? 'Hide Editor' : 'Review & Edit'}
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2.5 shrink-0">
                      <button
                        type="button"
                        disabled={isResolving}
                        onClick={() => handleResolve(action._id, 'APPROVE')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4A827D]/15 dark:bg-[#5FA8A1]/15 hover:bg-[#4A827D]/25 dark:hover:bg-[#5FA8A1]/25 text-[#4A827D] dark:text-[#5FA8A1] border border-[#4A827D]/35 dark:border-[#5FA8A1]/30 text-xs font-semibold transition-all disabled:opacity-60"
                      >
                        {isResolving ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Check className="w-3.5 h-3.5" />
                        )}
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={isResolving}
                        onClick={() => handleResolve(action._id, 'REJECT')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D93829]/12 dark:bg-[#F43F5E]/15 hover:bg-[#D93829]/20 dark:hover:bg-[#F43F5E]/25 text-[#D93829] dark:text-[#F43F5E] border border-[#D93829]/30 dark:border-[#F43F5E]/30 text-xs font-semibold transition-all disabled:opacity-60"
                      >
                        <X className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    </div>
                  )}
                </div>

                {/* Inline Editor for TIMETABLE_INGEST, or Collapsible JSON for others */}
                {isIngest ? (
                  isExpanded && (
                    <div className="pt-2">
                      <IngestEditor
                        pendingActionId={action._id}
                        initialPayload={action.payload}
                        onConfirmed={() => removeActionLocally(action._id)}
                        onRejected={() => removeActionLocally(action._id)}
                      />
                    </div>
                  )
                ) : (
                  <div>
                    <button
                      type="button"
                      onClick={() => toggleDetails(action._id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4E6264] dark:text-[#94ABA8] hover:text-[#132224] dark:hover:text-[#F3E9D2] transition"
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                      {isExpanded ? 'Hide Details' : 'View Payload Details'}
                    </button>

                    {isExpanded && (
                      <pre className="mt-2.5 p-4 rounded-xl bg-[#F3E9D2] dark:bg-[#0E1718] border border-[#D8CCB2] dark:border-[#24383B] text-xs text-[#4E6264] dark:text-[#94ABA8] overflow-x-auto font-mono">
                        {JSON.stringify(action.payload, null, 2)}
                      </pre>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
