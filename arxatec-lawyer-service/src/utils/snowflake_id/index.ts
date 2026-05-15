import Snowflakify from 'snowflakify';

// Singleton instance of Snowflake generator
// Using default configuration with custom epoch (Jan 1, 2024)
const CUSTOM_EPOCH = new Date('2024-01-01').getTime();
const snowflakify = new Snowflakify({
  epoch: CUSTOM_EPOCH,
});

/**
 * Generates a new Snowflake ID as a string
 * @returns {string} A unique Snowflake ID (e.g., "1000920566716264449")
 */
export function generateSnowflakeId(): string {
  // nextId() returns a BigInt, convert to string
  return snowflakify.nextId().toString();
}
