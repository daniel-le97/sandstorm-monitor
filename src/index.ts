/**
 * Insurgency: Sandstorm Source RCON Client
 * Full-featured client for Node.js/Bun with reconnection, command queueing, and event handling
 */

// Export main client
export { RconClient } from './client.js';

// Export types
export type {
    RconConfig,
    RconResponse,
    RconPacket,
    ConnectionStats,
    QueuedCommand,
    RconClientEvents
} from './types.js';

export {
    RconPacketType,
    RconClientState
} from './types.js';

// Export protocol utilities
export { RconProtocol } from './protocol.js';

// Export utility functions
export {
    InsurgencyCommands,
    parsePlayerList,
    parseServerStatus,
    ResponseParser,
    RateLimiter,
    CommandHistory
} from './utils.js';

export type {
    Player,
    ServerStatus
} from './utils.js';

// Export environment utilities (for Node.js compatibility)
export {
    loadEnv,
    autoLoadEnv,
    getEnv,
    getRequiredEnv,
    isNode,
    isBun
} from './env.js';