# 🚀 5-Minute Setup Guide - Freighter Integration

Start here! Complete setup in 5 minutes.

---

## ⏱️ Step 1: Install Freighter (2 minutes)

1. Open Chrome browser
2. Go to: https://chrome.google.com/webstore
3. Search: `Freighter`
4. Click "Add to Chrome"
5. Confirm installation

✅ Done!

---

## ⏱️ Step 2: Setup Freighter Wallet (1 minute)

1. Click Freighter icon in Chrome toolbar
2. Click "Create" (or "Import" if you have a seed phrase)
3. Write down seed phrase (save it!)
4. Set a strong password
5. Switch network dropdown to **Testnet** (important!)

✅ Done!

---

## ⏱️ Step 3: Fund Wallet (1 minute)

1. Copy your public key from Freighter (starts with G)
2. Go to: https://soroban-testnet.stellar.org/faucet
3. Paste your public key
4. Click "Fund"
5. Wait 30 seconds for confirmation

✅ Done!

---

## ⏱️ Step 4: Run App (1 minute)

Open terminal and run:

```bash
cd c:\Users\User\Documents\contract\frontend
npm install
npm run dev
```

Browser opens: http://localhost:5173/

✅ Done!

---

## 🎯 Now Test It

### Test Connection
1. Click "Connect Wallet"
2. Freighter popup appears → Click "Approve"
3. See wallet address displayed ✓

### Test Subscription
1. Click "Subscribe (30 Days)"
2. Freighter popup shows transaction → Click "Sign"
3. See "Subscription successful! ✓"
4. Status shows "Active ✓"

✅ Everything works!

---

## 📁 Important Files

| File | Purpose |
|------|---------|
| `frontend/src/config.js` | Contract ID (UPDATE THIS) |
| `frontend/src/utils/freighter.js` | Wallet integration |
| `frontend/src/utils/contract.js` | Contract calls |
| `frontend/src/components/` | React components |

---

## ⚙️ Configuration

**Update Contract ID:**

1. Open: `frontend/src/config.js`
2. Replace `YOUR_CONTRACT_ID_HERE` with your deployed contract ID
3. Save file
4. Refresh browser

Example:
```javascript
export const CONTRACT_ID = 'CBPBG3DLCKKDQQZPVQE5EJGVSDL2H3EFQJRH42GDVEWVZLWHM5XTPTK';
```

---

## ✅ Checklist

- ✅ Freighter installed
- ✅ Wallet created on Testnet
- ✅ Wallet funded
- ✅ App running locally
- ✅ Contract ID updated
- ✅ Connected wallet
- ✅ Subscribed successfully
- ✅ Status shows Active ✓

---

## 🎉 You're Ready!

The Freighter integration is fully functional. 

**See these docs for more:**

- `FREIGHTER_SETUP.md` - Detailed setup
- `FREIGHTER_TESTING.md` - Testing guide
- `QUICK_REFERENCE.md` - API reference
- `IMPLEMENTATION_COMPLETE.md` - Full overview

---

**Happy hacking! 🚀**
