import { create } from 'zustand';
import { BrowserProvider, Contract, formatEther, parseEther } from 'ethers';

const CONTRACT_ADDRESS = '0xc1599aE7787b9f8de16Da2d9975340737Dc57e99';

const CONTRACT_ABI = [
  "function createDeal(address _seller, string _title, string _description, uint256 _milestonesCount, uint256 _disputeTimeoutSeconds) payable returns (uint256)",
  "function deliverMilestone(uint256 _dealId, string _evidence)",
  "function approveMilestone(uint256 _dealId)",
  "function autoRelease(uint256 _dealId)",
  "function disputeMilestone(uint256 _dealId)",
  "function resolveToSeller(uint256 _dealId)",
  "function resolveToBuyer(uint256 _dealId)",
  "function getDealCore(uint256 _dealId) view returns (address buyer, address seller, uint256 totalAmount, uint256 releasedAmount, uint8 state)",
  "function getDealText(uint256 _dealId) view returns (string title, string description, string evidence)",
  "function getMilestoneState(uint256 _dealId) view returns (uint256 currentMilestone, uint256 totalMilestones, uint256 perMilestoneAmount, uint256 timeout, uint256 deliveryTimestamp)",
  "function getEscrowBalance() view returns (uint256)",
  "function getBuyerDeals(address _buyer) view returns (uint256[])",
  "function getSellerDeals(address _seller) view returns (uint256[])",
  "function getDealCount() view returns (uint256)",
  "function owner() view returns (address)",
  "function mediator() view returns (address)",
  "function paused() view returns (bool)",
  "event DealCreated(uint256 indexed dealId, address indexed buyer, address indexed seller, uint256 totalAmount, uint256 milestones)",
  "event MilestoneDelivered(uint256 indexed dealId, uint256 milestone, string evidence)",
  "event MilestoneApproved(uint256 indexed dealId, uint256 milestone, uint256 amount)",
  "event MilestoneAutoReleased(uint256 indexed dealId, uint256 milestone, uint256 amount)",
  "event Disputed(uint256 indexed dealId, uint256 milestone)",
  "event ResolvedToSeller(uint256 indexed dealId, uint256 amount)",
  "event ResolvedToBuyer(uint256 indexed dealId, uint256 amount)",
  "event DealCompleted(uint256 indexed dealId)"
];

// Neura Testnet Chain ID is 267 (0x10B)
const NEURA_CHAIN_ID = 267;
const NEURA_CHAIN_ID_HEX = '0x10B';

const NEURA_TESTNET_CONFIG = {
  chainId: NEURA_CHAIN_ID_HEX,
  chainName: 'Neura Testnet',
  nativeCurrency: {
    name: 'ANKR',
    symbol: 'ANKR',
    decimals: 18
  },
  rpcUrls: ['https://rpc.ankr.com/neura_testnet'],
  blockExplorerUrls: ['https://explorer.neura-testnet.ankr.com']
};

export interface Deal {
  id: number;
  buyer: string;
  seller: string;
  totalAmount: string;
  releasedAmount: string;
  state: number;
  title: string;
  description: string;
  evidence: string;
  currentMilestone: number;
  totalMilestones: number;
  perMilestoneAmount: string;
  timeout: number;
  deliveryTimestamp: number;
}

interface AppState {
  address: string | null;
  isConnecting: boolean;
  isCorrectNetwork: boolean;
  provider: BrowserProvider | null;
  contract: Contract | null;
  deals: Deal[];
  myBuyerDeals: number[];
  mySellerDeals: number[];
  isOwner: boolean;
  isMediator: boolean;
  isPaused: boolean;
  escrowBalance: string;
  currentPage: 'landing' | 'create' | 'deals' | 'deal' | 'mediator';
  selectedDealId: number | null;
  isLoading: boolean;
  txPending: boolean;
  error: string | null;
  success: string | null;
  
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  switchToNeura: () => Promise<void>;
  setPage: (page: 'landing' | 'create' | 'deals' | 'deal' | 'mediator') => void;
  selectDeal: (id: number) => void;
  loadDeals: () => Promise<void>;
  loadDeal: (id: number) => Promise<Deal | null>;
  createDeal: (seller: string, title: string, description: string, milestones: number, timeout: number, amount: string) => Promise<void>;
  deliverMilestone: (dealId: number, evidence: string) => Promise<void>;
  approveMilestone: (dealId: number) => Promise<void>;
  autoRelease: (dealId: number) => Promise<void>;
  disputeMilestone: (dealId: number) => Promise<void>;
  resolveToSeller: (dealId: number) => Promise<void>;
  resolveToBuyer: (dealId: number) => Promise<void>;
  clearMessages: () => void;
}

