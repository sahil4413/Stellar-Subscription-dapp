# Freighter Wallet Integration Guide

Complete guide to setting up and using Freighter wallet with the Stellar Subscription dApp.

---

## 🔧 Installation & Setup

### Step 1: Install Freighter Extension

1. Open [Chrome Web Store](https://chrome.google.com/webstore)
2. Search for **"Freighter Wallet"** (by Stellar)
3. Click "Add to Chrome"
4. Confirm the installation

### Step 2: Create or Import Wallet

1. Click the Freighter icon in Chrome toolbar
2. Click "Create" to create a new wallet or "Import" to import existing
3. **Important:** Save your seed phrase in a safe place (never share it!)
4. Set a strong password

### Step 3: Switch to Testnet

1. Open Freighter
2. Click the network dropdown (usually shows "Public Network")
3. Select **"Testnet"**
4. You should see "Test SDF Network" selected

### Step 4: Fund Your Testnet Wallet

1. Get your public key from Freighter (top of the extension)
2. Go to [Testnet Faucet](https://soroban-testnet.stellar.org/faucet)
3. Paste your public key
4. Click "Fund"
5. Wait for confirmation (~30 seconds)

---

## 📦 Install Dependencies

The project uses the official **@stellar/freighter-api** package:

```bash
cd frontend
npm install
```

This installs:
- `@stellar/freighter-api` - Official Stellar Freighter API
- `stellar-sdk` - Stellar SDK for blockchain interaction
- `react` & `react-dom` - UI framework
- `tailwindcss` - Styling

---

## 🎯 How the Integration Works

### 1. **Request Access** (Connection)

```javascript
import { requestAccess, getPublicKey } from "@stellar/freighter-api";

// This triggers the Freighter popup
await requestAccess();
const publicKey = await getPublicKey();
```

**What happens:**
- Browser shows "Allow dApp to access Freighter" popup
- User clicks "Approve"
- App gets the user's public key

### 2. **Sign Transaction** (Subscription)

```javascript
import { signTransaction } from "@stellar/freighter-api";

// This triggers the Freighter transaction confirmation popup
const signedXDR = await signTransaction(transactionXDR, {
  networkPassphrase: 'Test SDF Network ; September 2015'
});
```

**What happens:**
- Browser shows transaction details popup
- User reviews and clicks "Sign"
- Freighter signs the transaction
- App sends it to the blockchain

---

## 🚀 Using the App

### Connect Wallet

1. Click "Connect Wallet" button
2. **Freighter popup appears** - Click "Approve"
3. You'll see your wallet address displayed

### Subscribe

1. Click "Subscribe (30 Days)" button
2. **Freighter popup appears** - Shows transaction details
3. Click "Sign" to approve
4. Wait for transaction to confirm (~10 seconds)
5. Status updates to "Active ✓"

### View Status

- **Status Card** shows:
  - Current subscription status
  - When you subscribed
  - When it expires
  - Your wallet address

---

## 🔐 Security Notes

### ✅ Safe to Use
- Freighter keeps your private key **in the extension only**
- The app never has access to your private key
- You always review and sign transactions manually
- Testnet funds have no real value

### ⚠️ Important
- Never share your seed phrase
- Never import your mainnet wallet into testnet
- Always verify transaction details before signing
- Use testnet only for testing

---

## 🛠️ Troubleshooting

### Issue: "Freighter not detected"

**Solution:**
```
1. Install the Freighter extension
2. Refresh the browser page
3. Make sure Freighter is enabled (check Chrome Extensions)
```

### Issue: "Transaction rejected" or "Access denied"

**Solution:**
```
1. Check Freighter is set to Testnet
2. Click "Approve" on the popup that appears
3. Try again
```

### Issue: "Failed to sign transaction"

**Solution:**
```
1. Make sure you have at least 1-2 XLM in your testnet wallet
2. Use the faucet to fund your account
3. Wait a few seconds after funding
4. Try again
```

### Issue: "Contract not found"

**Solution:**
```
1. Verify contract ID in frontend/src/config.js
2. Make sure it starts with 'C'
3. Check the contract is deployed to testnet
```

---

## 📝 Code Structure

### **freighter.js** - Wallet Integration

```javascript
// Check if Freighter is available
const available = await isFreighterAvailable();

// Connect wallet (triggers popup)
const wallet = await connectFreighter();

// Get account info
const accountInfo = await getAccountInfo(publicKey);

// Sign transaction (triggers popup)
const signed = await signTransactionWithFreighter(xdr);
```

### **contract.js** - Smart Contract Interaction

```javascript
// Subscribe user (requires signing)
await subscribeUser(userAddress, account);

// Check subscription status (read-only)
const active = await isSubscriptionActive(userAddress);

// Get subscription timestamp (read-only)
const timestamp = await getSubscriptionTimestamp(userAddress);
```

### **WalletConnect.jsx** - UI Component

```javascript
// Connects wallet when user clicks button
// Shows wallet address when connected
// Handles connection errors
```

### **SubscribeButton.jsx** - Subscribe UI

```javascript
// Triggers subscription when user clicks
// Refreshes account sequence (prevents errors)
// Signs transaction via Freighter
// Shows success/error messages
```

---

## 🔗 Useful Links

- [Freighter Wallet Docs](https://freighter.app/)
- [Freighter API Docs](https://github.com/stellar/freighter)
- [Stellar SDK Docs](https://developers.stellar.org)
- [Soroban Docs](https://soroban.stellar.org)

---

## ✨ Next Steps

1. **Install Freighter** from Chrome Web Store
2. **Run the app:** `npm run dev`
3. **Connect your wallet** - Click the button
4. **Subscribe** - Click "Subscribe (30 Days)"
5. **Check status** - View details on status card

---

**Happy hacking! 🚀**
