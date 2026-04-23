# 📊 Freighter Integration - Visual Flow Diagrams

Complete visual reference for the Freighter integration flow.

---

## 🔗 System Architecture

```
┌─────────────────────────────────────────────────────────┐
│         USER BROWSER (Your App)                         │
│  ┌───────────────────────────────────────────────────┐  │
│  │  React App                                        │  │
│  │  ┌─────────────────┬──────────────┬────────────┐ │  │
│  │  │WalletConnect    │Subscribe     │Status      │ │  │
│  │  │  Component      │  Component   │  Component │ │  │
│  │  └────────┬────────┴──────┬───────┴────┬───────┘ │  │
│  │           │               │            │         │  │
│  │           └───────┬───────┴────────────┘         │  │
│  │                   │                              │  │
│  │           ┌───────▼────────────┐                 │  │
│  │           │  freighter.js      │                 │  │
│  │           │  contract.js       │                 │  │
│  │           └───────┬────────────┘                 │  │
│  └───────────────────┼──────────────────────────────┘  │
└──────────────────────┼─────────────────────────────────┘
                       │
         ┌─────────────▼──────────────┐
         │  @stellar/freighter-api    │
         │  (NPM Package)             │
         │  ┌──────────────────────┐  │
         │  │ requestAccess()      │  │
         │  │ getPublicKey()       │  │
         │  │ signTransaction()    │  │
         │  │ isConnected()        │  │
         │  └──────────┬───────────┘  │
         └─────────────┼───────────────┘
                       │
         ┌─────────────▼──────────────────────┐
         │  Chrome Freighter Extension         │
         │  ┌────────────────────────────────┐ │
         │  │ POPUP WINDOWS                  │ │
         │  │ 1. "Allow access?" (Connection)
         │  │ 2. "Sign transaction?"(Subscribe)
         │  └────────────────────────────────┘ │
         │  ┌────────────────────────────────┐ │
         │  │ SECURE STORAGE                 │ │
         │  │ • Private key (encrypted)      │ │
         │  │ • User approvals               │ │
         │  └────────────────────────────────┘ │
         └──────────────┬─────────────────────┘
                        │
         ┌──────────────▼────────────────┐
         │  Stellar Soroban Network      │
         │  (Testnet)                    │
         │  ┌────────────────────────┐   │
         │  │  Smart Contract        │   │
         │  │  subscribe()           │   │
         │  │  is_active()           │   │
         │  │  get_subscription()    │   │
         │  └────────────────────────┘   │
         └───────────────────────────────┘
```

---

## 📱 Connection Flow

```
START: User clicks "Connect Wallet"
│
├─ App calls: requestAccess()
│             (from @stellar/freighter-api)
│
├─ [POPUP #1 APPEARS]
│  ┌──────────────────────────────────────┐
│  │  "Allow localhost:5173 to access      │
│  │  your Freighter Wallet?"              │
│  │                                       │
│  │  This app will be able to:            │
│  │  • View your public address           │
│  │  • Request transaction signatures     │
│  │                                       │
│  │  [CANCEL]              [APPROVE]      │
│  └──────────────────────────────────────┘
│
├─ User clicks: [APPROVE]
│
├─ App calls: getPublicKey()
│
├─ App receives: "GABC1234567890XYZABC1234567890XYZ"
│
├─ App fetches account info from network
│
├─ UI UPDATES: "Connected ✓"
│              Shows: GABC...XYZ
│              Shows "Disconnect" button
│
END: Connection successful!
```

---

## 💳 Subscription Flow

