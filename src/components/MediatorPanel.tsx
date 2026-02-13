import React, { useEffect, useState } from 'react';
import { 
  ArrowLeft, 
  Gavel, 
  AlertTriangle,
  Loader2,
  User,
  CheckCircle2,
  XCircle,
  Shield
} from 'lucide-react';
import { useStore, Deal } from '../store/useStore';

export const MediatorPanel: React.FC = () => {
  const { 
    setPage, 
    deals,
    loadDeal,
    resolveToSeller,
    resolveToBuyer,
    txPending,
    isOwner,
    isMediator,
    escrowBalance,
    contract
  } = useStore();

  const [disputedDeals, setDisputedDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDisputedDeals = async () => {
      if (!contract) return;
      
      setLoading(true);
      try {
        const count = await contract.getDealCount();
        const disputed: Deal[] = [];
        
        for (let i = 0; i < Number(count); i++) {
          const deal = await loadDeal(i);
          if (deal && deal.state === 3) {
            disputed.push(deal);
          }
        }
        
        setDisputedDeals(disputed);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };

    loadDisputedDeals();
  }, [contract, loadDeal, deals]);

  if (!isOwner && !isMediator) {
    return (
      <div className="min-h-screen pt-24 px-4">
        <div className="max-w-4xl mx-auto text-center py-20">
          <Shield className="w-16 h-16 text-error mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Access Denied</h2>
          <p className="text-gray-400">Only the owner or designated mediator can access this panel.</p>
        </div>
      </div>
    );
  }

  const formatAddress = (addr: string) => `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  return (
    <div className="min-h-screen pt-24 pb-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <button
          onClick={() => setPage('landing')}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
              <Gavel className="w-8 h-8 text-primary" />
              Mediator Panel
            </h1>
            <p className="text-gray-400">Resolve disputed escrow deals</p>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-400">Escrow Balance</div>
            <div className="text-xl font-bold text-white">{parseFloat(escrowBalance).toFixed(4)} ANKR</div>
          </div>
        </div>

        {/* Role Badge */}
        <div className="card mb-6 bg-primary/5 border-primary/20">
          <div className="flex items-center gap-3">
            <Shield className="w-6 h-6 text-primary" />
            <div>
              <div className="text-sm text-gray-400">Your Role</div>
              <div className="text-white font-semibold">
                {isOwner ? 'Contract Owner' : 'Designated Mediator'}
              </div>
            </div>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        )}

        {/* No Disputes */}
        {!loading && disputedDeals.length === 0 && (
          <div className="text-center py-20">
            <CheckCircle2 className="w-16 h-16 text-success mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-white mb-2">No Active Disputes</h2>
            <p className="text-gray-400">All deals are running smoothly.</p>
          </div>
        )}

        {/* Disputed Deals */}
        {!loading && disputedDeals.length > 0 && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-warning" />
              Active Disputes ({disputedDeals.length})
            </h2>

            {disputedDeals.map((deal) => (
              <div key={deal.id} className="card border-error/30">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-2 py-1 rounded-lg text-xs font-medium bg-error/20 text-error border border-error/30">
                        Disputed
                      </span>
                      <span className="text-sm text-gray-400">Deal #{deal.id}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-white">{deal.title}</h3>
                    <p className="text-sm text-gray-400 mt-1">{deal.description}</p>
                  </div>
                </div>

                {/* Parties */}
                <div className="grid md:grid-cols-2 gap-4 p-4 bg-surface-light rounded-xl mb-4">
                  <div>
                    <div className="flex items-center gap-2 text-sm text-gray-400 mb-1">
                      <User className="w-4 h-4" />
                      <span>Buyer</span>
                    </div>
                    <span className="font-mono text-white">{formatAddress(deal.buyer)}</span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-sm text-gray-400 mb-1">
                      <User className="w-4 h-4" />
                      <span>Seller</span>
                    </div>
                    <span className="font-mono text-white">{formatAddress(deal.seller)}</span>
                  </div>
                </div>

                {/* Evidence */}
                {deal.evidence && (
                  <div className="mb-4">
                    <div className="text-sm text-gray-400 mb-2">Submitted Evidence</div>
                    <div className="p-3 bg-surface-light rounded-lg">
                      <p className="text-gray-300 font-mono text-sm break-all">{deal.evidence}</p>
                    </div>
                  </div>
                )}

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 p-4 bg-surface-light rounded-xl mb-4">
                  <div className="text-center">
                    <div className="text-xs text-gray-400 mb-1">Milestone</div>
                    <div className="text-white font-semibold">{deal.currentMilestone + 1} / {deal.totalMilestones}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs text-gray-400 mb-1">Amount at Stake</div>
                    <div className="text-white font-semibold">{deal.perMilestoneAmount} ANKR</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs text-gray-400 mb-1">Total Deal</div>
                    <div className="text-white font-semibold">{deal.totalAmount} ANKR</div>
                  </div>
                </div>

                {/* Resolution Actions */}
                <div className="grid md:grid-cols-2 gap-4">
                  <button
                    onClick={() => resolveToSeller(deal.id)}
                    disabled={txPending}
                    className="flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-success border border-success/30 bg-success/10 hover:bg-success/20 transition-all"
                  >
                    {txPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-5 h-5" />
                    )}
                    <span>Release to Seller</span>
                  </button>
                  <button
                    onClick={() => resolveToBuyer(deal.id)}
                    disabled={txPending}
                    className="flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-error border border-error/30 bg-error/10 hover:bg-error/20 transition-all"
                  >
                    {txPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <XCircle className="w-5 h-5" />
                    )}
                    <span>Refund to Buyer</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
