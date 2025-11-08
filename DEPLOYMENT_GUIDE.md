# Deployment Guide for Supply Chain dApp

## Quick Start Checklist

Follow these steps in order to get the dApp running:

### ✅ Step 1: Install Ganache

1. Download Ganache from: https://trufflesuite.com/ganache/
2. Install and launch Ganache
3. Click "Quickstart" to create a workspace
4. Verify it's running on `http://127.0.0.1:7545`
5. **IMPORTANT**: Keep Ganache running throughout your testing

### ✅ Step 2: Deploy Smart Contract

In the project terminal, run:

```bash
cd /app
yarn deploy
```

**Expected output:**
```
Deploying SupplyChainMarketplace contract...
SupplyChainMarketplace deployed to: 0x... [some address]
Contract info saved to: /app/frontend/src/contractInfo.json
Deployment successful!
```

**✨ What this does:**
- Deploys the Solidity smart contract to Ganache
- Saves contract address and ABI to `frontend/src/contractInfo.json`
- This file is automatically used by the React frontend

### ✅ Step 3: Configure MetaMask

#### 3.1 Add Ganache Network to MetaMask

1. Open MetaMask extension in your browser
2. Click the network dropdown (top left)
3. Click "Add Network" → "Add a network manually"
4. Enter these details:
   ```
   Network Name: Ganache Local
   RPC URL: http://127.0.0.1:7545
   Chain ID: 1337
   Currency Symbol: ETH
   ```
5. Click "Save"
6. Switch to the "Ganache Local" network

#### 3.2 Import Accounts from Ganache

1. In Ganache, you'll see a list of accounts with private keys
2. Copy the private key of the first account (click the key icon)
3. In MetaMask:
   - Click account icon (top right)
   - Select "Import Account"
   - Paste the private key
   - Click "Import"
4. **Repeat for a second account** (you need one Producer and one Buyer)

**💡 Tip**: Each account in Ganache starts with 100 ETH - perfect for testing!

### ✅ Step 4: Access the dApp

The dApp should already be running at:
```
https://[your-app-url]
```

Or locally at:
```
http://localhost:3000
```

## Using the dApp

### First-Time User Flow

#### 1. Connect Wallet
- Click "Connect MetaMask Wallet"
- MetaMask will pop up → Click "Next" → Click "Connect"
- You should see your wallet connected

#### 2. Choose Role
You'll see two options:
- **Producer**: To sell products
- **Buyer**: To purchase products

#### 3. Register
- Enter your display name (e.g., "John's Farm")
- Enter your location (e.g., "New York")
- Click register
- **Confirm the transaction in MetaMask**
- Wait for blockchain confirmation (~2-3 seconds on Ganache)

### As a Producer

#### Adding a Product

