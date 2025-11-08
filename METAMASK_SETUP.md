# MetaMask Setup Guide for Supply Chain dApp

## Current Situation

Your dApp is deployed and working, but you need to configure MetaMask to connect to the blockchain network where the contract is deployed.

## ⚠️ IMPORTANT: Choose Your Setup Path

### Path A: Quick Testing (Works Now - No Additional Software)

This uses Hardhat's built-in network. **Limited to testing on your local computer only.**

### Path B: Full Local Blockchain (Recommended - Requires Ganache)

This gives you a persistent local blockchain with a GUI. **Best for development and testing.**

---

## Path A: Quick Testing Setup (Current Deployment)

The contract is currently deployed to Hardhat's network. Follow these steps:

### Step 1: Add Hardhat Network to MetaMask

1. Open MetaMask extension
2. Click network dropdown (top left)
3. Click "Add Network" → "Add a network manually"
4. Enter these details:
   ```
   Network Name: Hardhat Local
   RPC URL: http://127.0.0.1:8545
   Chain ID: 31337
   Currency Symbol: ETH
   ```
5. Click "Save"
6. Switch to "Hardhat Local" network

### Step 2: Import Test Account

Hardhat provides test accounts with ETH. Import one:

1. In MetaMask: Account menu → Import Account
2. Select "Private Key"
3. Paste this private key:
   ```
   0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
   ```
4. Click "Import"

**This account has 10,000 test ETH!**

### Step 3: Import Second Account (for Buyer role)

Repeat Step 2 with this private key:
```
0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d
```

### Step 4: Start Hardhat Node (Keep Running)

Open a terminal and run:
```bash
cd /app
yarn node
```

**Keep this terminal open!** This runs the local blockchain.

### Step 5: Redeploy Contract

In a NEW terminal:
```bash
cd /app
yarn hardhat run scripts/deploy.js --network localhost
```

### Step 6: Restart Frontend

```bash
sudo supervisorctl restart frontend
```

### Step 7: Test the dApp

1. Go to: https://decentrachain.preview.emergentagent.com
2. Click "Connect MetaMask Wallet"
3. Make sure MetaMask is on "Hardhat Local" network
4. Approve the connection
5. Register as Producer or Buyer
6. Start using the dApp!

**⚠️ Limitations:**
- Hardhat node must stay running
- Data is lost when you stop the node
- Network resets on restart

---

## Path B: Full Setup with Ganache (Recommended)

This is the complete, production-ready setup.

### Step 1: Install Ganache

1. Download from: https://trufflesuite.com/ganache/
2. Install on your local computer
3. Launch Ganache
4. Click "Quickstart" to create workspace
5. Verify it's running on port 7545

### Step 2: Add Ganache Network to MetaMask

1. Open MetaMask extension
2. Click network dropdown (top left)
3. Click "Add Network" → "Add a network manually"
4. Enter these details:
   ```
   Network Name: Ganache Local
   RPC URL: http://127.0.0.1:7545
   Chain ID: 1337
   Currency Symbol: ETH
   ```
5. Click "Save"
6. Switch to "Ganache Local" network

### Step 3: Import Accounts from Ganache

1. In Ganache, you'll see 10 accounts, each with 100 ETH
2. Click the key icon next to any account to reveal private key
3. In MetaMask:
   - Account menu → Import Account
   - Select "Private Key"
   - Paste the private key
   - Click "Import"
4. **Import at least 2 accounts** (one for Producer, one for Buyer)

### Step 4: Deploy Contract to Ganache

```bash
cd /app
yarn deploy
```

You should see:
```
✅ Deploying SupplyChainMarketplace contract...
✅ SupplyChainMarketplace deployed to: 0x...
✅ Contract info saved
```

### Step 5: Restart Frontend

```bash
sudo supervisorctl restart frontend
```

### Step 6: Use the dApp

1. Go to: https://decentrachain.preview.emergentagent.com
2. Make sure MetaMask is on "Ganache Local" network (Chain ID: 1337)
3. Click "Connect MetaMask Wallet"
4. Approve the connection
5. Choose your role (Producer/Buyer)
6. Register and start using!

**✅ Benefits:**
- Persistent blockchain (data survives restarts if configured)
- GUI to view transactions and accounts
- More realistic testing environment
- Can configure gas prices, mining times, etc.

---

## Common Issues & Solutions

### Issue: "Network Error" or "Cannot connect"

**Solution:**
- Make sure your blockchain (Hardhat node OR Ganache) is running
- Verify MetaMask is on the correct network
- Check Chain ID matches (31337 for Hardhat, 1337 for Ganache)

### Issue: "contract.registerUser is not a function"

**Solution:**
- Contract not deployed or ABI not loaded
- Check `/app/frontend/src/contractInfo.json` has valid address and ABI
- Redeploy: `yarn deploy` (Ganache) or `yarn hardhat run scripts/deploy.js --network localhost` (Hardhat)
- Restart frontend: `sudo supervisorctl restart frontend`

### Issue: "Nonce too high" in MetaMask

**Solution:**
- In MetaMask: Settings → Advanced → "Clear activity tab data"
- Or: Settings → Advanced → "Reset Account"

### Issue: Transaction fails

**Solution:**
- Check you have enough ETH in your account
- Make sure you're on the correct network
- If using Hardhat, ensure the node is still running

### Issue: MetaMask not detecting network change

**Solution:**
- Close and reopen MetaMask
- Refresh the dApp page
- Check you're connected to the right network manually

---

## Testing Full Flow

Once setup is complete:

### Test as Producer

1. Connect with Account 1
2. Register as "Producer"
3. Add product: "Apples", 0.01 ETH, 100 units, "New York"
4. Check product appears in dashboard

### Test as Buyer

1. Open in incognito window OR different browser
2. Connect with Account 2
3. Register as "Buyer"
4. See the product listed
5. Purchase 5 units
6. Check balance decreased

### Verify Transaction

- Producer's balance should increase by ~0.05 ETH
- Product quantity should show 95 (decreased from 100)
- Both wallets show transaction history in MetaMask

---

## Quick Reference

### Hardhat Network
- **RPC:** http://127.0.0.1:8545
- **Chain ID:** 31337
- **Command:** `yarn node` (must stay running)
- **Deploy:** `yarn hardhat run scripts/deploy.js --network localhost`

### Ganache Network
- **RPC:** http://127.0.0.1:7545
- **Chain ID:** 1337
- **GUI:** Ganache application
- **Deploy:** `yarn deploy`

### Test Account (Hardhat)
- **Address:** 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
- **Private Key:** 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
- **Balance:** 10,000 ETH

---

## Need Help?

1. Check console errors in browser (F12 → Console)
2. Verify network in MetaMask matches your blockchain
3. Ensure contractInfo.json has valid address
4. Restart frontend if needed
5. Check blockchain (Hardhat/Ganache) is running

**Current Contract Address:** Check `/app/frontend/src/contractInfo.json`

**Deployment Status:** ✅ Contract deployed to Hardhat network
