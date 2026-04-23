# 🌟 Stellar Subscription dApp

A decentralized subscription platform built on Stellar Soroban. Users can subscribe for 30 days and check their subscription status on-chain.

## ✨ Features

- 🔐 **Freighter Wallet Integration** - Secure wallet connection
- ⏰ **Smart Contract Management** - Subscription state stored on-chain
- 📱 **Clean React UI** - Modern, minimal, responsive design
- 💎 **Tailwind CSS** - Beautiful styling out of the box
- 🧪 **Testnet Ready** - Deploy and test on Stellar testnet

## 🎯 What It Does

1. **Subscribe** - Users connect their wallet and subscribe for 30 days
2. **Track Status** - Contract records subscription timestamp
3. **Check Expiration** - UI shows if subscription is active or expired
4. **View Details** - Users see subscription date and expiration date

## 🚀 Quick Start

### Prerequisites

```bash
# Install Node.js 16+
node --version

# Install Rust
rustup --version

# Install Soroban CLI
soroban --version
```

### Build & Deploy

```bash
# Navigate to contract directory
cd contract

# Build the smart contract
cargo build --target wasm32-unknown-unknown --release

# Deploy to testnet
soroban contract deploy \
  --wasm target/wasm32-unknown-unknown/release/stellar_subscription.wasm \
  --source myaccount \
  --network testnet
```

### Run Frontend

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Update contract ID in src/config.js
# Then start dev server
npm run dev
```

## 📁 Project Structure

```
├── contract/              # Soroban smart contract (Rust)
│   └── src/lib.rs        # Contract implementation
├── frontend/             # React + Tailwind UI
│   ├── src/components/   # React components
│   ├── src/utils/        # Contract & wallet utilities
│   └── package.json
└── implementation.md     # Detailed setup guide
```

## 🔌 Key Components

### Smart Contract (Rust)

- `subscribe(user)` - Record user subscription
- `is_active(user)` - Check if subscription is valid
- `get_subscription(user)` - Get subscription timestamp
- `get_active_count()` - Total active subscriptions

### Frontend Components

- `WalletConnect` - Connect/disconnect wallet
- `SubscribeButton` - Trigger subscription
- `StatusCard` - Display subscription status

### Utilities

- `contract.js` - Contract interaction functions
- `freighter.js` - Wallet integration helpers

## 📚 Full Guide

For complete step-by-step instructions, see [implementation.md](./implementation.md)

## 🎓 Learn More

- [Soroban Docs](https://soroban.stellar.org/docs)
- [Stellar SDK](https://developers.stellar.org)
- [Freighter Wallet](https://freighter.app/)

## 🛠️ Troubleshooting & Notes

- **Windows Users (Contract Compilation Error)**: If you get a `linker link.exe not found` error when running `cargo build`, you need to install the **Microsoft C++ Build Tools** (specifically the Desktop development with C++ workload). Rust requires these to compile on Windows.
- **Freighter API**: This project uses `@stellar/freighter-api` v6.0+. The newer API uses `getAddress()` and returns objects (e.g., `{ address, error }`) instead of primitives. The frontend utilities are fully updated to support this.
- **Soroban SDK**: Read-only contract calls are simulated properly using `StellarSdk.Operation.invokeContractFunction` and `rpc.simulateTransaction` to ensure compatibility with modern Stellar SDK v11+.

## 📝 License

MIT

## 🤝 Contributing

Feel free to fork, modify, and deploy your own version!

---

**Built with ❤️ for Stellar developers**
