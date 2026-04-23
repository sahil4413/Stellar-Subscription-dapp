// Freighter Wallet Integration Utilities
// This module handles all interactions with the Freighter wallet
// Using the official @stellar/freighter-api package

import * as StellarSdk from 'stellar-sdk';
import { requestAccess, setAllowed, getAddress, signTransaction, isConnected } from '@stellar/freighter-api';
import { STELLAR_NETWORK } from '../config.js';

/**
 * Check if Freighter wallet is installed and connected
 * Verifies that the extension is available in the browser
 *
 * @returns {Promise<boolean>} True if Freighter is available and authorized
 */
export async function isFreighterAvailable() {
  try {
    // Check if the extension is installed and connected
    const res = await isConnected();
    if (res.error) {
      return false;
    }
    return res.isConnected;
  } catch (error) {
    console.log('Freighter not available:', error.message);
    return false;
  }
}

/**
 * Request connection to Freighter wallet
 * This prompts the user to allow the app to connect via the Chrome extension popup
 *
 * @returns {Promise<{publicKey: string, accountId: string, sequence: string}>} User's public key and account info
 */
export async function connectFreighter() {
  try {
    // Request user to authorize access to their Freighter wallet
    // This will trigger the Chrome extension popup
    const accessRes = await requestAccess();
    if (accessRes.error) {
      throw new Error(accessRes.error);
    }

    // Get the user's public key from Freighter
    const addressRes = await getAddress();
    if (addressRes.error) {
      throw new Error(addressRes.error);
    }

    const publicKey = addressRes.address;

    if (!publicKey) {
      throw new Error('Failed to get public key from Freighter');
    }

    return publicKey;
  } catch (error) {
    console.error('Error connecting to Freighter:', error);
    throw new Error(`Freighter connection failed: ${error.message}`);
  }
}

/**
 * Disconnect from Freighter (clear local session)
 * Note: Freighter doesn't have a built-in disconnect API
 * This clears the local user state
 */
export function disconnectFreighter() {
  // Freighter extension doesn't provide a disconnect method
  // The user can disconnect from the extension itself
  // This function just clears the local app state
  console.log('Local session cleared. Freighter remains authorized.');
}

/**
 * Get the user's account information from the network
 * Fetches the current sequence number for building transactions
 *
 * @param {string} publicKey - The user's public key
 * @returns {Promise<object>} Account information including sequence number
 */
export async function getAccountInfo(publicKey) {
  try {
    const rpcUrl = STELLAR_NETWORK.rpcUrl;
    const rpc = new StellarSdk.SorobanRpc.Server(rpcUrl);

    // Query the Soroban RPC server for account details
    const account = await rpc.getAccount(publicKey);

    return {
      accountId: account.accountId,
      sequence: account.sequenceNumber().toString(),
      balances: account.balances,
    };
  } catch (error) {
    console.error('Error fetching account info:', error);
    throw new Error(`Failed to get account info: ${error.message}`);
  }
}

/**
 * Format a public key for display (show first and last 6 characters)
 *
 * @param {string} publicKey - The full public key
 * @returns {string} Formatted public key for display
 */
export function formatPublicKey(publicKey) {
  if (!publicKey) return '';
  return `${publicKey.substring(0, 6)}...${publicKey.substring(publicKey.length - 6)}`;
}

/**
 * Check if a string is a valid Stellar public key
 *
 * @param {string} key - The key to validate
 * @returns {boolean} True if it's a valid public key
 */
export function isValidPublicKey(key) {
  try {
    StellarSdk.Address.fromString(key);
    return true;
  } catch {
    return false;
  }
}

/**
 * Sign a transaction using Freighter
 * This delegates signing to the user's Freighter wallet extension
 *
 * @param {string} transactionXDR - The transaction XDR to sign
 * @returns {Promise<string>} The signed transaction XDR
 */
export async function signTransactionWithFreighter(transactionXDR) {
  try {
    // Verify Freighter is available
    const available = await isFreighterAvailable();
    if (!available) {
      throw new Error('Freighter wallet is not available');
    }

    // Sign the transaction using Freighter
    // This triggers the Freighter popup for user approval
    const res = await signTransaction(transactionXDR, {
      networkPassphrase: STELLAR_NETWORK.networkPassphrase,
    });

    if (res.error) {
      throw new Error(res.error);
    }

    return res.signedTxXdr;
  } catch (error) {
    console.error('Error signing transaction:', error);
    throw new Error(`Failed to sign transaction: ${error.message}`);
  }
}
