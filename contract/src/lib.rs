// Stellar Subscription Smart Contract
// A simple subscription platform using Soroban

use soroban_sdk::{contract, contractimpl, Address, Env, Map};

// Storage key constants for the contract state
const SUBSCRIPTION_DATA_KEY: &str = "subscriptions";

// Subscription duration in seconds (30 days)
const SUBSCRIPTION_DURATION_SECONDS: u64 = 30 * 24 * 60 * 60;

/// The subscription contract struct
#[contract]
pub struct SubscriptionContract;

/// Contract implementation
#[contractimpl]
impl SubscriptionContract {
    /// Subscribe a user by recording their current timestamp
    /// This marks the user as having an active subscription
    ///
    /// # Arguments
    /// * `env` - Soroban environment for storage and ledger access
    /// * `user` - The address of the user subscribing
    pub fn subscribe(env: Env, user: Address) {
        // Get the current ledger timestamp (seconds since epoch)
        let current_timestamp = env.ledger().timestamp();

        // Retrieve the existing subscriptions map from storage
        // If it doesn't exist, create a new empty map
        let mut subscriptions: Map<Address, u64> =
            env.storage().persistent().get(&SUBSCRIPTION_DATA_KEY).unwrap_or(Map::new(&env));

        // Store the user's subscription timestamp
        // This timestamp marks when their subscription started
        subscriptions.set(user.clone(), current_timestamp);

        // Save the updated subscriptions map back to persistent storage
        env.storage().persistent().set(&SUBSCRIPTION_DATA_KEY, &subscriptions);
    }

    /// Check if a user has an active subscription
    /// Returns true if the user subscribed and less than 30 days have passed
    ///
    /// # Arguments
    /// * `env` - Soroban environment for storage and ledger access
    /// * `user` - The address of the user to check
    ///
    /// # Returns
    /// * `bool` - true if subscription is active, false if inactive or never subscribed
    pub fn is_active(env: Env, user: Address) -> bool {
        // Get the current ledger timestamp
        let current_timestamp = env.ledger().timestamp();

        // Retrieve the subscriptions map from persistent storage
        let subscriptions: Map<Address, u64> = env.storage().persistent().get(&SUBSCRIPTION_DATA_KEY).unwrap_or(Map::new(&env));

        // Try to get the user's subscription timestamp
        if let Some(subscription_timestamp) = subscriptions.get(user) {
            // Calculate the elapsed time since subscription
            let elapsed_seconds = current_timestamp.saturating_sub(subscription_timestamp);

            // Check if the subscription is still valid (within 30 days)
            return elapsed_seconds <= SUBSCRIPTION_DURATION_SECONDS;
        }

        // User has never subscribed or entry not found
        false
    }

    /// Get the subscription timestamp for a user
    /// Returns 0 if the user has never subscribed
    ///
    /// # Arguments
    /// * `env` - Soroban environment for storage and ledger access
    /// * `user` - The address of the user
    ///
    /// # Returns
    /// * `u64` - The subscription timestamp (seconds since epoch), or 0 if no subscription
    pub fn get_subscription(env: Env, user: Address) -> u64 {
        // Retrieve the subscriptions map from persistent storage
        let subscriptions: Map<Address, u64> = env.storage().persistent().get(&SUBSCRIPTION_DATA_KEY).unwrap_or(Map::new(&env));

        // Return the subscription timestamp if it exists, otherwise return 0
        subscriptions.get(user).unwrap_or(0)
    }

    /// Get the number of active subscriptions at the current time
    /// Iterates through all subscriptions and counts those that are still active
    ///
    /// # Arguments
    /// * `env` - Soroban environment for storage and ledger access
    ///
    /// # Returns
    /// * `u32` - The count of active subscriptions
    pub fn get_active_count(env: Env) -> u32 {
        let current_timestamp = env.ledger().timestamp();
        let subscriptions: Map<Address, u64> = env.storage().persistent().get(&SUBSCRIPTION_DATA_KEY).unwrap_or(Map::new(&env));

        let mut count: u32 = 0;

        // Iterate through all subscriptions and check if each is active
        subscriptions.iter().for_each(|(_, timestamp)| {
            let elapsed = current_timestamp.saturating_sub(timestamp);
            if elapsed <= SUBSCRIPTION_DURATION_SECONDS {
                count += 1;
            }
        });

        count
    }

    /// Get the total number of users who have ever subscribed
    ///
    /// # Arguments
    /// * `env` - Soroban environment for storage and ledger access
    ///
    /// # Returns
    /// * `u32` - The total count of all subscriptions (active or expired)
    pub fn get_total_subscriptions(env: Env) -> u32 {
        let subscriptions: Map<Address, u64> = env.storage().persistent().get(&SUBSCRIPTION_DATA_KEY).unwrap_or(Map::new(&env));
        subscriptions.len() as u32
    }
}
