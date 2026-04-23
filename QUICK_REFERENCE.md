# ⚡ Freighter Integration Quick Reference

Quick lookup guide for developers using Freighter API.

---

## 🔗 API Methods

### Import
```javascript
import {
  requestAccess,      // Request permission to use Freighter
  getPublicKey,       // Get user's public key
  signTransaction,    // Sign a transaction XDR
  isConnected         // Check if Freighter is available
} from "@stellar/freighter-api";
```

### requestAccess()
**Purpose:** Request user permission to access Freighter

**Usage:**
```javascript
await requestAccess();
```

**When:** Called once per session, first thing after user clicks connect

**Popup:** Shows "Allow access?" prompt

**Returns:** Nothing (void)

**Error:** Throws error if user clicks "Cancel"

---

### getPublicKey()
**Purpose:** Get the user's public address (G...)

**Usage:**
```javascript
const publicKey = await getPublicKey();
// Example: "GBJC...XYZ"
```

**When:** After requestAccess() is successful

**Returns:** String with public key

**Error:** Throws error if not authorized

---

### signTransaction(xdr, options)
**Purpose:** Sign a transaction and return signed XDR

**Usage:**
```javascript
const signedXDR = await signTransaction(transactionXDR, {
  networkPassphrase: 'Test SDF Network ; September 2015'
});
```

**When:** When user needs to sign a transaction (subscribe, payment, etc.)

**Popup:** Shows transaction details with "Sign" button

**Returns:** Signed XDR string

**Error:** Throws error if user clicks "Cancel"

---

### isConnected()
**Purpose:** Check if Freighter is installed and user authorized

**Usage:**
```javascript
const available = await isConnected();
// Returns: true or false
```

**When:** On app load to check if Freighter is available

**Returns:** Boolean

**Error:** Never throws, returns false if Freighter not available

---

## 🎨 Components Using Freighter

### WalletConnect.jsx
```javascript
// Handles:
- Checking if Freighter is available
- Calling requestAccess()
- Displaying connected address
- Disconnect functionality

// Popups:
1. "Allow access?" (on Connect)
```

### SubscribeButton.jsx
```javascript
// Handles:
- Building transaction
- Calling signTransaction()
- Sending to blockchain

// Popups:
1. "Sign transaction?" (on Subscribe)
```

### StatusCard.jsx
```javascript
// Handles:
- Fetching subscription status (read-only, no popup)
- Displaying results
```

---

## 🔄 Complete Flow

### Connect Flow
```
Click "Connect Wallet"
    ↓
await requestAccess()
    ↓
[POPUP 1: "Allow access?"]
    ↓
User clicks "Approve"
    ↓
await getPublicKey()
    ↓
App has: publicKey, accountId, sequence
    ↓
UI shows: Connected ✓
```

### Subscribe Flow
```
Click "Subscribe (30 Days)"
    ↓
Build transaction XDR
    ↓
await signTransaction(xdr, options)
    ↓
[POPUP 2: "Sign transaction?"]
    ↓
User clicks "Sign"
    ↓
Signed XDR returned
    ↓
Send to blockchain
    ↓
UI shows: Subscription successful ✓
```

---

## 📝 Configuration

### config.js - Network Settings
```javascript
export const STELLAR_NETWORK = {
  network: 'testnet',
  networkPassphrase: 'Test SDF Network ; September 2015',
  rpcUrl: 'https://soroban-testnet.stellar.org',
};
```

### For Mainnet (Production)
```javascript
export const STELLAR_NETWORK = {
  network: 'public',
  networkPassphrase: 'Public Global Stellar Network ; September 2015',
  rpcUrl: 'https://soroban-mainnet.stellar.org',
};
```

---

## 🛠️ Utility Functions

### From freighter.js
```javascript
export async function isFreighterAvailable()
// Check if Freighter is ready

export async function connectFreighter()
// Full connection flow: requestAccess + getPublicKey + fetch account

export async function getAccountInfo(publicKey)
// Get latest sequence number and balance

export async function signTransactionWithFreighter(transactionXDR)
// Sign a transaction with proper error handling
```

### From contract.js
```javascript
export async function sendTransaction(functionName, args, account)
// Build, prepare, sign, and send contract transaction

export async function subscribeUser(userAddress, account)
// Specific function to call subscribe() on contract

export async function isSubscriptionActive(userAddress)
// Read-only: check if user's subscription is active

export async function refreshAccountSequence(publicKey)
// Get latest sequence number before next transaction
```

---

## 🔐 Error Handling

### User Canceled Access
```javascript
try {
  await requestAccess();
} catch (error) {
  console.log('User canceled connection');
  // Show: "Please approve in Freighter to continue"
}
```

### User Canceled Transaction Signing
```javascript
try {
  const signed = await signTransaction(xdr, options);
} catch (error) {
  console.log('User canceled signing');
  // Show: "Transaction was canceled"
}
```

### Freighter Not Installed
```javascript
const available = await isConnected();
if (!available) {
  console.log('Install Freighter extension');
  // Show: "Please install Freighter wallet"
}
```

---

## 🧪 Testing Locally

### Quick Test in Console
```javascript
// 1. Check Freighter
import { isConnected } from "@stellar/freighter-api";
const available = await isConnected();
console.log('Freighter:', available);

// 2. Get public key (after connection)
const key = localStorage.getItem('userAddress');
console.log('My wallet:', key);

// 3. Check subscription
const active = await isSubscriptionActive(key);
console.log('Active subscription:', active);
```

---

## 📱 Supported Environments

| Browser | Freighter | Works |
|---------|-----------|-------|
| Chrome | Extension | ✅ Yes |
| Brave | Extension | ✅ Yes |
| Edge | Extension | ✅ Yes |
| Firefox | - | ❌ No |
| Safari | - | ❌ No |
| Mobile | - | ❌ No |

---

## 🚀 Deployment Checklist

Before deploying:

- ✅ Contract deployed and ID updated
- ✅ Network set to testnet/mainnet correctly
- ✅ Error handling for all Freighter calls
- ✅ Loading states during async operations
- ✅ User-friendly error messages
- ✅ Sequence number refresh implemented
- ✅ Tests passed on multiple wallets
- ✅ Console.log calls removed (or debug flag)
- ✅ Freighter popups working correctly
- ✅ Status updates after transactions

---

## 💡 Common Patterns

### Pattern 1: Connect on App Load
```javascript
useEffect(() => {
  checkFreighter();
}, []);

async function checkFreighter() {
  const available = await isConnected();
  setFreighterReady(available);
}
```

### Pattern 2: Refresh After Transaction
```javascript
async function handleSubscribe() {
  // ... subscribe ...
  // After success:
  setRefreshTrigger(prev => prev + 1);
}

useEffect(() => {
  fetchStatus();
}, [refreshTrigger]);
```

### Pattern 3: Error Recovery
```javascript
try {
  // Attempt operation
} catch (error) {
  setError(error.message);
  // User can retry
}
```

---

## 📚 Resources

- [Freighter Wallet](https://freighter.app/)
- [Freighter GitHub](https://github.com/stellar/freighter)
- [Stellar SDK](https://developers.stellar.org)
- [Soroban Docs](https://soroban.stellar.org)

---

## 🔗 Related Files

- `freighter.js` - All Freighter API calls
- `contract.js` - Smart contract interaction
- `config.js` - Network configuration
- `FREIGHTER_INTEGRATION_SUMMARY.md` - Full integration guide
- `FREIGHTER_TESTING.md` - Testing procedures

---

**Quick reference complete! For more details, see the full integration guide. 📖**
