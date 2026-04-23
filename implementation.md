# Stellar Subscription dApp - Implementation Guide

Complete step-by-step guide to build, deploy, and run the Stellar Subscription platform.

---

## 📋 Prerequisites

Before starting, ensure you have:

- **Node.js** 16+ ([Download](https://nodejs.org/))
- **Rust** ([Install](https://www.rust-lang.org/tools/install))
- **Soroban CLI** ([Install Guide](https://soroban.stellar.org/docs/learn/setup))
- **Freighter Wallet** extension for Chrome
- **Git** (optional)

### Verify Installations

```bash
node --version
rustc --version
soroban --version
cargo --version
```

---

## 🔧 Step 1: Setup Soroban Environment

### 1.1 Add Wasm Target

The Soroban contract needs to compile to WebAssembly:

```bash
rustup target add wasm32-unknown-unknown
```

### 1.2 Configure Soroban CLI for Testnet

```bash
soroban config network add --global testnet \
  --rpc-url https://soroban-testnet.stellar.org \
  --network-passphrase "Test SDF Network ; September 2015"
```

Verify the network is configured:

```bash
soroban config network list
```

---

## 🏗️ Step 2: Build the Smart Contract

### 2.1 Navigate to Contract Directory

```bash
cd contract
```

### 2.2 Build the Contract

This compiles the Rust code to WebAssembly:

```bash
cargo build --target wasm32-unknown-unknown --release
```

**Expected output:** The compiled `.wasm` file in `target/wasm32-unknown-unknown/release/stellar_subscription.wasm`

### 2.3 Verify Build

```bash
ls -lh target/wasm32-unknown-unknown/release/*.wasm
```

---

## 🚀 Step 3: Deploy the Smart Contract

### 3.1 Create a Testnet Account (if needed)

Generate a new keypair:

```bash
soroban keys generate --global myaccount
```

Get your public key:

```bash
soroban keys address myaccount
```

**Fund your account:** Go to https://soroban-testnet.stellar.org/faucet and paste your public key.

### 3.2 Deploy the Contract

Deploy to the Stellar testnet:

```bash
soroban contract deploy \
  --wasm target/wasm32-unknown-unknown/release/stellar_subscription.wasm \
  --source myaccount \
  --network testnet
```

**Expected output:** A contract ID (starts with `C`)

Example: `CBPBG3DLCKKDQQZPVQE5EJGVSDL2H3EFQJRH42GDVEWVZLWHM5XTPTK`

### 3.3 Save Your Contract ID

Copy the contract ID and save it. You'll use it in the next step.

---

## 🎨 Step 4: Setup Frontend

### 4.1 Navigate to Frontend Directory

```bash
cd ../frontend
```

### 4.2 Update Contract Configuration

Open `frontend/src/config.js` and replace `YOUR_CONTRACT_ID_HERE` with your deployed contract ID:

```javascript
export const CONTRACT_ID = 'CBPBG3DLCKKDQQZPVQE5EJGVSDL2H3EFQJRH42GDVEWVZLWHM5XTPTK';
```

### 4.3 Install Dependencies

```bash
npm install
```

This installs all required packages:
- React
- Stellar SDK
- Tailwind CSS
- Vite

---

## 🔌 Step 5: Setup Freighter Wallet

### 5.1 Install Freighter Extension

1. Go to [Chrome Web Store](https://chrome.google.com/webstore)
2. Search for "Freighter Wallet"
3. Click "Add to Chrome"

### 5.2 Create or Import a Wallet

1. Open the Freighter extension
2. Create a new wallet or import your seed phrase
3. Make sure you're on the **Testnet** network in Freighter settings

### 5.3 Fund Your Wallet

1. Get your public key from Freighter
2. Go to https://soroban-testnet.stellar.org/faucet
3. Paste your public key and fund your account

---

## 🏃 Step 6: Run the Frontend Locally

### 6.1 Start Development Server

```bash
npm run dev
```

**Expected output:**
```
VITE v4.3.0  ready in XX ms

➜  Local:   http://localhost:5173/
➜  Press q to quit
```

### 6.2 Open in Browser

Open http://localhost:5173/ in your browser.

---

## 💻 Step 7: Test the Application

### 7.1 Connect Wallet

1. Click "Connect Wallet"
2. Approve the connection request in Freighter
3. You should see your wallet address displayed

### 7.2 Subscribe

1. Click "Subscribe (30 Days)"
2. Approve the transaction in Freighter
3. Wait for the transaction to confirm (~10 seconds)
4. Your subscription status should show "Active ✓"

### 7.3 Check Status

- The status card shows:
  - Your subscription status (Active/Expired)
  - When you subscribed
  - When your subscription expires
  - Your wallet address

### 7.4 Refresh Status

- Click "Refresh" in the status card to update information
- After 30 days, your subscription will show as "Expired"

---

## 🧪 Testing Scenarios

### Test 1: First-Time Subscribe

1. Connect wallet
2. Status should show "No Active Subscription"
3. Click Subscribe
4. Status updates to "Active ✓"

### Test 2: View Subscription Details

1. After subscribing, check the status card
2. Verify the subscription date and expiration date
3. Click Refresh to re-fetch from the blockchain

### Test 3: Multiple Wallets

1. Switch to a different wallet in Freighter
2. Connect with the new wallet
3. New wallet should show "No Active Subscription"
4. Subscribe and verify

---

## 📁 Project Structure

```
stellar-subscription/
├── contract/
│   ├── src/
│   │   └── lib.rs              # Smart contract code
│   ├── Cargo.toml              # Rust dependencies
│   └── target/                 # Compiled artifacts
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── WalletConnect.jsx      # Wallet connection UI
│   │   │   ├── SubscribeButton.jsx    # Subscribe action
│   │   │   └── StatusCard.jsx         # Status display
│   │   ├── utils/
│   │   │   ├── contract.js           # Contract interactions
│   │   │   └── freighter.js          # Wallet utilities
│   │   ├── App.jsx              # Main app component
│   │   ├── main.jsx             # React entry point
│   │   ├── index.css            # Tailwind styles
│   │   └── config.js            # Configuration
│   ├── index.html
│   ├── package.json             # Node dependencies
│   ├── vite.config.js           # Vite configuration
│   ├── tailwind.config.js       # Tailwind configuration
│   └── postcss.config.js        # PostCSS configuration
│
└── implementation.md            # This file
```

---

## 🔍 Troubleshooting

### Issue: "Freighter wallet not detected"

**Solution:**
- Install the Freighter extension
- Make sure it's enabled in Chrome Extensions
- Refresh the page

### Issue: "Failed to call contract function"

**Solution:**
- Verify your contract ID is correct in `config.js`
- Make sure the contract is deployed to the testnet
- Check that your RPC URL is correct

### Issue: "Contract not found"

**Solution:**
- Double-check the contract ID
- Verify you deployed to the testnet (not mainnet)
- Ensure the wasm file was compiled successfully

### Issue: "Transaction failed"

**Solution:**
- Check your wallet has enough XLM (minimum 1-2 XLM)
- Ensure you're on the testnet in Freighter
- Try refreshing the page

### Issue: "npm install fails"

**Solution:**
```bash
rm -rf node_modules package-lock.json
npm install --force
```

---

## 📝 Contract Functions Reference

### `subscribe(user: Address)`

Subscribe a user. Records the current timestamp in the contract.

```javascript
await subscribeUser(userAddress, account);
```

### `is_active(user: Address) -> bool`

Check if a user's subscription is active (within 30 days).

```javascript
const active = await isSubscriptionActive(userAddress);
```

### `get_subscription(user: Address) -> u64`

Get the subscription timestamp (0 if never subscribed).

```javascript
const timestamp = await getSubscriptionTimestamp(userAddress);
```

### `get_active_count() -> u32`

Get the total number of currently active subscriptions.

```javascript
const count = await getActiveSubscriptionCount();
```

### `get_total_subscriptions() -> u32`

Get the total number of all subscriptions ever made.

```javascript
const total = await getTotalSubscriptions();
```

---

## 🎓 Learning Resources

- **Soroban Documentation:** https://soroban.stellar.org/docs
- **Stellar Documentation:** https://developers.stellar.org
- **Freighter Docs:** https://freighter.app/
- **React Docs:** https://react.dev
- **Tailwind CSS:** https://tailwindcss.com

---

## 🚀 Next Steps & Enhancements

After getting the basic dApp working, consider:

1. **Payment Integration** - Connect XLM payments before subscription
2. **Recurring Payments** - Implement auto-renewal logic
3. **Multiple Tiers** - Add different subscription levels
4. **Admin Dashboard** - View all subscriptions and analytics
5. **Notifications** - Alert users before expiration
6. **Mainnet Deployment** - Deploy to production Stellar network

---

## ❓ FAQ

**Q: How long does deployment take?**
A: Usually 30-60 seconds for contract deployment.

**Q: Can I use this on mainnet?**
A: Yes! Change `STELLAR_NETWORK` in `config.js` to use mainnet RPC URL and passphrase.

**Q: How do I update the contract?**
A: Deploy a new version with `soroban contract deploy` and update the contract ID in `config.js`.

**Q: Is there a gas fee?**
A: Yes, minimal fees in XLM. Your wallet balance must be sufficient.

**Q: Can I subscribe multiple times?**
A: Yes, subscribing again will update your timestamp to the current time.

---

## 📞 Support

For issues or questions:

1. Check this troubleshooting section
2. Review the Soroban documentation
3. Check the browser console for error messages
4. Join the Stellar Discord community

---

**Happy hacking! 🚀**
