import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  User, 
  Clock, 
  CheckCircle2, 
  AlertTriangle,
  XCircle,
  Loader2,
  Send,
  ThumbsUp,
  AlertCircle,
  ExternalLink,
  Copy,
  Timer
} from 'lucide-react';
import { useStore, Deal } from '../store/useStore';

const stateLabels = ['Funded', 'In Progress', 'Delivered', 'Disputed', 'Completed', 'Refunded'];
const stateColors = [
  'bg-blue-500/20 text-blue-400 border-blue-500/30',
  'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  'bg-purple-500/20 text-purple-400 border-purple-500/30',
  'bg-red-500/20 text-red-400 border-red-500/30',
  'bg-green-500/20 text-green-400 border-green-500/30',
  'bg-gray-500/20 text-gray-400 border-gray-500/30'
];

export const DealDetail: React.FC = () => {
  const { 
    setPage, 
    selectedDealId,
    deals,
    address,
    loadDeal,
    deliverMilestone,
    approveMilestone,
    autoRelease,
    disputeMilestone,
    txPending,
    myBuyerDeals,
    mySellerDeals
  } = useStore();

  const [deal, setDeal] = useState<Deal | null>(null);
  const [evidence, setEvidence] = useState('');
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (selectedDealId !== null) {
      const existingDeal = deals.find(d => d.id === selectedDealId);
      if (existingDeal) {
        setDeal(existingDeal);
      } else {
        loadDeal(selectedDealId).then(d => setDeal(d));
      }
    }
  }, [selectedDealId, deals, loadDeal]);

  useEffect(() => {
    if (deal && deal.state === 2 && deal.deliveryTimestamp > 0) {
      const interval = setInterval(() => {
        const deadline = deal.deliveryTimestamp + deal.timeout;
        const remaining = deadline - Math.floor(Date.now() / 1000);
        setTimeRemaining(remaining > 0 ? remaining : 0);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [deal]);

  if (!deal) {
    return (
      <div className="min-h-screen pt-24 px-4">
        <div className="max-w-4xl mx-auto flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      </div>
    );
  }

  const isBuyer = myBuyerDeals.includes(deal.id);
  const isSeller = mySellerDeals.includes(deal.id);
  const progress = (deal.currentMilestone / deal.totalMilestones) * 100;
  const canAutoRelease = timeRemaining !== null && timeRemaining <= 0 && deal.state === 2;

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const copyAddress = (addr: string) => {
    navigator.clipboard.writeText(addr);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatAddress = (addr: string) => `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  return (
    <div className="min-h-screen pt-24 pb-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <button
          onClick={() => setPage('deals')}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Deals</span>
        </button>

        {/* Deal Header */}
        <div className="card mb-6">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className={`px-3 py-1.5 rounded-lg text-sm font-medium border ${stateColors[deal.state]}`}>
                  {stateLabels[deal.state]}
                </span>
                {isBuyer && (
                  <span className="px-3 py-1.5 rounded-lg text-sm font-medium bg-primary/20 text-primary border border-primary/30">
                    You are Buyer
                  </span>
                )}
                {isSeller && (
                  <span className="px-3 py-1.5 rounded-lg text-sm font-medium bg-secondary/20 text-secondary border border-secondary/30">
                    You are Seller
                  </span>
                )}
              </div>
              <h1 className="text-2xl font-bold text-white mb-2">{deal.title}</h1>
              <p className="text-gray-400">{deal.description}</p>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-400 mb-1">Deal ID</div>
              <div className="text-lg font-mono text-white">#{deal.id}</div>
            </div>
          </div>

          {/* Parties */}
          <div className="grid md:grid-cols-2 gap-4 p-4 bg-surface-light rounded-xl">
            <div>
              <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">
                <User className="w-4 h-4" />
                <span>Buyer</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-white">{formatAddress(deal.buyer)}</span>
                <button
                  onClick={() => copyAddress(deal.buyer)}
                  className="p-1 hover:bg-white/10 rounded transition-colors"
                >
                  <Copy className="w-4 h-4 text-gray-400" />
                </button>
                <a
                  href={`https://explorer.neura.network/address/${deal.buyer}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1 hover:bg-white/10 rounded transition-colors"
                >
                  <ExternalLink className="w-4 h-4 text-gray-400" />
                </a>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">
                <User className="w-4 h-4" />
                <span>Seller</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-white">{formatAddress(deal.seller)}</span>
                <button
                  onClick={() => copyAddress(deal.seller)}
                  className="p-1 hover:bg-white/10 rounded transition-colors"
                >
                  <Copy className="w-4 h-4 text-gray-400" />
                </button>
                <a
                  href={`https://explorer.neura.network/address/${deal.seller}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1 hover:bg-white/10 rounded transition-colors"
                >
                  <ExternalLink className="w-4 h-4 text-gray-400" />
                </a>
              </div>
            </div>
          </div>
          {copied && (
            <div className="mt-2 text-sm text-success">Address copied!</div>
          )}
        </div>

        {/* Progress Section */}
        <div className="card mb-6">
          <h2 className="text-lg font-semibold text-white mb-4">Milestone Progress</h2>
          
          {/* Progress Bar */}
          <div className="mb-6">
            <div className="flex justify-between text-sm text-gray-400 mb-2">
              <span>Milestone {deal.currentMilestone} of {deal.totalMilestones}</span>
              <span>{progress.toFixed(0)}% Complete</span>
            </div>
            <div className="h-3 bg-surface-light rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Milestone Steps */}
          <div className="flex items-center justify-between overflow-x-auto pb-2">
            {Array.from({ length: deal.totalMilestones }).map((_, i) => (
              <div key={i} className="flex flex-col items-center min-w-[60px]">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${
                    i < deal.currentMilestone
                      ? 'bg-success text-white'
                      : i === deal.currentMilestone
                      ? 'bg-primary text-white animate-pulse'
                      : 'bg-surface-light text-gray-500'
                  }`}
                >
                  {i < deal.currentMilestone ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    i + 1
                  )}
                </div>
                <span className="text-xs text-gray-400 mt-2">M{i + 1}</span>
              </div>
            ))}
          </div>

          {/* Financial Summary */}
          <div className="grid grid-cols-3 gap-4 mt-6 p-4 bg-surface-light rounded-xl">
            <div className="text-center">
              <div className="text-sm text-gray-400 mb-1">Total</div>
              <div className="text-lg font-semibold text-white">{deal.totalAmount} ANKR</div>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-400 mb-1">Released</div>
              <div className="text-lg font-semibold text-success">{deal.releasedAmount} ANKR</div>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-400 mb-1">Per Milestone</div>
              <div className="text-lg font-semibold text-white">{deal.perMilestoneAmount} ANKR</div>
            </div>
          </div>
        </div>

        {/* Timeout Timer */}
        {deal.state === 2 && timeRemaining !== null && (
          <div className={`card mb-6 ${canAutoRelease ? 'border-success/50 bg-success/5' : 'border-warning/50 bg-warning/5'}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Timer className={`w-6 h-6 ${canAutoRelease ? 'text-success' : 'text-warning'}`} />
                <div>
                  <div className="text-sm text-gray-400">
                    {canAutoRelease ? 'Auto-release available' : 'Time until auto-release'}
                  </div>
                  <div className={`text-2xl font-mono font-bold ${canAutoRelease ? 'text-success' : 'text-warning'}`}>
                    {canAutoRelease ? 'Ready!' : formatTime(timeRemaining)}
                  </div>
                </div>
              </div>
              {canAutoRelease && (
                <button
                  onClick={() => autoRelease(deal.id)}
                  disabled={txPending}
                  className="btn-primary"
                >
                  {txPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Auto-Release'}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Evidence */}
        {deal.evidence && (
          <div className="card mb-6">
            <h2 className="text-lg font-semibold text-white mb-3">Latest Evidence</h2>
            <div className="p-4 bg-surface-light rounded-xl">
              <p className="text-gray-300 font-mono text-sm break-all">{deal.evidence}</p>
            </div>
          </div>
        )}

        {/* Seller Actions */}
        {isSeller && (deal.state === 0 || deal.state === 1) && (
          <div className="card mb-6 border-secondary/30">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Send className="w-5 h-5 text-secondary" />
              Deliver Milestone
            </h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-400 mb-2 block">
                  Evidence (IPFS CID, URL, or description)
                </label>
                <input
                  type="text"
                  value={evidence}
                  onChange={(e) => setEvidence(e.target.value)}
                  placeholder="e.g., QmXyz... or https://..."
                  maxLength={200}
                  className="input-field"
                />
                <div className="text-xs text-gray-500 mt-1">{evidence.length}/200</div>
              </div>
              <button
                onClick={() => deliverMilestone(deal.id, evidence)}
                disabled={txPending || !evidence}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                {txPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>Submit Milestone {deal.currentMilestone + 1}</span>
              </button>
            </div>
          </div>
        )}

        {/* Buyer Actions */}
        {isBuyer && deal.state === 2 && (
          <div className="card mb-6 border-primary/30">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <ThumbsUp className="w-5 h-5 text-primary" />
              Review Delivery
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              <button
                onClick={() => approveMilestone(deal.id)}
                disabled={txPending}
                className="btn-primary flex items-center justify-center gap-2 py-4"
              >
                {txPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-5 h-5" />
                )}
                <span>Approve & Release Payment</span>
              </button>
              <button
                onClick={() => disputeMilestone(deal.id)}
                disabled={txPending}
                className="flex items-center justify-center gap-2 py-4 rounded-xl font-semibold text-error border border-error/30 bg-error/10 hover:bg-error/20 transition-all"
              >
                {txPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <AlertTriangle className="w-5 h-5" />
                )}
                <span>Raise Dispute</span>
              </button>
            </div>
          </div>
        )}

        {/* Disputed State */}
        {deal.state === 3 && (
          <div className="card border-error/30 bg-error/5">
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="w-6 h-6 text-error" />
              <h2 className="text-lg font-semibold text-white">Dispute Active</h2>
            </div>
            <p className="text-gray-400">
              This deal is currently under dispute. A mediator will review the evidence and resolve the issue.
            </p>
          </div>
        )}

        {/* Completed State */}
        {deal.state === 4 && (
          <div className="card border-success/30 bg-success/5">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-8 h-8 text-success" />
              <div>
                <h2 className="text-lg font-semibold text-white">Deal Completed</h2>
                <p className="text-gray-400">All milestones have been approved and payments released.</p>
              </div>
            </div>
          </div>
        )}

        {/* Refunded State */}
        {deal.state === 5 && (
          <div className="card border-gray-500/30 bg-gray-500/5">
            <div className="flex items-center gap-3">
              <XCircle className="w-8 h-8 text-gray-400" />
              <div>
                <h2 className="text-lg font-semibold text-white">Deal Refunded</h2>
                <p className="text-gray-400">This deal has been refunded to the buyer.</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
