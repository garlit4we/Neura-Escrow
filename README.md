# Neura Milestone Escrow PRO

A production-ready Web3 dApp for trustless milestone-based escrow on Neura testnet using native ANKR tokens.

## Features

- **Trust-Minimized Escrow**: Smart contract holds funds until milestones are verified
- **Milestone-Based Payments**: Split payments across multiple deliverables
- **Auto-Release Protection**: Timeout mechanism prevents buyer griefing
- **Dispute Resolution**: Built-in mediation system for fair conflict resolution
- **Native ANKR Payments**: No wrapped tokens needed

## Smart Contract

**Contract Address**: `[Deploy and update]`

**Network**: Neura Testnet
- Chain ID: 2227728
- RPC: https://rpc.ankr.com/neura_testnet
- Explorer: https://explorer.neura.network

## Contract Functions

### Deal Creation
```solidity
createDeal(address seller, string title, string description, uint256 milestonesCount, uint256 disputeTimeoutSeconds) payable
```

### Milestone Workflow
```solidity
deliverMilestone(uint256 dealId, string evidence)
approveMilestone(uint256 dealId)
autoRelease(uint256 dealId)
```

### Dispute Resolution
```solidity
disputeMilestone(uint256 dealId)
resolveToSeller(uint256 dealId)
resolveToBuyer(uint256 dealId)
```

## Deployment

1. Deploy the contract to Neura testnet
2. Update `CONTRACT_ADDRESS` in `src/store/useStore.ts`
3. Build and deploy the frontend

## Development

```bash
npm install
npm run dev
```

## Security Features

- Reentrancy protection on all payouts
- Strict state machine transitions
- Pause functionality for emergencies
- Manual ownership controls
- Input validation and length limits

## License

MIT
