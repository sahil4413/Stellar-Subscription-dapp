import {
  requestAccess,
  getPublicKey,
  signTransaction,
  isConnected
} from "@stellar/freighter-api";

// ============================================
// FREIGHTER WALLET CONNECTOR CODE
// ============================================

/**
 * STEP 1: REQUEST CONNECTION
 * This triggers the Freighter Chrome extension popup
 * User sees: "Do you want to allow this dApp to access Freighter?"
 */
export async function connectFreighter() {
  try {
    // POPUP #1: "Allow access to Freighter?"
    await requestAccess();

    // Get the user's public address
    const publicKey = await getPublicKey();

    if (!publicKey) {
      throw new Error('Failed to get public key from Freighter');
    }

    console.log('Connected to Freighter with:', publicKey);
    return publicKey;
  } catch (error) {
    console.error('Freighter connection failed:', error);
    throw new Error(`Failed to connect: ${error.message}`);
  }
}

/**
 * STEP 2: SIGN TRANSACTION
 * This triggers the Freighter Chrome extension popup
 * User sees: "Sign this transaction?" with full transaction details
 */
export async function signWithFreighter(transactionXDR, networkPassphrase) {
  try {
    // POPUP #2: "Sign this transaction?"
    const signedXDR = await signTransaction(transactionXDR, {
      networkPassphrase: networkPassphrase,
    });

    console.log('Transaction signed successfully');
    return signedXDR;
  } catch (error) {
    console.error('Transaction signing failed:', error);
    throw new Error(`Failed to sign: ${error.message}`);
  }
}

/**
 * STEP 3: CHECK CONNECTION STATUS
 * Verifies if Freighter is installed and connected
 */
export async function checkFreighterStatus() {
  try {
    const connected = await isConnected();
    return connected;
  } catch (error) {
    return false;
  }
}

// ============================================
// COMPLETE USER FLOW EXAMPLE
// ============================================

/**
 * FLOW 1: USER CLICKS "CONNECT WALLET"
 */
async function userClicksConnectButton() {
  // Step 1: Request access
  const publicKey = await connectFreighter();
  // ↑ FREIGHTER POPUP APPEARS

  // Step 2: Store in app
  localStorage.setItem('userAddress', publicKey);

  // Step 3: Fetch account info
  const accountInfo = await fetchAccountFromNetwork(publicKey);

  // Step 4: Show UI
  displayConnectedWallet(publicKey, accountInfo);
}

/**
 * FLOW 2: USER CLICKS "SUBSCRIBE"
 */
async function userClicksSubscribeButton(publicKey, accountInfo) {
  // Step 1: Build transaction
  const transactionXDR = buildSubscribeTransaction(publicKey, accountInfo);

  // Step 2: Sign transaction
  const signedXDR = await signWithFreighter(
    transactionXDR,
    'Test SDF Network ; September 2015'
  );
  // ↑ FREIGHTER POPUP APPEARS

  // Step 3: Send to network
  const txHash = await submitTransaction(signedXDR);

  // Step 4: Show success
  displaySuccessMessage(txHash);
}

// ============================================
// COMPLETE INTEGRATION IN FRONTEND
// ============================================

// In WalletConnect.jsx
function handleConnectWallet() {
  // User clicks button
  // App calls connectFreighter()
  // Freighter popup: "Allow access?" 
  // User clicks "Approve"
  // App receives public key
  // UI updates to show connected wallet
}

// In SubscribeButton.jsx
function handleSubscribe() {
  // User clicks button
  // App builds transaction
  // App calls signWithFreighter()
  // Freighter popup: "Sign transaction?"
  // User clicks "Sign"
  // App receives signed XDR
  // App sends to blockchain
  // UI shows success/error
}

// ============================================
// WHAT EACH POPUP SHOWS
// ============================================

/*

POPUP #1 - REQUEST ACCESS
┌─────────────────────────────────────┐
│         Freighter Wallet            │
├─────────────────────────────────────┤
│                                     │
│  "Allow localhost:5173 to access    │
│   Freighter?"                       │
│                                     │
│  This app will be able to:          │
│  • View your public address         │
│  • Request transaction signatures   │
│                                     │
│  [Cancel]           [Approve]       │
│                                     │
└─────────────────────────────────────┘

POPUP #2 - SIGN TRANSACTION
┌─────────────────────────────────────┐
│         Freighter Wallet            │
├─────────────────────────────────────┤
│                                     │
│  "Confirm Transaction"              │
│                                     │
│  From: GABC...XYZ                   │
│  To Contract: CABC...XYZ            │
│  Method: subscribe                  │
│  Fee: 100 stroops                   │
│  Network: Test SDF Network          │
│                                     │
│  [Cancel]           [Sign]          │
│                                     │
└─────────────────────────────────────┘

*/

// ============================================
// ERROR HANDLING
// ============================================

/**
 * Common errors and how to handle them
 */

// Error 1: User rejects access request
try {
  await requestAccess();
} catch (error) {
  // User clicked "Cancel" on popup
  console.log('User denied access');
}

// Error 2: User rejects transaction signature
try {
  const signed = await signTransaction(xdr, options);
} catch (error) {
  // User clicked "Cancel" on transaction popup
  console.log('User rejected transaction');
}

// Error 3: Freighter not installed
try {
  const connected = await isConnected();
  if (!connected) {
    throw new Error('Freighter not available');
  }
} catch (error) {
  console.log('Install Freighter extension');
}

// ============================================
// STATE MANAGEMENT
// ============================================

/**
 * How the app tracks the user's connection state
 */

// Initial state
const [wallet, setWallet] = useState(null);
const [loading, setLoading] = useState(false);
const [error, setError] = useState('');

// When user clicks "Connect Wallet"
async function connect() {
  setLoading(true); // Show spinner
  try {
    const publicKey = await connectFreighter();
    setWallet({ publicKey });
    setError(''); // Clear errors
  } catch (err) {
    setError(err.message); // Show error
  }
  setLoading(false); // Hide spinner
}

// When user clicks "Disconnect"
function disconnect() {
  setWallet(null);
  localStorage.removeItem('userAddress');
}

// Conditional rendering
if (!wallet) {
  return <button onClick={connect}>Connect Wallet</button>;
} else {
  return (
    <div>
      <p>Connected: {wallet.publicKey}</p>
      <button onClick={disconnect}>Disconnect</button>
    </div>
  );
}

// ============================================
// PRODUCTION CHECKLIST
// ============================================

/*

Before going live, ensure:

✅ @stellar/freighter-api installed
✅ requestAccess() called before any other API
✅ Error handling for all API calls
✅ User consent shown before transactions
✅ Network passphrase matches environment
✅ Transaction details displayed to user
✅ Loading states during async operations
✅ Success/error messages after transactions
✅ Sequence number refresh before each tx
✅ Proper cleanup on disconnect

*/

export default {
  connectFreighter,
  signWithFreighter,
  checkFreighterStatus,
};
