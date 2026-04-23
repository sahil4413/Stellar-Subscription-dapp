import React, { useState } from 'react';
import WalletConnect from './components/WalletConnect';
import SubscribeButton from './components/SubscribeButton';
import StatusCard from './components/StatusCard';
import { APP_NAME } from './config';

/**
 * Main App Component
 * Orchestrates the subscription dApp interface
 */
function App() {
  const [wallet, setWallet] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleWalletConnected = (walletData) => {
    setWallet(walletData);
  };

  const handleSubscribed = () => {
    // Trigger a refresh of the status card after successful subscription
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900">{APP_NAME}</h1>
          <p className="text-gray-600 mt-1">Decentralized subscription platform on Stellar</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Connection & Subscribe */}
          <div className="lg:col-span-2 space-y-6">
            {/* Wallet Connection Card */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Step 1: Connect Wallet</h2>
              <WalletConnect
                onConnected={handleWalletConnected}
                walletAddress={wallet}
              />
              <p className="text-gray-600 text-sm mt-4">
                Connect your Freighter wallet to get started. You'll use this to manage your subscriptions.
              </p>
            </div>

            {/* Subscribe Card */}
            {wallet && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Step 2: Subscribe</h2>
                <SubscribeButton
                  walletAddress={wallet}
                  account={{ accountId: wallet, publicKey: wallet }}
                  onSubscribed={handleSubscribed}
                />
                <p className="text-gray-600 text-sm mt-4">
                  Your subscription will be valid for 30 days from the time you subscribe.
                </p>
              </div>
            )}

            {/* Info Card */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">How It Works</h2>
              <ul className="space-y-2 text-gray-700">
                <li className="flex gap-2">
                  <span className="text-blue-600 font-bold">1.</span>
                  <span>Connect your Freighter wallet to the dApp</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-blue-600 font-bold">2.</span>
                  <span>Click the Subscribe button to activate your 30-day subscription</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-blue-600 font-bold">3.</span>
                  <span>Your subscription status updates on the blockchain</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-blue-600 font-bold">4.</span>
                  <span>Check your status anytime - subscription lasts 30 days</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right Column - Status */}
          <div>
            {wallet ? (
              <StatusCard
                walletAddress={wallet}
                refreshTrigger={refreshTrigger}
              />
            ) : (
              <div className="bg-white rounded-lg shadow-md p-6 text-center">
                <p className="text-gray-600">
                  Connect your wallet to view your subscription status
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-6xl mx-auto px-4 py-6 text-center text-gray-600 text-sm">
          <p>
            Built with ❤️ on Stellar Soroban | Made for Web3 Developers
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
