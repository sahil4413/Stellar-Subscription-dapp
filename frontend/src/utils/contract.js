// Contract interaction utilities
// This module handles all communication with the Soroban smart contract

import { CONTRACT_ID, STELLAR_NETWORK } from '../config.js';
import * as StellarSdk from 'stellar-sdk';
import { signTransactionWithFreighter } from './freighter.js';

// Initialize Soroban RPC Client
const rpcUrl = STELLAR_NETWORK.rpcUrl;
const rpc = new StellarSdk.SorobanRpc.Server(rpcUrl);

/**
 * Call a read-only contract function
 * Does not require signing or payment
 *
 * @param {string} functionName - The name of the contract function to call
 * @param {Array} args - Array of arguments to pass to the function
 * @returns {Promise<*>} The result of the contract call
 */
export async function readContract(functionName, args) {
  try {
    const contractAddress = CONTRACT_ID;
    const op = StellarSdk.Operation.invokeContractFunction({
      contract: contractAddress,
      function: functionName,
      args: args,
    });

    // Create a dummy account for simulating read-only calls
    const source = new StellarSdk.Account("GAXGKYD5SGVL73H2Z4RFWZIVNY6T3OXXPXXJFFB4673MYF3R5U7E2N5X", "0");
    const transaction = new StellarSdk.TransactionBuilder(source, {
      fee: StellarSdk.BASE_FEE,
      networkPassphrase: STELLAR_NETWORK.networkPassphrase,
    })
      .addOperation(op)
      .setTimeout(30)
      .build();

    const simResult = await rpc.simulateTransaction(transaction);
    if (!simResult || !simResult.result || !simResult.result.retval) {
      throw new Error('Simulation failed or returned no result');
    }

    return StellarSdk.scValToNative(simResult.result.retval);
  } catch (error) {
    console.error(`Error calling ${functionName}:`, error);
    throw new Error(`Failed to call ${functionName}: ${error.message}`);
  }
}

/**
 * Send a transaction to call a contract function (requires signing)
 * Used for state-changing operations like subscribe()
 *
 * @param {string} functionName - The name of the contract function to call
 * @param {Array} args - Array of arguments to pass to the function
 * @param {StellarSdk.Account} account - The account to sign the transaction with
 * @returns {Promise<string>} The transaction hash
 */
export async function sendTransaction(functionName, args, account) {
  try {
    // Create the source account object
    const sourceAccount = new StellarSdk.Account(account.accountId, account.sequence.toString());
    const contractAddress = CONTRACT_ID;

    // Create the contract invocation operation
    const op = StellarSdk.Operation.invokeContractFunction({
      contract: contractAddress,
      function: functionName,
      args: args,
    });

    // Build the transaction with the operation
    const transaction = new StellarSdk.TransactionBuilder(sourceAccount, {
      fee: StellarSdk.BASE_FEE,
      networkPassphrase: STELLAR_NETWORK.networkPassphrase,
    })
      .addOperation(op)
      .setTimeout(300)
      .build();

    // Prepare the transaction for Soroban by simulating it
    const preparedTransaction = await rpc.prepareTransaction(transaction);

    // Sign the transaction using Freighter wallet
    // This will trigger the Freighter popup for user approval
    const signedXdr = await signTransactionWithFreighter(preparedTransaction.toXDR());

    // Parse the signed transaction XDR back into an envelope
    const signedTransaction = StellarSdk.TransactionEnvelope.fromXDR(
      signedXdr,
      STELLAR_NETWORK.networkPassphrase
    );

    // Send the signed transaction to the Stellar network
    const result = await rpc.sendTransaction(signedTransaction);

    // Return the transaction hash
    return result.hash;
  } catch (error) {
    console.error(`Error sending transaction for ${functionName}:`, error);
    throw new Error(`Failed to send transaction: ${error.message}`);
  }
}

/**
 * Subscribe the current user
 * Calls the smart contract's subscribe() function
 *
 * @param {string} userAddress - The user's public address
 * @param {object} account - The account object with accountId and sequence
 * @returns {Promise<string>} The transaction hash
 */
export async function subscribeUser(userAddress, account) {
  try {
    console.log("Subscribing user with address:", userAddress);
    const arg = StellarSdk.nativeToScVal(userAddress, { type: 'address' });
    const args = [arg];

    return await sendTransaction('subscribe', args, account);
  } catch (error) {
    console.error('Error subscribing user:', error);
    throw error;
  }
}

/**
 * Check if a user has an active subscription
 *
 * @param {string} userAddress - The user's public address
 * @returns {Promise<boolean>} True if subscription is active, false otherwise
 */
export async function isSubscriptionActive(userAddress) {
  try {
    console.log("Checking isActive for address:", userAddress);
    const arg = StellarSdk.nativeToScVal(userAddress, { type: 'address' });
    const args = [arg];

    const result = await readContract('is_active', args);
    return result;
  } catch (error) {
    console.error('Error checking subscription status:', error);
    throw error;
  }
}

/**
 * Get the subscription timestamp for a user
 *
 * @param {string} userAddress - The user's public address
 * @returns {Promise<number>} The subscription timestamp (seconds since epoch)
 */
export async function getSubscriptionTimestamp(userAddress) {
  try {
    console.log("Getting timestamp for address:", userAddress);
    const arg = StellarSdk.nativeToScVal(userAddress, { type: 'address' });
    const args = [arg];

    const result = await readContract('get_subscription', args);
    return result;
  } catch (error) {
    console.error('Error getting subscription timestamp:', error);
    throw error;
  }
}

/**
 * Get the count of active subscriptions
 *
 * @returns {Promise<number>} The number of currently active subscriptions
 */
export async function getActiveSubscriptionCount() {
  try {
    const result = await readContract('get_active_count', []);
    return result;
  } catch (error) {
    console.error('Error getting active count:', error);
    throw error;
  }
}

/**
 * Get the total number of subscriptions ever made
 *
 * @returns {Promise<number>} The total count of all subscriptions
 */
export async function getTotalSubscriptions() {
  try {
    const result = await readContract('get_total_subscriptions', []);
    return result;
  } catch (error) {
    console.error('Error getting total subscriptions:', error);
    throw error;
  }
}

/**
 * Format a Unix timestamp to a readable date string
 *
 * @param {number} timestamp - Unix timestamp in seconds
 * @returns {string} Formatted date string
 */
export function formatTimestamp(timestamp) {
  if (timestamp === 0) return 'Never';
  const date = new Date(timestamp * 1000);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Get the expiration timestamp based on subscription timestamp
 *
 * @param {number} timestamp - The subscription timestamp
 * @returns {number} The expiration timestamp
 */
export function getExpirationTimestamp(timestamp) {
  if (timestamp === 0) return 0;
  return timestamp + 30 * 24 * 60 * 60; // 30 days in seconds
}

/**
 * Refresh account sequence number (call this before sending a new transaction)
 * Prevents "sequence number too low" errors
 *
 * @param {string} publicKey - The user's public key
 * @returns {Promise<string>} The updated sequence number
 */
export async function refreshAccountSequence(publicKey) {
  try {
    const account = await rpc.getAccount(publicKey);
    return account.sequenceNumber().toString();
  } catch (error) {
    console.error('Error refreshing account sequence:', error);
    throw error;
  }
}
