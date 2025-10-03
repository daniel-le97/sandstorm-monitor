/**
 * Insurgency: Sandstorm Chat Monitor (Lazy RCON Strategy)
 * Solves 10-second timeout by connecting only when needed
 */

import { watch } from 'fs';
import { readFileSync, existsSync } from 'fs';
import { RconClient, InsurgencyCommands, autoLoadEnv, getEnv } from '../src/index.js';

autoLoadEnv(); // Load .env if in Node.js

// RCON Configuration
const CONFIG = {
    host: getEnv( 'RCON_HOST', '127.0.0.1' )!,
    port: parseInt( getEnv( 'RCON_PORT', '27015' )! ),
    password: getEnv( 'RCON_PASSWORD', 'defaultpassword' )!,
    logPath: getEnv( 'LOG_PATH', './default.log' )!,
    timeout: 5000,
    reconnectDelay: 3000,
    maxReconnectAttempts: 2
};

// Lazy RCON execution - connect, execute, disconnect
async function executeRconCommand ( message: string, description: string ): Promise<void> {
    try
    {
        const client = new RconClient( CONFIG );
        await client.connect();
        await client.execute( InsurgencyCommands.say( message ) );
        await client.disconnect();
        console.log( `🤖 ${ description }` );
    } catch ( error )
    {
        console.log( `❌ RCON failed (${ description }): ${ ( error as Error ).message }` );
    }
}

class SimpleChatWatcher {
    private logFilePath: string;
    private lastPosition = 0;
    private watcher: any = null;
    private lastCommandTime = 0;
    private readonly COOLDOWN = 2000; // 2 second cooldown

    constructor ( logFilePath: string ) {
        this.logFilePath = logFilePath;

        if ( !existsSync( logFilePath ) )
        {
            throw new Error( `Log file not found: ${ logFilePath }` );
        }
    }

    start (): void {
        console.log( `📋 Starting chat watcher for: ${ this.logFilePath }` );

        // Get initial file size
        try
        {
            const stats = require( 'fs' ).statSync( this.logFilePath );
            this.lastPosition = stats.size;
            console.log( `📊 Starting from position ${ this.lastPosition } bytes` );
        } catch ( error )
        {
            this.lastPosition = 0;
        }

        // Watch for changes
        this.watcher = watch( this.logFilePath, ( eventType ) => {
            if ( eventType === 'change' )
            {
                this.processNewLines();
            }
        } );

        console.log( '✅ Chat watcher started' );
    }

    stop (): void {
        if ( this.watcher )
        {
            this.watcher.close();
            this.watcher = null;
            console.log( '🛑 Chat watcher stopped' );
        }
    }

    private processNewLines (): void {
        try
        {
            const fileContent = readFileSync( this.logFilePath, 'utf8' );
            const newContent = fileContent.slice( this.lastPosition );

            if ( newContent.length === 0 ) return;

            const lines = newContent.split( '\n' ).filter( line => line.trim() );

            for ( const line of lines )
            {
                this.processLine( line );
            }

            this.lastPosition = fileContent.length;
        } catch ( error )
        {
            console.error( 'Error reading log:', ( error as Error ).message );
        }
    }

    private processLine ( line: string ): void {
        // Chat pattern: LogChat: Display: PlayerName(SteamID64) Global Chat: message
        const chatMatch = line.match( /^\[([^\]]+)\]\[\s*\d+\]LogChat:\s*Display:\s*(.+?)\((\d+)\)\s+Global\s+Chat:\s*(.+)$/ );

        if ( chatMatch )
        {
            const [ , timestamp, player, steamId, message ] = chatMatch;

            console.log( `💬 [All] ${ player }: ${ message }` );

            // Handle commands with rate limiting
            const now = Date.now();
            if ( now - this.lastCommandTime >= this.COOLDOWN )
            {
                this.handleChatMessage( player, message );
                this.lastCommandTime = now;
            } else
            {
                console.log( '🚦 Rate limit active, skipping command' );
            }
            return; // Exit early if chat was matched
        }

        // Debug potential chat lines (only show if not already matched above)
        if ( line.toLowerCase().includes( 'logchat: display:' ) )
        {
            console.log( `🔍 Unmatched chat line: ${ line }` );
            console.log( `🔧 Line length: ${ line.length }, ends with: "${ line.slice( -5 ) }"` );

            // Try multiple regex patterns
            const patterns = [
                /^\[([^\]]+)\]\[\s*\d+\]LogChat:\s*Display:\s*(.+?)\((\d+)\)\s+Global\s+Chat:\s*(.+)$/,
                /^\[([^\]]+)\]\[\s*\d+\]LogChat:\s*Display:\s*(.+?)\((\d+)\)\s+Global\s+Chat:\s*(.+)$/m,
                /LogChat:\s*Display:\s*(.+?)\((\d+)\)\s+Global\s+Chat:\s*(.+)/
            ];

            for ( let i = 0; i < patterns.length; i++ )
            {
                const testMatch = patterns[ i ].exec( line.trim() );
                if ( testMatch )
                {
                    console.log( `✅ Pattern ${ i + 1 } matched!`, testMatch.slice( 1, 5 ) );
                    // Manually trigger the chat handler
                    if ( testMatch.length >= 4 )
                    {
                        const player = testMatch[ testMatch.length === 5 ? 2 : 1 ];
                        const message = testMatch[ testMatch.length === 5 ? 4 : 3 ];
                        console.log( `💬 [All] ${ player }: ${ message }` );

                        const now = Date.now();
                        if ( now - this.lastCommandTime >= this.COOLDOWN )
                        {
                            this.handleChatMessage( player, message );
                            this.lastCommandTime = now;
                        }
                    }
                    return;
                }
            }
            console.log( `❌ All regex patterns failed` );
        }
    }

    private async handleChatMessage ( player: string, message: string ): Promise<void> {
        const msg = message.toLowerCase();

        if ( msg.includes( '!rank' ) )
        {
            await executeRconCommand( 'hello', `Responded to !rank from ${ player }` );
        }

        if ( msg.includes( 'hello' ) || msg.includes( 'hi' ) )
        {
            await executeRconCommand( `Hello ${ player }! Welcome!`, `Greeted ${ player }` );
        }

        if ( msg.includes( 'help' ) )
        {
            await executeRconCommand( `${ player }, type !commands for help`, `Sent help to ${ player }` );
        }
    }
}

// Main function
async function startSimpleChatMonitor () {
    console.log( '🎮 Simple Chat Monitor (Lazy RCON Strategy)' );
    console.log( '📡 No persistent connections - connects only when needed' );
    console.log( '✅ Solves 10-second timeout issue\n' );

    const watcher = new SimpleChatWatcher(
        CONFIG.logPath
    );

    watcher.start();

    // Graceful shutdown
    process.on( 'SIGINT', () => {
        console.log( '\n🛑 Shutting down...' );
        watcher.stop();
        process.exit( 0 );
    } );

    console.log( '🎮 Chat monitoring active!' );
    console.log( '💭 Try typing "!rank", "hello", or "help" in game chat' );
    console.log( '   Press Ctrl+C to stop.\n' );
}

// Export and run
export { SimpleChatWatcher, startSimpleChatMonitor };

if ( import.meta.main )
{
    startSimpleChatMonitor().catch( console.error );
}