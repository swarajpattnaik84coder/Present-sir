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
  CONDONATION: 'bg-[#1E6BFF]/15 text-[#1E6BFF] border-[#1E6BFF]/30',
  BATCH_CONSENSUS: 'bg-[#EAB308]/15 text-[#EAB308] border-[#EAB308]/30',
  TIMETABLE_INGEST: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  SELF_HEALING: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            HITL Approvals Inbox
          </h1>
          <p className="text-sm text-[#9CA3AF] mt-1">
            Review, edit, and approve or reject agent-staged database mutations
          </p>
        </div>

        <button
          type="button"
          onClick={fetchPending}
          disabled={loading}
          className="inline-flex items-center gap-2 self-start sm:self-auto px-3.5 py-2 rounded-xl bg-[#121418] hover:bg-white/5 border border-[#1F242D] text-xs font-medium text-[#9CA3AF] hover:text-white transition"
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
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
              filter === opt
                ? 'bg-[#1E6BFF] text-white border-[#1E6BFF]'
                : 'bg-[#121418] text-[#9CA3AF] border-[#1F242D] hover:text-white'
            }`}
          >
            {opt === 'ALL' ? `All (${actions.length})` : opt}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-32 rounded-2xl bg-[#121418] border border-[#1F242D] animate-pulse"
            />
          ))}
        </div>
      ) : filteredActions.length === 0 ? (
        <div className="bg-[#121418] border border-[#1F242D] rounded-2xl p-12 text-center space-y-2">
          <Inbox className="w-9 h-9 text-[#9CA3AF] mx-auto" />
          <p className="text-white font-semibold">Inbox Zero</p>
          <p className="text-xs text-[#9CA3AF]">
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
                className="bg-[#121418] border border-[#1F242D] rounded-2xl p-5 space-y-4"
              >
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                          agentBadgeStyle[action.agentType] || agentBadgeStyle.CONDONATION
                        }`}
                      >
                        {action.agentType}
                      </span>
                      <span className="text-xs text-[#9CA3AF]">
                        {new Date(action.createdAt).toLocaleString()}
                      </span>
                    </div>

                    <p className="text-sm font-medium text-white">
                      {action.summary || 'Staged action awaiting review'}
                    </p>
                  </div>

                  {isIngest ? (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleDetails(action._id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1E6BFF] hover:bg-[#1456d6] text-white text-xs font-semibold transition"
                      >
                        <PencilLine className="w-3.5 h-3.5" />
                        {isExpanded ? 'Hide Editor' : 'Review & Edit'}
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={isResolving}
                        onClick={() => handleResolve(action._id, 'APPROVE')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition disabled:opacity-60"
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
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 text-xs font-semibold transition disabled:opacity-60"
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
                      className="inline-flex items-center gap-1.5 text-xs text-[#9CA3AF] hover:text-white transition"
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                      {isExpanded ? 'Hide Details' : 'View Payload Details'}
                    </button>

                    {isExpanded && (
                      <pre className="mt-2 p-4 rounded-xl bg-[#0B0C10] border border-[#1F242D] text-xs text-[#9CA3AF] overflow-x-auto font-mono">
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
