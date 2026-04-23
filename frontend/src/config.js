// Configuration for the Stellar Subscription dApp

// Replace this with your deployed contract ID
// Instructions: Deploy the contract and copy the contract ID here
export const CONTRACT_ID = 'YOUR_CONTRACT_ID_HERE';

// Stellar Network Configuration
export const STELLAR_NETWORK = {
  network: 'testnet',
  networkPassphrase: 'Test SDF Network ; September 2015',
  rpcUrl: 'https://soroban-testnet.stellar.org',
};

// RPC Server settings
export const RPC_CONFIG = {
  method: 'sorobanRpc',
  rpcUrl: STELLAR_NETWORK.rpcUrl,
};

// Application constants
export const APP_NAME = 'Stellar Subscription';
export const SUBSCRIPTION_DURATION_DAYS = 30;
