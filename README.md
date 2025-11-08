# Decentralized Supply Chain Marketplace dApp

A blockchain-based marketplace where producers can list products and buyers can purchase them using Ethereum and MetaMask.

## Features

### Producer Features
- Add products with name, description, price (ETH), quantity, location, and optional IPFS image
- View all their listed products
- Update product quantities
- Deactivate products
- Receive ETH payments directly to wallet

### Buyer Features
- Browse all active products
- Filter products by location
- View product details
- Purchase products using MetaMask
- Secure on-chain payments

## Tech Stack

- **Smart Contract**: Solidity 0.8.19 with OpenZeppelin libraries
- **Blockchain Development**: Hardhat
- **Local Network**: Ganache
- **Frontend**: React 19 with ethers.js 6
- **UI**: Tailwind CSS with Shadcn/UI components
- **Wallet**: MetaMask

## Prerequisites

1. **Node.js** (v16 or higher)
2. **Yarn** package manager
3. **Ganache** - Download from [https://trufflesuite.com/ganache/](https://trufflesuite.com/ganache/)
4. **MetaMask** browser extension

## Setup Instructions

### 1. Start Ganache

1. Open Ganache application
2. Create a new workspace or quickstart
3. Ensure it's running on `http://127.0.0.1:7545` (default)
4. Note down some account addresses and private keys for testing

### 2. Install Dependencies

```bash
# Install root dependencies (Hardhat)
yarn install

# Install frontend dependencies
cd frontend
yarn install
cd ..
```

### 3. Compile Smart Contracts

```bash
yarn compile
```

### 4. Run Tests

```bash
yarn test
```

You should see all tests passing:
- User registration tests
- Product management tests
- Purchase tests with payment validation
- Edge case tests

### 5. Deploy Contract to Ganache

```bash
yarn deploy
```

This will:
- Deploy the `SupplyChainMarketplace` contract to Ganache
- Save the contract address and ABI to `/frontend/src/contractInfo.json`
- Display the deployed contract address

### 6. Configure MetaMask

1. Open MetaMask extension
2. Add a new network:
   - Network Name: `Ganache Local`
   - RPC URL: `http://127.0.0.1:7545`
   - Chain ID: `1337`
   - Currency Symbol: `ETH`
3. Import accounts from Ganache:
   - Copy a private key from Ganache
   - In MetaMask: Account menu → Import Account → Paste private key
   - Import at least 2 accounts (one for Producer, one for Buyer)

### 7. Start Frontend

```bash
cd frontend
yarn start
```

The app will open at `http://localhost:3000`

## Usage Guide

### First Time Setup

1. **Connect Wallet**
   - Click "Connect MetaMask Wallet"
   - Approve the connection in MetaMask

2. **Select Role**
   - Choose either "Producer" or "Buyer"

3. **Register**
   - Enter your display name and location
   - Confirm the transaction in MetaMask
   - Wait for blockchain confirmation

### As a Producer

1. **Add Product**
   - Click "Add Product"
   - Fill in product details:
     - Name (required)
     - Description (optional)
     - Price in ETH (required)
     - Quantity (required)
     - Location (required)
     - IPFS CID (optional - for product images)
   - Confirm transaction in MetaMask

2. **Manage Products**
   - View all your products in the dashboard
   - Update quantities using "Update Qty" button
   - Deactivate products using "Deactivate" button

3. **Receive Payments**
   - Payments are sent directly to your wallet when buyers purchase
   - Check MetaMask for transaction history

### As a Buyer

1. **Browse Products**
   - View all active products in the marketplace
   - See product details, prices, and availability

2. **Filter by Location**
   - Use the location dropdown to filter products
   - See products only from specific locations

3. **Purchase Products**
   - Click "Buy Now" on any product
   - Select quantity
   - Review total price
   - Confirm purchase in MetaMask
   - Transaction will execute on blockchain

## Smart Contract Details

### Contract Address
After deployment, the address is saved in `/frontend/src/contractInfo.json`

### Key Functions

- `registerUser(role, displayName, location)` - Register as Producer (1) or Buyer (2)
- `addProduct(...)` - Add new product (Producer only)
- `updateProductQuantity(productId, newQuantity)` - Update stock (Producer only)
- `deactivateProduct(productId)` - Deactivate product (Producer only)
- `buyProduct(productId, quantity)` - Purchase product with ETH (Buyer only)
- `getAllProducts()` - Get all products
- `getProductsByLocation(location)` - Filter products by location

### Events

- `UserRegistered` - Emitted when user registers
- `ProductAdded` - Emitted when product is added
- `ProductPurchased` - Emitted when product is purchased
- `ProductQuantityUpdated` - Emitted when quantity is updated
- `ProductDeactivated` - Emitted when product is deactivated

## Testing Multiple Roles

To test both Producer and Buyer roles:

1. Open the app in one browser/profile with Producer account
2. Add some products
3. Open the app in incognito/another browser with Buyer account
4. Register as Buyer
5. Purchase products from the Producer
6. Check that ETH is transferred and product quantity is updated

## Troubleshooting

### MetaMask Issues

- **"Nonce too high" error**: Reset account in MetaMask (Settings → Advanced → Reset Account)
- **Wrong network**: Ensure you're connected to Ganache Local network (Chain ID 1337)
- **Transaction fails**: Check you have enough ETH in your account

### Contract Issues

- **Contract not deployed**: Run `yarn deploy` again
- **Old contract data**: Clear browser cache or deploy fresh contract

### Ganache Issues

- **Connection refused**: Ensure Ganache is running on port 7545
- **Accounts changed**: Re-import accounts in MetaMask if you restart Ganache

## Development

### Run Contract Tests

```bash
yarn test
```

### Compile Contracts

```bash
yarn compile
```

### Deploy to Different Network

Edit `hardhat.config.js` to add new networks, then:

```bash
hardhat run scripts/deploy.js --network <network-name>
```

## Security Features

- Role-based access control (Producer/Buyer modifiers)
- ReentrancyGuard on purchase function
- Payment validation (msg.value must equal price * quantity)
- Stock validation (can't buy more than available)
- Only product owner can update/deactivate

## Future Enhancements

- Full IPFS integration with Pinata/Web3.Storage
- Order history tracking
- Ratings and reviews
- Escrow system
- Multi-token payment support
- Mobile responsive improvements

## License

MIT
