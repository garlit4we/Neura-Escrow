import React from 'react';
import { 
  ArrowLeft, 
  FileText, 
  Clock, 
  CheckCircle2, 
  AlertTriangle,
  XCircle,
  Loader2,
  Plus,
  ArrowRight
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

const StateIcon: React.FC<{ state: number }> = ({ state }) => {
  switch (state) {
    case 0: return <Clock className="w-4 h-4" />;
    case 1: return <Loader2 className="w-4 h-4" />;
    case 2: return <FileText className="w-4 h-4" />;
    case 3: return <AlertTriangle className="w-4 h-4" />;
    case 4: return <CheckCircle2 className="w-4 h-4" />;
    case 5: return <XCircle className="w-4 h-4" />;
    default: return null;
  }
};

export const DealsList: React.FC = () => {
  const { 
    setPage, 
    selectDeal, 
    deals, 
    isLoading, 
    address,
    myBuyerDeals,
    mySellerDeals
  } = useStore();

  if (!address) {
    return (
      <div className="min-h-screen pt-24 px-4">
        <div className="max-w-4xl mx-auto text-center py-20">
          <FileText className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Wallet Not Connected</h2>
          <p className="text-gray-400">Please connect your wallet to view your deals.</p>
        </div>
      </div>
    );
  }

  const DealCard: React.FC<{ deal: Deal }> = ({ deal }) => {
    const isBuyer = myBuyerDeals.includes(deal.id);
    const isSeller = mySellerDeals.includes(deal.id);
    const progress = (deal.currentMilestone / deal.totalMilestones) * 100;

    return (
      <div
        onClick={() => selectDeal(deal.id)}
        className="card cursor-pointer hover:scale-[1.01] group"
      >
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className={`px-2 py-1 rounded-lg text-xs font-medium border ${stateColors[deal.state]}`}>
                <span className="flex items-center gap-1">
                  <StateIcon state={deal.state} />
                  {stateLabels[deal.state]}
                </span>
              </span>
              {isBuyer && (
                <span className="px-2 py-1 rounded-lg text-xs font-medium bg-primary/20 text-primary border border-primary/30">
                  Buyer
                </span>
              )}
              {isSeller && (
                <span className="px-2 py-1 rounded-lg text-xs font-medium bg-secondary/20 text-secondary border border-secondary/30">
                  Seller
                </span>
              )}
            </div>
            <h3 className="text-lg font-semibold text-white mb-1 group-hover:text-primary transition-colors">
              {deal.title}
            </h3>
            <p className="text-sm text-gray-400 line-clamp-2">{deal.description}</p>
          </div>
          <ArrowRight className="w-5 h-5 text-gray-600 group-hover:text-primary transition-colors" />
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex justify-between text-xs text-gray-400 mb-2">
            <span>Milestone {deal.currentMilestone} of {deal.totalMilestones}</span>
            <span>{progress.toFixed(0)}%</span>
          </div>
          <div className="h-2 bg-surface-light rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center justify-between text-sm">
          <div>
            <span className="text-gray-400">Total: </span>
            <span className="text-white font-semibold">{deal.totalAmount} ANKR</span>
          </div>
          <div>
            <span className="text-gray-400">Released: </span>
            <span className="text-success font-semibold">{deal.releasedAmount} ANKR</span>
          </div>
        </div>
      </div>
    );
  };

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
            <h1 className="text-3xl font-bold text-white mb-2">My Deals</h1>
            <p className="text-gray-400">Manage your escrow agreements</p>
          </div>
          <button
            onClick={() => setPage('create')}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>New Deal</span>
          </button>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        )}

        {/* Empty State */}
        {!isLoading && deals.length === 0 && (
          <div className="text-center py-20">
            <FileText className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-white mb-2">No Deals Yet</h2>
            <p className="text-gray-400 mb-6">Create your first escrow deal to get started.</p>
            <button
              onClick={() => setPage('create')}
              className="btn-primary"
            >
              Create Your First Deal
            </button>
          </div>
        )}

        {/* Deals Grid */}
        {!isLoading && deals.length > 0 && (
          <div className="grid gap-4">
            {deals.map((deal) => (
              <DealCard key={deal.id} deal={deal} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
