/**
 * Simple .env file loader for Node.js (no dependencies)
 * Bun loads .env automatically, but Node.js needs this helper
 */

import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';

/**
 * Load environment variables from .env file
 * @param envPath - Path to .env file (defaults to .env in project root)
 */
export function loadEnv(envPath?: string): void {
  // Skip if running in Bun (it loads .env automatically)
  if (typeof Bun !== 'undefined') {
    return;
  }

  const envFile = envPath || resolve(process.cwd(), '.env');
  
  if (!existsSync(envFile)) {
    console.warn(`⚠️  .env file not found at: ${envFile}`);
    return;
  }

  try {
    const envContent = readFileSync(envFile, 'utf8');
    
    // Parse .env content line by line
    envContent.split('\n').forEach((line, index) => {
      // Skip empty lines and comments
      const trimmedLine = line.trim();
      if (!trimmedLine || trimmedLine.startsWith('#')) {
        return;
      }

      // Parse KEY=VALUE format
      const equalIndex = trimmedLine.indexOf('=');
      if (equalIndex === -1) {
        console.warn(`⚠️  Invalid .env format at line ${index + 1}: ${line}`);
        return;
      }

      const key = trimmedLine.slice(0, equalIndex).trim();
      let value = trimmedLine.slice(equalIndex + 1).trim();

      // Remove surrounding quotes if present
      if ((value.startsWith('"') && value.endsWith('"')) || 
          (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }

      // Only set if not already defined (allows override via system env vars)
      if (process.env[key] === undefined) {
        process.env[key] = value;
      }
    });

    console.log(`✅ Loaded .env file: ${envFile}`);
  } catch (error) {
    console.error(`❌ Failed to load .env file: ${(error as Error).message}`);
  }
}

/**
 * Auto-load .env file when this module is imported
 * Call this at the top of your main file
 */
export function autoLoadEnv(): void {
  loadEnv();
}

// Utility to check if running in different environments
export const isNode = typeof process !== 'undefined' && process.versions?.node;
export const isBun = typeof Bun !== 'undefined';

/**
 * Get environment variable with fallback
 * @param key - Environment variable name
 * @param defaultValue - Default value if not set
 * @returns Environment variable value or default
 */
export function getEnv(key: string, defaultValue?: string): string | undefined {
  return process.env[key] ?? defaultValue;
}

/**
 * Get required environment variable (throws if not set)
 * @param key - Environment variable name
 * @returns Environment variable value
 * @throws Error if environment variable is not set
 */
export function getRequiredEnv(key: string): string {
  const value = process.env[key];
  if (value === undefined) {
    throw new Error(`Required environment variable ${key} is not set`);
  }
  return value;
}