```
START: User clicks "Subscribe (30 Days)"
│
├─ App builds transaction
│  • Function: "subscribe"
│  • User: GABC...XYZ
│
├─ App refreshes sequence number
│  (prevents "sequence too low" error)
│
├─ App calls: signTransaction(xdr, options)
│             (from @stellar/freighter-api)
│
├─ [POPUP #2 APPEARS]
│  ┌──────────────────────────────────────┐
│  │  "Confirm Transaction"                │
│  │                                       │
│  │  From: GABC...XYZ                    │
│  │  To Contract: CABC...XYZ             │
│  │  Method: subscribe                   │
│  │  Fee: 100 stroops                    │
│  │  Network: Test SDF Network           │
│  │  Timeout: 300 seconds                │
│  │                                       │
│  │  [CANCEL]              [SIGN]        │
│  └──────────────────────────────────────┘
│
├─ User clicks: [SIGN]
│
├─ Freighter signs XDR with private key
│  (private key NEVER leaves extension!)
│
├─ App receives signed transaction
│
├─ App sends to Stellar network
│  (via soroban-testnet.stellar.org)
│
├─ Contract executes subscribe()
│  → Records user address
│  → Records current timestamp
│  → Stores in Map<Address, Timestamp>
│
├─ Transaction confirmed (~10 seconds)
│
├─ App fetches subscription status
│
├─ UI UPDATES: "Active ✓"
│              "Subscribed On: April 23, 2026"
│              "Expires On: May 23, 2026"
│
END: Subscription successful!
```

---

## 🔄 Status Check Flow (No Popup)

```
START: User clicks "Refresh" or component mounts
│
├─ App calls: isSubscriptionActive(userAddress)
│             (read-only, no signature needed!)
│
├─ App calls contract via RPC
│  • Query: is_active(GABC...XYZ)
│  • Returns: true or false
│
├─ App calls: getSubscriptionTimestamp(userAddress)
│             (read-only, no signature needed!)
│
├─ App calls contract via RPC
│  • Query: get_subscription(GABC...XYZ)
│  • Returns: Unix timestamp (seconds)
│
├─ App calculates expiration
│  timestamp + (30 * 24 * 60 * 60) seconds
│
├─ UI UPDATES with:
│  • Current status (Active or Expired)
│  • Subscription date (formatted)
│  • Expiration date (formatted)
│  • Wallet address
│
END: Status display complete!
```

---

## 🔐 Security Flow

```
USER INPUTS PASSWORD
     │
     ▼
Freighter Extension (Chrome)
     │
     ├─ Decrypt private key
     │
     ├─ Store in memory (during session only)
     │
     ├─ User approves transaction
     │
     ├─ Sign XDR with private key
     │     (Signature proves ownership)
     │
     ├─ Return signed XDR
     │     (Does NOT include private key!)
     │
     └─ Erase private key from memory
         (after signing)
          │
          ▼
     App receives signed XDR
          │
          ├─ Send to Stellar network
          │
          └─ Contract verifies signature
               (confirms transaction came from user)
```

---

## 📈 Component State Machine

```
INITIAL STATE
     │
     ├─ walletAddress: null
     ├─ loading: false
     └─ error: null
     │
     ▼
[USER CLICKS "CONNECT WALLET"]
     │
     ├─ Set loading: true
     │
     ├─ Call connectFreighter()
     │
     ├─ [POPUP #1: Approve?]
     │
     └─ If approved:
        │
        ├─ Set walletAddress: "GABC..."
        ├─ Set loading: false
        ├─ Clear error
        │
        └─ CONNECTED STATE
              │
              ├─ walletAddress: "GABC..."
              ├─ Show "Disconnect" button
              ├─ Show "Subscribe" button
              └─ Fetch status from contract
                  │
                  ▼
              STATUS DISPLAY
                  │
                  ├─ Status: "Active ✓"
                  ├─ Dates displayed
                  └─ "Refresh" button available
                  │
                  ▼
          [USER CLICKS "SUBSCRIBE"]
                  │
                  ├─ Set loading: true
                  │
                  ├─ Build transaction
                  │
                  ├─ Call signTransaction()
                  │
                  ├─ [POPUP #2: Sign?]
                  │
                  └─ If signed:
                     │
                     ├─ Send to network
                     ├─ Wait for confirmation
                     ├─ Set success: true
                     ├─ Set loading: false
                     │
                     └─ SUBSCRIBED STATE
                        │
                        ├─ Show "Subscription successful!"
                        ├─ Update status to "Active ✓"
                        └─ Show expiration date
```

