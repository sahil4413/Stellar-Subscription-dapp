# 🧪 Freighter Integration Testing Guide

Complete guide to test and verify the Freighter wallet integration.

---

## 📋 Pre-Test Checklist

Before testing, ensure:

- ✅ Freighter extension installed in Chrome
- ✅ Freighter set to **Testnet** (not Public Network)
- ✅ Freighter wallet funded with testnet XLM
- ✅ Contract deployed and contract ID updated in `config.js`
- ✅ `npm install` completed
- ✅ `npm run dev` started successfully

---

## 🚀 Test 1: Freighter Extension Detection

**Goal:** Verify the app can detect Freighter is installed

### Steps:

1. Start the dev server: `npm run dev`
2. Browser opens http://localhost:5173/
3. Look at the wallet section (top-right area)

### Expected Results:

✅ "Connect Wallet" button is **enabled** (not grayed out)
✅ No yellow warning about Freighter missing
✅ If Freighter is not installed: Warning says "📌 Freighter not detected"

### Debug:

Open browser DevTools (F12) → Console:
```javascript
// Run in console to check Freighter
console.log('Freighter available:', await isConnected());
```

---

## 🔗 Test 2: Wallet Connection (First Popup)

**Goal:** Test the connection flow and first popup

### Steps:

1. Click "Connect Wallet" button
2. **POPUP appears:** "Allow localhost:5173 to access Freighter?"
3. Click "Approve" in Freighter popup

### Expected Results:

✅ Popup disappears
✅ Button changes from "Connect Wallet" to show your address
✅ Address displays as "GAB...XYZ" (first 6 + last 6 characters)
✅ "Disconnect" button appears
✅ Status card shows "Loading..." then fetches data

### If Something Goes Wrong:

- **Popup doesn't appear:** Freighter not installed or not enabled
- **Popup appears but click doesn't work:** Try refreshing the page
- **Error message:** Check browser console for details

### Debug:

```javascript
// Check what was returned
localStorage.getItem('userAddress');
console.log('Current wallet:', wallet);
```

---

## 💳 Test 3: Subscription (Second Popup)

**Goal:** Test transaction signing and contract interaction

### Prerequisites:

- ✅ Wallet connected (completed Test 2)
- ✅ Wallet has testnet XLM (check Freighter balance)
- ✅ Contract ID is correct in `config.js`

### Steps:

1. Click "Subscribe (30 Days)" button
2. Button shows "Processing..." (loading state)
3. **POPUP appears:** "Confirm Transaction"
4. Review transaction details
5. Click "Sign" in Freighter popup

### Expected Results:

✅ "Processing..." spinner shows for ~10 seconds
✅ Status updates to "Active ✓"
✅ Status card shows:
  - "Subscription Status: Active ✓"
  - "Subscribed On: [today's date]"
  - "Expires On: [30 days from today]"
  - "Wallet: GAB...XYZ"
✅ Success message: "✓ Subscription successful! TX: ABC..."

### Transaction Details in Popup Should Show:

```
From: GABC...XYZ (your wallet)
To Contract: CABC...XYZ (contract address)
Method: subscribe
Network: Test SDF Network
Fee: 100 stroops
```

### If Something Goes Wrong:

**Error: "Failed to send transaction"**
- Check contract ID is correct
- Check contract is deployed to testnet
- Check wallet has enough XLM

**Error: "Sequence too low"**
- Not your fault - try again
- If persists: Wait 30 seconds and try again

**Error: "User rejected transaction"**
- You clicked "Cancel" in Freighter popup
- Try again and click "Sign"

### Debug:

```javascript
// Check transaction status
const status = await isSubscriptionActive(walletAddress);
console.log('Subscription active:', status);

const timestamp = await getSubscriptionTimestamp(walletAddress);
console.log('Subscription timestamp:', timestamp);
```

---

## 🔄 Test 4: Status Refresh

**Goal:** Verify status updates correctly

### Steps:

1. After subscribing (Test 3), wait 2 seconds
2. Click "Refresh" button in Status Card
3. Observe status updates

### Expected Results:

✅ Status card shows "Loading..."
✅ Fetches fresh data from contract
✅ Shows current subscription status
✅ All dates display correctly

---

## 🔀 Test 5: Multiple Wallets

**Goal:** Verify the app works with different wallets

### Steps:

1. Click "Disconnect"
2. Open Freighter extension
3. Switch to a different account (if you have multiple)
4. Go back to the app
5. Click "Connect Wallet" again
6. Approve in Freighter popup

### Expected Results:

✅ New wallet address displays
✅ Status shows "No Active Subscription" (new wallet)
✅ Can subscribe with new wallet
✅ Each wallet has its own subscription state

---

