import React, { useState } from 'react';
import { 
  ArrowLeft, 
  User, 
  FileText, 
  Milestone, 
  Clock, 
  Coins,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Info
} from 'lucide-react';
import { useStore } from '../store/useStore';

export const CreateDeal: React.FC = () => {
  const { setPage, createDeal, txPending, address, isPaused } = useStore();
  
  const [seller, setSeller] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [milestones, setMilestones] = useState(3);
  const [timeoutHours, setTimeoutHours] = useState(72);
  const [amount, setAmount] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!seller || !/^0x[a-fA-F0-9]{40}$/.test(seller)) {
      newErrors.seller = 'Invalid Ethereum address';
    }
    if (seller.toLowerCase() === address?.toLowerCase()) {
      newErrors.seller = 'Cannot create deal with yourself';
    }
    if (!title || title.length === 0) {
      newErrors.title = 'Title is required';
    }
    if (title.length > 80) {
      newErrors.title = 'Title must be 80 characters or less';
    }
    if (!description || description.length === 0) {
      newErrors.description = 'Description is required';
    }
    if (description.length > 500) {
      newErrors.description = 'Description must be 500 characters or less';
    }
    if (milestones < 1 || milestones > 20) {
      newErrors.milestones = 'Milestones must be between 1 and 20';
    }
    if (timeoutHours < 1) {
      newErrors.timeout = 'Timeout must be at least 1 hour';
    }
    if (!amount || parseFloat(amount) <= 0) {
      newErrors.amount = 'Amount must be greater than 0';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    
    // Convert hours to seconds for the contract
    const timeoutSeconds = timeoutHours * 3600;
    await createDeal(seller, title, description, milestones, timeoutSeconds, amount);
  };

  const perMilestone = amount && parseFloat(amount) > 0 
    ? (parseFloat(amount) / milestones).toFixed(6) 
    : '0';

  if (!address) {
    return (
      <div className="min-h-screen pt-24 px-4">
        <div className="max-w-2xl mx-auto text-center py-20">
          <AlertCircle className="w-16 h-16 text-warning mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Wallet Not Connected</h2>
          <p className="text-gray-400">Please connect your wallet to create a deal.</p>
        </div>
      </div>
    );
  }

  if (isPaused) {
    return (
      <div className="min-h-screen pt-24 px-4">
        <div className="max-w-2xl mx-auto text-center py-20">
          <AlertCircle className="w-16 h-16 text-error mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Contract Paused</h2>
          <p className="text-gray-400">The escrow contract is currently paused. Please try again later.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <button
          onClick={() => setPage('landing')}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Create New Deal</h1>
          <p className="text-gray-400">Set up a milestone-based escrow agreement</p>
        </div>

        {/* Info Banner */}
        <div className="card bg-primary/5 border-primary/20 mb-6">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
            <div className="text-sm text-gray-300">
              <p className="mb-2">
                <strong>How it works:</strong> You'll fund the escrow with ANKR tokens. 
                The seller delivers work in milestones, and you approve each one to release payment.
              </p>
              <p>
                If you don't respond within the timeout period, funds are automatically released to the seller.
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Seller Address */}
          <div className="card">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-3">
              <User className="w-4 h-4 text-primary" />
              Seller Address
            </label>
            <input
              type="text"
              value={seller}
              onChange={(e) => setSeller(e.target.value)}
              placeholder="0x..."
              className="input-field font-mono"
            />
            {errors.seller && (
              <p className="mt-2 text-sm text-error flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.seller}
              </p>
            )}
            <p className="mt-2 text-xs text-gray-500">
              The wallet address of the person who will deliver the work
            </p>
          </div>

          {/* Title */}
          <div className="card">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-3">
              <FileText className="w-4 h-4 text-primary" />
              Deal Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Website Development Project"
              maxLength={80}
              className="input-field"
            />
            <div className="mt-2 flex justify-between text-xs">
              <span className="text-error">{errors.title}</span>
              <span className={title.length > 70 ? 'text-warning' : 'text-gray-500'}>
                {title.length}/80
              </span>
            </div>
          </div>

          {/* Description */}
          <div className="card">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-3">
              <FileText className="w-4 h-4 text-primary" />
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the work to be done, deliverables, and expectations..."
              maxLength={500}
              rows={4}
              className="input-field resize-none"
            />
            <div className="mt-2 flex justify-between text-xs">
              <span className="text-error">{errors.description}</span>
              <span className={description.length > 450 ? 'text-warning' : 'text-gray-500'}>
                {description.length}/500
              </span>
            </div>
          </div>

          {/* Milestones & Timeout */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="card">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-3">
                <Milestone className="w-4 h-4 text-primary" />
                Number of Milestones
              </label>
              <input
                type="number"
                value={milestones}
                onChange={(e) => setMilestones(Math.max(1, Math.min(20, parseInt(e.target.value) || 1)))}
                min={1}
                max={20}
                className="input-field"
              />
              {errors.milestones && (
                <p className="mt-2 text-sm text-error">{errors.milestones}</p>
              )}
              <p className="mt-2 text-xs text-gray-500">
                Split the work into 1-20 milestones
              </p>
            </div>

            <div className="card">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-3">
                <Clock className="w-4 h-4 text-primary" />
                Dispute Timeout (hours)
              </label>
              <input
                type="number"
                value={timeoutHours}
                onChange={(e) => setTimeoutHours(Math.max(1, parseInt(e.target.value) || 1))}
                min={1}
                className="input-field"
              />
              {errors.timeout && (
                <p className="mt-2 text-sm text-error">{errors.timeout}</p>
              )}
              <p className="mt-2 text-xs text-gray-500">
                Auto-release if you don't respond (min 1 hour)
              </p>
            </div>
          </div>

          {/* Amount */}
          <div className="card">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-3">
              <Coins className="w-4 h-4 text-primary" />
              Total Amount (ANKR)
            </label>
            <div className="relative">
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.0"
                step="0.000001"
                min="0"
                className="input-field pr-16"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium">
                ANKR
              </span>
            </div>
            {errors.amount && (
              <p className="mt-2 text-sm text-error">{errors.amount}</p>
            )}
            <p className="mt-2 text-xs text-gray-500">
              This amount will be locked in the escrow contract
            </p>
          </div>

          {/* Summary */}
          {amount && parseFloat(amount) > 0 && (
            <div className="card bg-primary/5 border-primary/20">
              <h3 className="text-sm font-medium text-gray-300 mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                Deal Summary
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-400">Total Escrow</span>
                  <span className="text-white font-semibold">{amount} ANKR</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Per Milestone</span>
                  <span className="text-white font-semibold">{perMilestone} ANKR</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Number of Milestones</span>
                  <span className="text-white font-semibold">{milestones}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Auto-release After</span>
                  <span className="text-white font-semibold">{timeoutHours} hours</span>
                </div>
                <div className="pt-3 border-t border-border">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Timeout in seconds</span>
                    <span className="text-gray-500 font-mono">{timeoutHours * 3600}s</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={txPending}
            className="btn-primary w-full flex items-center justify-center gap-2 py-4 text-lg"
          >
            {txPending ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Creating Deal...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-5 h-5" />
                <span>Create Deal & Fund Escrow</span>
              </>
            )}
          </button>

          <p className="text-center text-xs text-gray-500">
            By creating this deal, you agree to lock {amount || '0'} ANKR in the escrow contract.
          </p>
        </form>
      </div>
    </div>
  );
};