---

## 🎯 Data Flow Through App

```
Freighter Extension
     │
     ├─ publicKey: "GABC1234..."
     │
     ▼
config.js
     │
     ├─ CONTRACT_ID: "CABC1234..."
     ├─ STELLAR_NETWORK
     │
     ▼
freighter.js
     │
     ├─ connectFreighter()
     ├─ getAccountInfo()
     ├─ signTransactionWithFreighter()
     │
     ▼
WalletConnect Component
     │
     ├─ wallet: { publicKey, accountId, sequence }
     │
     ▼
contract.js
     │
     ├─ subscribeUser()
     ├─ isSubscriptionActive()
     ├─ getSubscriptionTimestamp()
     │
     ▼
SubscribeButton Component
     │
     ├─ Shows loading state
     ├─ Displays success/error
     │
     ▼
StatusCard Component
     │
     ├─ Displays:
     │  ├─ Active status
     │  ├─ Subscription date
     │  ├─ Expiration date
     │  └─ Wallet address
     │
     ▼
Stellar Network
     │
     └─ Smart Contract Storage
        └─ Map<Address, Timestamp>
```

---

## ⚠️ Error Handling Paths

```
USER CLICKS CONNECT
     │
     ├─ Freighter not installed?
     │  └─ Error: "Freighter not detected"
     │
     ├─ User clicks "Cancel"?
     │  └─ Error: "User denied access"
     │
     ├─ Network error?
     │  └─ Error: "Failed to connect"
     │
     └─ Success!
        └─ Display wallet
```

```
USER CLICKS SUBSCRIBE
     │
     ├─ User clicks "Cancel"?
     │  └─ Error: "User rejected transaction"
     │
     ├─ Insufficient XLM?
     │  └─ Error: "Insufficient balance"
     │
     ├─ Contract not found?
     │  └─ Error: "Contract not found"
     │
     ├─ Network error?
     │  └─ Error: "Failed to send transaction"
     │
     └─ Success!
        └─ Display "Subscription successful! ✓"
```

---

## 📊 API Call Timeline

```
Timeline: T=0 to T=15 seconds

T=0s    User clicks "Connect Wallet"
        requestAccess() called
        
T=0s    [POPUP #1: "Allow access?"]
        
T=2s    User approves
        
T=3s    getPublicKey() called
        
T=4s    Result: "GABC..."
        
T=4s    getAccount() called to Stellar network
        
T=5s    Result: accountId, sequence
        
T=5s    UI updates to show connected wallet
        
T=6s    User clicks "Subscribe (30 Days)"
        
T=6s    Transaction built
        
T=7s    signTransaction() called
        
T=7s    [POPUP #2: "Sign transaction?"]
        
T=9s    User signs
        
T=10s   Signed XDR returned
        
T=10s   sendTransaction() sends to network
        
T=10s   Network confirms (usually)
        
T=12s   fetchSubscriptionStatus() called
        
T=13s   Result: active=true, timestamp=...
        
T=15s   UI updates: "Active ✓"
```

---

## 🔑 Key Data Structures

### Account Object
```javascript
{
  publicKey: "GABC1234567890XYZABC1234567890XYZ",
  accountId: "GABC1234567890XYZABC1234567890XYZ",
  sequence: "123456"  // String for big numbers
}
```

### Subscription Data (On Blockchain)
```rust
Map<Address, u64>  // Map of Address → Timestamp

Example:
{
  "GABC1234...": 1713866400,  // Timestamp when subscribed
  "GXYZ5678...": 1713780000,  // Different user
}
```

### Contract Call
```javascript
{
  contract: "CABC1234...",  // Contract address
  method: "subscribe",       // Function to call
  args: [userAddress],       // Arguments
  fee: 100,                  // stroops
  timeout: 300               // seconds
}
```

---

**Visual guides complete! Reference these diagrams while implementing. 📊**