1. Click "Add Product" button
2. Fill in the form:
   - **Name**: e.g., "Fresh Apples"
   - **Description**: e.g., "Organic red apples"
   - **Price (ETH)**: e.g., "0.01" (that's 0.01 ETH per unit)
   - **Quantity**: e.g., "100"
   - **Location**: e.g., "New York"
   - **IPFS CID** (optional): Leave blank for now
3. Click "Add Product"
4. **Confirm transaction in MetaMask**
5. Product will appear in your dashboard

#### Managing Products

- **Update Quantity**: Click "Update Qty" → Enter new quantity → Confirm in MetaMask
- **Deactivate**: Click "Deactivate" → Confirm → Confirm in MetaMask

### As a Buyer

#### Browsing Products

1. You'll see all active products in the marketplace
2. Use the location filter to narrow down products
3. Each card shows:
   - Product name and description
   - Price in ETH
   - Available quantity
   - Location

#### Purchasing a Product

1. Click "Buy Now" on any product
2. Enter the quantity you want to purchase
3. Review the total price
4. Click "Confirm Purchase"
5. **MetaMask will pop up** showing:
   - Amount to pay (in ETH)
   - Gas fees
6. Click "Confirm"
7. Wait for transaction confirmation
8. Success! The product quantity will be updated

## Testing Full Flow

Here's a complete test scenario:

### Scenario: Producer adds product, Buyer purchases it

1. **Account 1 (Producer)**:
   - Connect with first MetaMask account
   - Register as Producer
   - Add product: "Apples", 0.01 ETH, 100 units, "New York"
   - Note your ETH balance before sale

2. **Open in Incognito/Another Browser**:
   - Connect with second MetaMask account
   - Register as Buyer
   - Filter by "New York"
   - Purchase 5 units of Apples
   - Total cost: 0.05 ETH + gas

3. **Verify**:
   - Buyer's balance decreased by ~0.05 ETH
   - Producer's balance increased by 0.05 ETH
   - Product quantity reduced from 100 to 95

## Troubleshooting

### Issue: "Network Error" or "Cannot connect"

**Solution**: 
- Make sure Ganache is running
- Verify it's on port 7545
- In MetaMask, make sure you're on "Ganache Local" network

### Issue: "Nonce too high" error

**Solution**:
- In MetaMask: Settings → Advanced → "Clear activity tab data"
- Or reset account: Settings → Advanced → "Reset Account"

### Issue: Transaction fails with "insufficient funds"

**Solution**:
- Import fresh accounts from Ganache (they have 100 ETH each)
- Check you're using the correct network (Chain ID 1337)

### Issue: Contract not found / undefined

**Solution**:
- Make sure you ran `yarn deploy`
- Check that `/app/frontend/src/contractInfo.json` exists and has a valid address
- Restart the frontend: `sudo supervisorctl restart frontend`

### Issue: MetaMask shows wrong ETH amount

**Solution**:
- You might be on the wrong network
- Switch to "Ganache Local" (Chain ID 1337)

## Important Notes

### ⚠️ Local Development Only

This setup is for **local development and testing only**. To deploy to a real network:

1. Update `hardhat.config.js` with mainnet/testnet details
2. Use real private keys (NEVER commit them to Git)
3. Get real ETH from faucets (for testnets) or exchanges (for mainnet)
4. Update gas settings for real networks

### 🔄 Restarting Ganache

If you restart Ganache:
1. All contracts are lost
2. Re-run `yarn deploy`
3. In MetaMask, "Reset Account" for each imported account
4. Account balances reset to 100 ETH

### 💾 Data Persistence

- All data is on the blockchain (Ganache)
- As long as Ganache is running, data persists
- If you close Ganache, all data is lost
- For persistence, configure Ganache to save workspace

## Smart Contract Functions

For developers who want to interact directly:

```javascript
// In browser console with web3 connected:

// Register user
await contract.registerUser(1, "Producer Name", "Location") // 1 = Producer, 2 = Buyer

// Add product (Producer only)
await contract.addProduct("Name", "Description", ethers.parseEther("0.01"), 100, "Location", "")

// Update quantity (Producer only)
await contract.updateProductQuantity(productId, 150)

// Deactivate product (Producer only)
await contract.deactivateProduct(productId)

// Buy product (Buyer only)
await contract.buyProduct(productId, 5, { value: ethers.parseEther("0.05") })

// Query functions (anyone can call)
await contract.getAllProducts()
await contract.getProductsByLocation("New York")
await contract.getUser(address)
```

## Next Steps

After successfully testing locally, you can:

1. **Add IPFS image support**:
   - Sign up for Pinata or Web3.Storage
   - Upload images and get CIDs
   - Add CIDs when creating products

2. **Deploy to testnet**:
   - Try Sepolia or Goerli testnet
   - Get free test ETH from faucets
   - Update Hardhat config for testnet

3. **Enhance the dApp**:
   - Add order history
   - Implement ratings/reviews
   - Add product categories
   - Create an escrow system

## Support

If you encounter issues:

1. Check the troubleshooting section above
2. Review contract tests: `yarn test`
3. Check browser console for errors
4. Verify MetaMask is on correct network
5. Ensure Ganache is running

Happy building! 🚀
