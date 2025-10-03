/**
 * Simple test to verify the client builds and basic functionality works
 */

import { RconClient, InsurgencyCommands, RconClientState } from '../src/index';

console.log( '🧪 Testing RCON Client Build...' );

// Test client creation
const client = new RconClient( {
    host: '127.0.0.1',
    port: 27015,
    password: 'test_password'
} );

console.log( '✅ Client created successfully' );
console.log( '📊 Initial state:', client.getState() );
console.log( '🔄 Is ready:', client.isReady() );

// Test commands generation
console.log( '📝 Command generation tests:' );
// console.log( '  Status command:', InsurgencyCommands.status );
console.log( '  Say command:', InsurgencyCommands.say( 'Hello World' ) );
console.log( '  Kick command:', InsurgencyCommands.kick( 'player123', 'reason' ) );
console.log( '  Ban command:', InsurgencyCommands.ban( 'player456', 60, 'cheating' ) );

// Test stats
const stats = client.getStats();
console.log( '📈 Stats:', {
    connected: stats.connected,
    state: stats.state,
    commandsSent: stats.commandsSent
} );

// Clean up
client.destroy();
console.log( '🏁 Build test completed successfully!' );