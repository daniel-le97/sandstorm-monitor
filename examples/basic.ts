/**
 * Basic RCON Client Usage Example for Insurgency: Sandstorm
 * This example shows how to connect to an Insurgency: Sandstorm server and execute the available commands
 */

import { RconClient, InsurgencyCommands, parsePlayerList, autoLoadEnv, getEnv } from '../src/index';

// Load environment variables
autoLoadEnv();

async function basicExample () {
    // Create client instance
    const client = new RconClient( {
        host: getEnv( 'RCON_HOST', '127.0.0.1' )!,
        port: parseInt( getEnv( 'RCON_PORT', '27015' )! ),
        password: getEnv( 'RCON_PASSWORD', 'defaultpassword' )!,
        timeout: 5000,              // Command timeout
        reconnectDelay: 3000,       // Delay between reconnection attempts
        maxReconnectAttempts: 5     // Maximum reconnection attempts
    } );

    // Set up event listeners
    client.on( 'connect', () => {
        console.log( '🔌 Connected to server' );
    } );

    client.on( 'authenticated', () => {
        console.log( '🔐 Authenticated successfully' );
    } );

    client.on( 'disconnect', ( error ) => {
        console.log( '❌ Disconnected:', error?.message || 'Clean disconnect' );
    } );

    client.on( 'error', ( error ) => {
        console.error( '💥 Error:', error.message );
    } );

    client.on( 'command', ( command, response ) => {
        console.log( `📤 Command: ${ command }` );
        const preview = response.body.length > 100 ? response.body.substring( 0, 100 ) + '...' : response.body;
        console.log( `📥 Response (${ response.body.length } chars): ${ preview }` );
    } );

    try
    {
        // Connect to server
        await client.connect();
        console.log( '✅ Client is ready!' );

        // Show available commands (this works!)
        console.log( '\n--- Available Commands ---' );
        const helpResponse = await client.execute( InsurgencyCommands.help );
        console.log( helpResponse.body );

        // List current players (this works!)
        console.log( '\n--- Current Players ---' );
        const playersResponse = await client.execute( InsurgencyCommands.listPlayers );
        console.log( playersResponse.body );

        // Try to parse players (may not work perfectly due to format complexity)
        try
        {
            const players = parsePlayerList( playersResponse );
            console.log( `Parsed ${ players.length } players` );
        } catch ( parseError )
        {
            console.log( 'Note: Player parsing needs improvement for this server format' );
        }

        // Show available maps (this works!)
        console.log( '\n--- Available Maps ---' );
        const mapsResponse = await client.execute( InsurgencyCommands.maps );
        const mapList = mapsResponse.body.trim().split( '\n' ).filter( line => line.trim() );
        console.log( `Available maps (${ mapList.length }):`, mapList.join( ', ' ) );

        // Show current bans (this works!)
        console.log( '\n--- Ban List ---' );
        const bansResponse = await client.execute( InsurgencyCommands.listBans );
        if ( bansResponse.body.trim() )
        {
            console.log( bansResponse.body );
        } else
        {
            console.log( 'No active bans' );
        }

        // Send a message to all players (this works!)
        console.log( '\n--- Broadcasting Message ---' );
        await client.execute( InsurgencyCommands.say( 'Hello from updated RCON client!' ) );
        console.log( '✅ Message sent to all players' );

        // Show some scenarios (this works!)
        console.log( '\n--- Sample Scenarios ---' );
        const scenariosResponse = await client.execute( InsurgencyCommands.scenarios );
        const scenarios = scenariosResponse.body.trim().split( '\n' ).slice( 0, 5 ); // Show first 5
        console.log( 'Sample scenarios:' );
        scenarios.forEach( scenario => {
            if ( scenario.trim() ) console.log( `  ${ scenario }` );
        } );

        // Show client statistics
        console.log( '\n--- Client Stats ---' );
        const clientStats = client.getStats();
        console.log( 'Client Statistics:', clientStats );

    } catch ( error )
    {
        if ( error instanceof Error )
        {
            console.error( '❌ Failed:', error.message );
        } else
        {
            console.error( '❌ Failed:', error );
        }
    } finally
    {
        // Clean disconnect
        await client.disconnect();
        console.log( '👋 Disconnected gracefully' );
    }
}

// Run the example
if ( import.meta.main )
{
    basicExample().catch( console.error );
}

export { basicExample };