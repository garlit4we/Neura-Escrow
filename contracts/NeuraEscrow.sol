// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title NeuraEscrow
 * @notice Trust-minimized milestone-based escrow for Neura testnet
 * @dev Uses native ANKR (gas token) via payable/msg.value
 */
contract NeuraEscrow {
    // ============ Enums ============
    enum DealState {
        Funded,
        InProgress,
        Delivered,
        Disputed,
        Completed,
        Refunded
    }

    // ============ Structs ============
    struct Deal {
        address buyer;
        address seller;
        uint256 totalAmount;
        uint256 releasedAmount;
        uint256 perMilestoneAmount;
        uint256 currentMilestone;
        uint256 totalMilestones;
        uint256 disputeTimeout;
        uint256 deliveryTimestamp;
        DealState state;
        string title;
        string description;
        string evidence;
    }

    // ============ State Variables ============
    address public owner;
    address public mediator;
    bool public paused;
    uint256 public dealCounter;
    
    mapping(uint256 => Deal) private deals;
    mapping(address => uint256[]) private buyerDeals;
    mapping(address => uint256[]) private sellerDeals;

    // ============ Reentrancy Guard ============
    uint256 private locked;
    
    modifier nonReentrant() {
        require(locked == 0, "Reentrant");
        locked = 1;
        _;
        locked = 0;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    modifier whenNotPaused() {
        require(!paused, "Paused");
        _;
    }

    // ============ Events ============
    event DealCreated(
        uint256 indexed dealId,
        address indexed buyer,
        address indexed seller,
        uint256 totalAmount,
        uint256 milestones
    );
    event MilestoneDelivered(uint256 indexed dealId, uint256 milestone, string evidence);
    event MilestoneApproved(uint256 indexed dealId, uint256 milestone, uint256 amount);
    event MilestoneAutoReleased(uint256 indexed dealId, uint256 milestone, uint256 amount);
    event Disputed(uint256 indexed dealId, uint256 milestone);
    event ResolvedToSeller(uint256 indexed dealId, uint256 amount);
    event ResolvedToBuyer(uint256 indexed dealId, uint256 amount);
    event DealCompleted(uint256 indexed dealId);
    event Paused(bool isPaused);
    event ParamsUpdated(address mediator);

    // ============ Constructor ============
    constructor() {
        owner = msg.sender;
        mediator = msg.sender;
    }

    // ============ Deal Creation ============
    function createDeal(
        address _seller,
        string calldata _title,
        string calldata _description,
        uint256 _milestonesCount,
        uint256 _disputeTimeoutSeconds
    ) external payable whenNotPaused nonReentrant returns (uint256) {
        require(_seller != address(0), "Invalid seller");
        require(_seller != msg.sender, "Self deal");
        require(msg.value > 0, "No funds");
        require(_milestonesCount >= 1 && _milestonesCount <= 20, "Invalid milestones");
        require(bytes(_title).length <= 80, "Title too long");
        require(bytes(_description).length <= 500, "Desc too long");
        require(_disputeTimeoutSeconds >= 3600, "Timeout min 1h");

        uint256 dealId = dealCounter++;
        uint256 perMilestone = msg.value / _milestonesCount;

        Deal storage d = deals[dealId];
        d.buyer = msg.sender;
        d.seller = _seller;
        d.totalAmount = msg.value;
        d.perMilestoneAmount = perMilestone;
        d.totalMilestones = _milestonesCount;
        d.disputeTimeout = _disputeTimeoutSeconds;
        d.state = DealState.Funded;
        d.title = _title;
        d.description = _description;

        buyerDeals[msg.sender].push(dealId);
        sellerDeals[_seller].push(dealId);

        emit DealCreated(dealId, msg.sender, _seller, msg.value, _milestonesCount);
        return dealId;
    }

    // ============ Milestone Workflow ============
    function deliverMilestone(uint256 _dealId, string calldata _evidence) external whenNotPaused {
        Deal storage d = deals[_dealId];
        require(msg.sender == d.seller, "Not seller");
        require(d.state == DealState.Funded || d.state == DealState.InProgress, "Invalid state");
        require(bytes(_evidence).length <= 200, "Evidence too long");

        d.evidence = _evidence;
        d.deliveryTimestamp = block.timestamp;
        d.state = DealState.Delivered;

        emit MilestoneDelivered(_dealId, d.currentMilestone, _evidence);
    }

    function approveMilestone(uint256 _dealId) external whenNotPaused nonReentrant {
        Deal storage d = deals[_dealId];
        require(msg.sender == d.buyer, "Not buyer");
        require(d.state == DealState.Delivered, "Not delivered");

        uint256 amount = _getMilestoneAmount(d);
        d.releasedAmount += amount;
        d.currentMilestone++;

        if (d.currentMilestone >= d.totalMilestones) {
            d.state = DealState.Completed;
            emit DealCompleted(_dealId);
        } else {
            d.state = DealState.InProgress;
        }

        emit MilestoneApproved(_dealId, d.currentMilestone - 1, amount);

        (bool success, ) = payable(d.seller).call{value: amount}("");
        require(success, "Transfer failed");
    }

    // ============ Auto-Release ============
    function autoRelease(uint256 _dealId) external whenNotPaused nonReentrant {
        Deal storage d = deals[_dealId];
        require(d.state == DealState.Delivered, "Not delivered");
        require(block.timestamp >= d.deliveryTimestamp + d.disputeTimeout, "Timeout not reached");

        uint256 amount = _getMilestoneAmount(d);
        d.releasedAmount += amount;
        d.currentMilestone++;

        if (d.currentMilestone >= d.totalMilestones) {
            d.state = DealState.Completed;
            emit DealCompleted(_dealId);
        } else {
            d.state = DealState.InProgress;
        }

        emit MilestoneAutoReleased(_dealId, d.currentMilestone - 1, amount);

        (bool success, ) = payable(d.seller).call{value: amount}("");
        require(success, "Transfer failed");
    }

    // ============ Dispute Mechanism ============
    function disputeMilestone(uint256 _dealId) external whenNotPaused {
        Deal storage d = deals[_dealId];
        require(msg.sender == d.buyer, "Not buyer");
        require(d.state == DealState.Delivered, "Not delivered");

        d.state = DealState.Disputed;
        emit Disputed(_dealId, d.currentMilestone);
    }

    function resolveToSeller(uint256 _dealId) external whenNotPaused nonReentrant {
        require(msg.sender == owner || msg.sender == mediator, "Not mediator");
        Deal storage d = deals[_dealId];
        require(d.state == DealState.Disputed, "Not disputed");

        uint256 amount = _getMilestoneAmount(d);
        d.releasedAmount += amount;
        d.currentMilestone++;

        if (d.currentMilestone >= d.totalMilestones) {
            d.state = DealState.Completed;
            emit DealCompleted(_dealId);
        } else {
            d.state = DealState.InProgress;
        }

        emit ResolvedToSeller(_dealId, amount);

        (bool success, ) = payable(d.seller).call{value: amount}("");
        require(success, "Transfer failed");
    }

    function resolveToBuyer(uint256 _dealId) external whenNotPaused nonReentrant {
        require(msg.sender == owner || msg.sender == mediator, "Not mediator");
        Deal storage d = deals[_dealId];
        require(d.state == DealState.Disputed, "Not disputed");

        uint256 amount = _getMilestoneAmount(d);
        d.state = DealState.InProgress;

        emit ResolvedToBuyer(_dealId, amount);

        (bool success, ) = payable(d.buyer).call{value: amount}("");
        require(success, "Transfer failed");
    }

    // ============ Admin Functions ============
    function setPaused(bool _paused) external onlyOwner {
        paused = _paused;
        emit Paused(_paused);
    }

    function setMediator(address _mediator) external onlyOwner {
        require(_mediator != address(0), "Invalid mediator");
        mediator = _mediator;
        emit ParamsUpdated(_mediator);
    }

    function transferOwnership(address _newOwner) external onlyOwner {
        require(_newOwner != address(0), "Invalid owner");
        owner = _newOwner;
    }

    // ============ View Helpers ============
    function getDealCore(uint256 _dealId) external view returns (
        address buyer,
        address seller,
        uint256 totalAmount,
        uint256 releasedAmount,
        uint8 state
    ) {
        Deal storage d = deals[_dealId];
        return (d.buyer, d.seller, d.totalAmount, d.releasedAmount, uint8(d.state));
    }

    function getDealText(uint256 _dealId) external view returns (
        string memory title,
        string memory description,
        string memory evidence
    ) {
        Deal storage d = deals[_dealId];
        return (d.title, d.description, d.evidence);
    }

    function getMilestoneState(uint256 _dealId) external view returns (
        uint256 currentMilestone,
        uint256 totalMilestones,
        uint256 perMilestoneAmount,
        uint256 timeout,
        uint256 deliveryTimestamp
    ) {
        Deal storage d = deals[_dealId];
        return (d.currentMilestone, d.totalMilestones, d.perMilestoneAmount, d.disputeTimeout, d.deliveryTimestamp);
    }

    function getEscrowBalance() external view returns (uint256) {
        return address(this).balance;
    }

    function getBuyerDeals(address _buyer) external view returns (uint256[] memory) {
        return buyerDeals[_buyer];
    }

    function getSellerDeals(address _seller) external view returns (uint256[] memory) {
        return sellerDeals[_seller];
    }

    function getDealCount() external view returns (uint256) {
        return dealCounter;
    }

    // ============ Internal ============
    function _getMilestoneAmount(Deal storage d) internal view returns (uint256) {
        if (d.currentMilestone == d.totalMilestones - 1) {
            return d.totalAmount - d.releasedAmount;
        }
        return d.perMilestoneAmount;
    }

    receive() external payable {}
}