export const useStore = create<AppState>((set, get) => ({
  address: null,
  isConnecting: false,
  isCorrectNetwork: false,
  provider: null,
  contract: null,
  deals: [],
  myBuyerDeals: [],
  mySellerDeals: [],
  isOwner: false,
  isMediator: false,
  isPaused: false,
  escrowBalance: '0',
  currentPage: 'landing',
  selectedDealId: null,
  isLoading: false,
  txPending: false,
  error: null,
  success: null,

  connectWallet: async () => {
    if (typeof window.ethereum === 'undefined') {
      set({ error: 'Please install MetaMask to use this dApp' });
      return;
    }

    set({ isConnecting: true, error: null });

    try {
      const provider = new BrowserProvider(window.ethereum);
      const accounts = await provider.send('eth_requestAccounts', []);
      const address = accounts[0];
      
      const network = await provider.getNetwork();
      const currentChainId = Number(network.chainId);
      let isCorrectNetwork = currentChainId === NEURA_CHAIN_ID;

      console.log('Current chain ID:', currentChainId, 'Expected:', NEURA_CHAIN_ID);

      if (!isCorrectNetwork) {
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: NEURA_CHAIN_ID_HEX }],
          });
          isCorrectNetwork = true;
        } catch (switchError: unknown) {
          const err = switchError as { code?: number };
          if (err.code === 4902) {
            try {
              await window.ethereum.request({
                method: 'wallet_addEthereumChain',
                params: [NEURA_TESTNET_CONFIG],
              });
              isCorrectNetwork = true;
            } catch (addError) {
              console.error('Failed to add network:', addError);
              set({ error: 'Failed to add Neura Testnet to wallet', isConnecting: false });
              return;
            }
          } else {
            console.error('Failed to switch network:', switchError);
            set({ error: 'Please switch to Neura Testnet manually', isConnecting: false });
            return;
          }
        }
      }

      // Re-create provider after network switch
      const updatedProvider = new BrowserProvider(window.ethereum);
      const signer = await updatedProvider.getSigner();
      const contract = new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

      let isOwner = false;
      let isMediator = false;
      let isPaused = false;
      let escrowBalance = '0';

      try {
        const [owner, mediator, paused, balance] = await Promise.all([
          contract.owner(),
          contract.mediator(),
          contract.paused(),
          contract.getEscrowBalance()
        ]);
        
        isOwner = owner.toLowerCase() === address.toLowerCase();
        isMediator = mediator.toLowerCase() === address.toLowerCase();
        isPaused = paused;
        escrowBalance = formatEther(balance);
        
        console.log('Contract state:', { isOwner, isMediator, isPaused, escrowBalance });
      } catch (contractError) {
        console.error('Contract read error:', contractError);
        set({ error: 'Failed to read contract state. Is the contract deployed?', isConnecting: false });
        return;
      }

      set({
        address,
        provider: updatedProvider,
        contract,
        isCorrectNetwork: true,
        isOwner,
        isMediator,
        isPaused,
        escrowBalance,
        isConnecting: false
      });

      await get().loadDeals();

      window.ethereum.on('accountsChanged', (accounts: string[]) => {
        if (accounts.length === 0) {
          get().disconnectWallet();
        } else {
          set({ address: accounts[0] });
          get().loadDeals();
        }
      });

      window.ethereum.on('chainChanged', () => {
        window.location.reload();
      });

    } catch (err) {
      console.error('Connection error:', err);
      set({ error: 'Failed to connect wallet', isConnecting: false });
    }
  },

  disconnectWallet: () => {
    set({
      address: null,
      provider: null,
      contract: null,
      isCorrectNetwork: false,
      deals: [],
      myBuyerDeals: [],
      mySellerDeals: [],
      isOwner: false,
      isMediator: false,
      isPaused: false
    });
  },

  switchToNeura: async () => {
    if (!window.ethereum) return;
    
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: NEURA_CHAIN_ID_HEX }],
      });
    } catch (switchError: unknown) {
      const err = switchError as { code?: number };
      if (err.code === 4902) {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [NEURA_TESTNET_CONFIG],
        });
      }
    }
  },

  setPage: (page) => set({ currentPage: page, selectedDealId: null }),

  selectDeal: (id) => set({ selectedDealId: id, currentPage: 'deal' }),

  loadDeals: async () => {
    const { contract, address } = get();
    if (!contract || !address) return;

    set({ isLoading: true });

    try {
      const [buyerDeals, sellerDeals] = await Promise.all([
        contract.getBuyerDeals(address),
        contract.getSellerDeals(address)
      ]);

      const buyerDealIds = buyerDeals.map((id: bigint) => Number(id));
      const sellerDealIds = sellerDeals.map((id: bigint) => Number(id));
      const allDealIds = [...new Set([...buyerDealIds, ...sellerDealIds])];

      const deals: Deal[] = [];
      for (const id of allDealIds) {
        const deal = await get().loadDeal(id);
        if (deal) deals.push(deal);
      }

      set({
        deals,
        myBuyerDeals: buyerDealIds,
        mySellerDeals: sellerDealIds,
        isLoading: false
      });
    } catch (err) {
      console.error('Load deals error:', err);
      set({ isLoading: false });
    }
  },

  loadDeal: async (id: number) => {
    const { contract } = get();
    if (!contract) return null;

    try {
      const [core, text, milestone] = await Promise.all([
        contract.getDealCore(id),
        contract.getDealText(id),
        contract.getMilestoneState(id)
      ]);

      return {
        id,
        buyer: core.buyer,
        seller: core.seller,
        totalAmount: formatEther(core.totalAmount),
        releasedAmount: formatEther(core.releasedAmount),
        state: Number(core.state),
        title: text.title,
        description: text.description,
        evidence: text.evidence,
        currentMilestone: Number(milestone.currentMilestone),
        totalMilestones: Number(milestone.totalMilestones),
        perMilestoneAmount: formatEther(milestone.perMilestoneAmount),
        timeout: Number(milestone.timeout),
        deliveryTimestamp: Number(milestone.deliveryTimestamp)
      };
    } catch (err) {
      console.error('Load deal error:', err);
      return null;
    }
  },

  createDeal: async (seller, title, description, milestones, timeout, amount) => {
    const { contract, isPaused, address } = get();
    if (!contract) {
      set({ error: 'Contract not initialized' });
      return;
    }

    if (isPaused) {
      set({ error: 'Contract is paused. Cannot create deals.' });
      return;
    }

    if (seller.toLowerCase() === address?.toLowerCase()) {
      set({ error: 'Cannot create a deal with yourself' });
      return;
    }

    set({ txPending: true, error: null });

    try {
      const valueInWei = parseEther(amount);
      
      console.log('Creating deal with params:', {
        seller,
        title,
        description,
        milestones,
        timeout,
        value: valueInWei.toString()
      });

      // Estimate gas first to catch errors early
      try {
        const gasEstimate = await contract.createDeal.estimateGas(
          seller,
          title,
          description,
          milestones,
          timeout,
          { value: valueInWei }
        );
        console.log('Gas estimate:', gasEstimate.toString());
      } catch (estimateError: unknown) {
        const err = estimateError as { reason?: string; message?: string; data?: string };
        console.error('Gas estimation failed:', err);
        
        // Try to decode the error
        let errorMessage = 'Transaction would fail. ';
        if (err.reason) {
          errorMessage += err.reason;
        } else if (err.message?.includes('Paused')) {
          errorMessage += 'Contract is paused.';
        } else if (err.message?.includes('Self deal')) {
          errorMessage += 'Cannot create deal with yourself.';
        } else if (err.message?.includes('Invalid seller')) {
          errorMessage += 'Invalid seller address.';
        } else if (err.message?.includes('No funds')) {
          errorMessage += 'Must send ANKR with the transaction.';
        } else if (err.message?.includes('Invalid milestones')) {
          errorMessage += 'Milestones must be between 1 and 20.';
        } else if (err.message?.includes('Title too long')) {
          errorMessage += 'Title must be 80 characters or less.';
        } else if (err.message?.includes('Desc too long')) {
          errorMessage += 'Description must be 500 characters or less.';
        } else if (err.message?.includes('Timeout min')) {
          errorMessage += 'Timeout must be at least 1 hour (3600 seconds).';
        } else {
          errorMessage += 'Check your inputs and try again.';
        }
        
        set({ txPending: false, error: errorMessage });
        return;
      }

      const tx = await contract.createDeal(
        seller,
        title,
        description,
        milestones,
        timeout,
        { value: valueInWei }
      );
      
      console.log('Transaction sent:', tx.hash);
      
      const receipt = await tx.wait();
      console.log('Transaction confirmed:', receipt);
      
      set({ txPending: false, success: 'Deal created successfully!' });
      await get().loadDeals();
      set({ currentPage: 'deals' });
    } catch (err: unknown) {
      const error = err as { reason?: string; message?: string; code?: string };
      console.error('Create deal error:', err);
      
      let errorMessage = 'Transaction failed. ';
      if (error.code === 'ACTION_REJECTED') {
        errorMessage = 'Transaction was rejected by user.';
      } else if (error.reason) {
        errorMessage += error.reason;
      } else if (error.message) {
        errorMessage += error.message.slice(0, 100);
      }
      
      set({ txPending: false, error: errorMessage });
    }
  },

  deliverMilestone: async (dealId, evidence) => {
    const { contract, isPaused } = get();
    if (!contract) return;

    if (isPaused) {
      set({ error: 'Contract is paused' });
      return;
    }

    set({ txPending: true, error: null });

    try {
      const tx = await contract.deliverMilestone(dealId, evidence);
      await tx.wait();
      
      set({ txPending: false, success: 'Milestone delivered!' });
      await get().loadDeals();
    } catch (err: unknown) {
      const error = err as { reason?: string; message?: string };
      console.error('Deliver milestone error:', err);
      set({ txPending: false, error: error.reason || error.message || 'Transaction failed' });
    }
  },

  approveMilestone: async (dealId) => {
    const { contract, isPaused } = get();
    if (!contract) return;

    if (isPaused) {
      set({ error: 'Contract is paused' });
      return;
    }

    set({ txPending: true, error: null });

    try {
      const tx = await contract.approveMilestone(dealId);
      await tx.wait();
      
      set({ txPending: false, success: 'Milestone approved and payment released!' });
      await get().loadDeals();
    } catch (err: unknown) {
      const error = err as { reason?: string; message?: string };
      console.error('Approve milestone error:', err);
      set({ txPending: false, error: error.reason || error.message || 'Transaction failed' });
    }
  },

  autoRelease: async (dealId) => {
    const { contract, isPaused } = get();
    if (!contract) return;

    if (isPaused) {
      set({ error: 'Contract is paused' });
      return;
    }

    set({ txPending: true, error: null });

    try {
      const tx = await contract.autoRelease(dealId);
      await tx.wait();
      
      set({ txPending: false, success: 'Funds auto-released to seller!' });
      await get().loadDeals();
    } catch (err: unknown) {
      const error = err as { reason?: string; message?: string };
      console.error('Auto release error:', err);
      set({ txPending: false, error: error.reason || error.message || 'Transaction failed' });
    }
  },

  disputeMilestone: async (dealId) => {
    const { contract, isPaused } = get();
    if (!contract) return;

    if (isPaused) {
      set({ error: 'Contract is paused' });
      return;
    }

    set({ txPending: true, error: null });

    try {
      const tx = await contract.disputeMilestone(dealId);
      await tx.wait();
      
      set({ txPending: false, success: 'Dispute raised. Awaiting mediator resolution.' });
      await get().loadDeals();
    } catch (err: unknown) {
      const error = err as { reason?: string; message?: string };
      console.error('Dispute milestone error:', err);
      set({ txPending: false, error: error.reason || error.message || 'Transaction failed' });
    }
  },

  resolveToSeller: async (dealId) => {
    const { contract, isPaused } = get();
    if (!contract) return;

    if (isPaused) {
      set({ error: 'Contract is paused' });
      return;
    }

    set({ txPending: true, error: null });

    try {
      const tx = await contract.resolveToSeller(dealId);
      await tx.wait();
      
      set({ txPending: false, success: 'Resolved in favor of seller!' });
      await get().loadDeals();
    } catch (err: unknown) {
      const error = err as { reason?: string; message?: string };
      console.error('Resolve to seller error:', err);
      set({ txPending: false, error: error.reason || error.message || 'Transaction failed' });
    }
  },

  resolveToBuyer: async (dealId) => {
    const { contract, isPaused } = get();
    if (!contract) return;

    if (isPaused) {
      set({ error: 'Contract is paused' });
      return;
    }

    set({ txPending: true, error: null });

    try {
      const tx = await contract.resolveToBuyer(dealId);
      await tx.wait();
      
      set({ txPending: false, success: 'Resolved in favor of buyer!' });
      await get().loadDeals();
    } catch (err: unknown) {
      const error = err as { reason?: string; message?: string };
      console.error('Resolve to buyer error:', err);
      set({ txPending: false, error: error.reason || error.message || 'Transaction failed' });
    }
  },

  clearMessages: () => set({ error: null, success: null })
}));

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      on: (event: string, callback: (...args: unknown[]) => void) => void;
      removeListener: (event: string, callback: (...args: unknown[]) => void) => void;
    };
  }
}