## ❌ Test 6: Error Scenarios

### Scenario 1: Reject Connection Popup

1. Click "Connect Wallet"
2. When popup appears, click "Cancel"

**Expected:** Error message shows "User denied access" or similar

### Scenario 2: Reject Transaction Popup

1. Connect wallet (if not already connected)
2. Click "Subscribe"
3. When transaction popup appears, click "Cancel"

**Expected:** Error message shows "User rejected transaction"

### Scenario 3: Insufficient Funds

1. Connect wallet with very low balance
2. Try to subscribe
3. Freighter will show error in popup

**Expected:** Freighter shows "Insufficient balance" error

### Scenario 4: Contract ID Wrong

1. Edit `frontend/src/config.js`
2. Change CONTRACT_ID to invalid value
3. Try to subscribe

**Expected:** Error: "Contract not found"

---

## 📊 Test Verification Checklist

| Test | Status | Notes |
|------|--------|-------|
| Freighter detected | ✅ / ❌ | Should be enabled |
| Connect popup works | ✅ / ❌ | First popup appears |
| Wallet shows address | ✅ / ❌ | Address displayed correctly |
| Subscribe popup works | ✅ / ❌ | Second popup appears |
| Transaction completes | ✅ / ❌ | Status updates to Active |
| Status displays correctly | ✅ / ❌ | All dates show |
| Refresh works | ✅ / ❌ | Re-fetches from contract |
| Disconnect works | ✅ / ❌ | Clears wallet state |
| Error handling | ✅ / ❌ | Shows user-friendly errors |

---

## 🐛 Debugging Tips

### Enable Console Logging

In browser DevTools (F12) → Console tab:

```javascript
// Test Freighter availability
import { isConnected } from '@stellar/freighter-api';
await isConnected();

// Get current wallet
localStorage.getItem('userAddress');

// Check app state
window.location.href; // Should show localhost:5173
```

### Check Network Requests

DevTools → Network tab:
- Look for requests to `https://soroban-testnet.stellar.org`
- Should show RPC calls
- Check response status (should be 200)

### Check Browser Console for Errors

DevTools → Console tab:
- Red errors will show issues
- Search for "Freighter", "Contract", "Transaction"
- Copy error text for debugging

### Test Freighter Connection

In Freighter popup:
1. It should show your app name: "localhost:5173"
2. It should show your public key
3. Network should show: "Test SDF Network"

---

## ✅ Full Integration Test Script

Use this to test everything at once:

```javascript
// Step 1: Check Freighter
console.log('Step 1: Checking Freighter...');
const connected = await isConnected();
console.log('Freighter available:', connected);

// Step 2: Connect wallet
console.log('Step 2: Connecting wallet...');
console.log('Click "Connect Wallet" button and approve in Freighter popup');

// Step 3: Check wallet
setTimeout(async () => {
  const userAddr = localStorage.getItem('userAddress');
  console.log('Connected address:', userAddr);

  // Step 4: Check subscription status
  console.log('Step 4: Checking subscription...');
  const active = await isSubscriptionActive(userAddr);
  console.log('Subscription active:', active);

  // Step 5: Subscribe
  console.log('Step 5: Ready to subscribe');
  console.log('Click "Subscribe (30 Days)" button and approve in Freighter popup');
}, 3000);
```

---

## 📱 Mobile/Different Browsers

**Currently supported:**
- ✅ Chrome + Freighter extension
- ✅ Brave + Freighter extension
- ✅ Edge + Freighter extension (Chromium-based)

**Not supported:**
- ❌ Firefox (Freighter only on Chrome)
- ❌ Safari (Freighter only on Chrome)
- ❌ Mobile browsers (Freighter not on mobile)

---

## 🎯 Acceptance Criteria

The integration is complete when:

✅ Freighter popup appears on "Connect Wallet"
✅ User's address displays after connection
✅ Freighter popup appears on "Subscribe"
✅ Transaction gets signed and sent
✅ Status updates to "Active ✓"
✅ All data displays correctly
✅ Error messages are user-friendly
✅ Multiple wallets can be tested
✅ Disconnect works cleanly
✅ No console errors (only info/log)

---

## 📞 Still Having Issues?

1. **Check prerequisites:** Do you have Freighter installed and funded?
2. **Check config:** Is CONTRACT_ID correct and deployed?
3. **Check network:** Is Freighter set to Testnet?
4. **Check console:** Are there error messages in DevTools?
5. **Check Freighter:** Does the popup appear at all?

---

## 🚀 Next Steps

Once all tests pass:

1. Test with different wallet addresses
2. Test on different devices
3. Consider deploying to mainnet
4. Add more features (payment processing, etc.)

---

**Happy testing! 🧪✅**
