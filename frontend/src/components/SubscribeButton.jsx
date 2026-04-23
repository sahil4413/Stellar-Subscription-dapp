import React, { useState } from 'react';
import { subscribeUser, refreshAccountSequence } from '../utils/contract';

/**
 * SubscribeButton Component
 * Handles subscription trigger and loading states
 * Integrates with Freighter wallet for signing
 */
export function SubscribeButton({ walletAddress, account, onSubscribed }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubscribe = async () => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');

      // Refresh the account sequence before sending transaction
      // This prevents "sequence number too low" errors
      const updatedSequence = await refreshAccountSequence(walletAddress);
      const updatedAccount = {
        ...account,
        sequence: updatedSequence,
      };

      // Call the subscribe function on the smart contract
      // This will trigger the Freighter popup for transaction signing
      const txHash = await subscribeUser(walletAddress, updatedAccount);

      setSuccess(`✓ Subscription successful! TX: ${txHash.substring(0, 10)}...`);

      // Notify parent component to refresh status
      if (onSubscribed) {
        onSubscribed();
      }
    } catch (err) {
      setError(err.message);
      console.error('Subscribe error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <button
        onClick={handleSubscribe}
        disabled={loading || !walletAddress}
        className="px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
      >
        {loading ? 'Processing...' : 'Subscribe (30 Days)'}
      </button>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700 text-sm font-semibold">Error</p>
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      {success && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-green-700 text-sm font-semibold">Success!</p>
          <p className="text-green-600 text-sm">{success}</p>
        </div>
      )}
    </div>
  );
}

export default SubscribeButton;
