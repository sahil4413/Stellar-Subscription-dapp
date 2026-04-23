import React, { useState, useEffect } from 'react';
import {
  isSubscriptionActive,
  getSubscriptionTimestamp,
  formatTimestamp,
  getExpirationTimestamp,
} from '../utils/contract';

/**
 * StatusCard Component
 * Displays user's subscription status and details from the blockchain
 * Fetches data from the deployed Soroban contract
 */
export function StatusCard({ walletAddress, refreshTrigger }) {
  const [status, setStatus] = useState('Loading...');
  const [subscriptionDate, setSubscriptionDate] = useState('');
  const [expirationDate, setExpirationDate] = useState('');
  const [isActive, setIsActive] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch subscription status when wallet address changes or refresh is triggered
  useEffect(() => {
    if (walletAddress) {
      fetchSubscriptionStatus();
    }
  }, [walletAddress, refreshTrigger]);

  const fetchSubscriptionStatus = async () => {
    try {
      setLoading(true);
      setError('');

      // Check if subscription is active (within 30 days)
      const active = await isSubscriptionActive(walletAddress);
      setIsActive(active);

      // Get the subscription timestamp from the contract
      const timestamp = await getSubscriptionTimestamp(walletAddress);

      if (timestamp === 0) {
        // User has never subscribed
        setStatus('No Active Subscription');
        setSubscriptionDate('Never subscribed');
        setExpirationDate('');
      } else {
        // Calculate expiration date (30 days from subscription)
        const expiration = getExpirationTimestamp(timestamp);
        setSubscriptionDate(formatTimestamp(timestamp));
        setExpirationDate(formatTimestamp(expiration));
        setStatus(active ? 'Active ✓' : 'Expired ✗');
      }
    } catch (err) {
      setError(err.message);
      console.error('Error fetching status:', err);
    } finally {
      setLoading(false);
    }
  };

  const statusColor = isActive === true
    ? 'bg-green-50 border-green-200'
    : isActive === false
      ? 'bg-red-50 border-red-200'
      : 'bg-gray-50 border-gray-200';

  const statusTextColor = isActive === true
    ? 'text-green-700'
    : isActive === false
      ? 'text-red-700'
      : 'text-gray-700';

  return (
    <div className={`p-6 border rounded-lg ${statusColor} transition`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-gray-900">Subscription Status</h3>
        <button
          onClick={fetchSubscriptionStatus}
          disabled={loading}
          className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200 disabled:opacity-50 transition"
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      <div className="space-y-3">
        {/* Status */}
        <div>
          <p className="text-sm text-gray-600 font-medium">Status</p>
          <p className={`text-lg font-bold ${statusTextColor}`}>
            {status}
          </p>
        </div>

        {/* Subscription Date */}
        {subscriptionDate && (
          <div>
            <p className="text-sm text-gray-600 font-medium">Subscribed On</p>
            <p className="text-gray-900 font-mono">
              {subscriptionDate}
            </p>
          </div>
        )}

        {/* Expiration Date */}
        {expirationDate && (
          <div>
            <p className="text-sm text-gray-600 font-medium">Expires On</p>
            <p className="text-gray-900 font-mono">
              {expirationDate}
            </p>
          </div>
        )}

        {/* Wallet Address */}
        <div>
          <p className="text-sm text-gray-600 font-medium">Wallet</p>
          <p className="text-gray-900 font-mono text-xs break-all">
            {walletAddress}
          </p>
        </div>
      </div>

      {error && (
        <div className="mt-4 p-3 bg-red-100 border border-red-300 rounded">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}
    </div>
  );
}

export default StatusCard;
