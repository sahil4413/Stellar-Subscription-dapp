import React, { useState, useEffect } from 'react';
import { connectFreighter, disconnectFreighter, formatPublicKey, isFreighterAvailable } from '../utils/freighter';

/**
 * WalletConnect Component
 * Handles wallet connection/disconnection UI and Freighter integration
 */
export function WalletConnect({ onConnected, walletAddress }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [freighterReady, setFreighterReady] = useState(false);

  // Check if Freighter is available when component mounts
  useEffect(() => {
    checkFreighter();
  }, []);

  const checkFreighter = async () => {
    try {
      const available = await isFreighterAvailable();
      setFreighterReady(available);
    } catch (err) {
      console.log('Freighter check:', err.message);
      setFreighterReady(false);
    }
  };

  const handleConnect = async () => {
    try {
      setLoading(true);
      setError('');

      // Connect to Freighter
      // This will trigger the Chrome extension popup
      const wallet = await connectFreighter();
      onConnected(wallet);
    } catch (err) {
      setError(err.message);
      console.error('Connection error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = () => {
    try {
      disconnectFreighter();
      onConnected(null);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="flex items-center gap-4">
      {!walletAddress ? (
        <button
          onClick={handleConnect}
          disabled={loading || !freighterReady}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          {loading ? 'Connecting...' : 'Connect Wallet'}
        </button>
      ) : (
        <div className="flex items-center gap-2">
          <div className="px-4 py-2 bg-gray-100 rounded-lg">
            <p className="text-sm text-gray-600">Connected ✓</p>
            <p className="font-mono font-semibold text-gray-900">
              {formatPublicKey(walletAddress)}
            </p>
          </div>
          <button
            onClick={handleDisconnect}
            className="px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition"
          >
            Disconnect
          </button>
        </div>
      )}

      {error && (
        <div className="text-red-600 text-sm font-semibold">
          {error}
        </div>
      )}

      {!freighterReady && !walletAddress && (
        <div className="text-yellow-600 text-sm">
          📌 Freighter not detected. Install the Chrome extension to continue.
        </div>
      )}
    </div>
  );
}

export default WalletConnect;
