/**
 * Simple Chat Watcher for Insurgency: Sandstorm
 * Monitors log files for real-time chat detection
 */

import { watch } from 'fs';
import { readFileSync, existsSync } from 'fs';
import type { ChatMessage, ChatWatcherConfig } from './types.js';
import { UE4LogParser } from './ue4-parser.js';

export class SimpleChatWatcher {
    private config: ChatWatcherConfig;
    private lastPosition = 0;
    private watcher: any = null;

    constructor ( config: ChatWatcherConfig ) {
        this.config = config;

        if ( !existsSync( config.logFilePath ) )
        {
            throw new Error( `Log file not found: ${ config.logFilePath }` );
        }
    }

    start (): void {
        console.log( `📋 Starting chat watcher for: ${ this.config.logFilePath }` );

        // Get initial file size
        try
        {
            const stats = require( 'fs' ).statSync( this.config.logFilePath );
            this.lastPosition = stats.size;
            console.log( `📊 Starting from position ${ this.lastPosition } bytes` );
        } catch ( error )
        {
            this.lastPosition = 0;
        }

        // Watch for changes
        this.watcher = watch( this.config.logFilePath, ( eventType ) => {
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
            const fileContent = readFileSync( this.config.logFilePath, 'utf8' );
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
        // Try to parse chat message
        const chatMessage = UE4LogParser.parseChatMessage( line );
        if ( chatMessage )
        {
            console.log( `💬 [${ chatMessage.channel }] ${ chatMessage.player }: ${ chatMessage.message }` );

            if ( this.config.onChatMessage )
            {
                this.config.onChatMessage( chatMessage );
            }
            return;
        }

        // Check for RCON commands
        const rconMatch = line.match( /^\[([^\]]+)\]\[\s*\d+\]LogRcon:\s*(.+?)\s*<<\s*(.+)$/ );
        if ( rconMatch )
        {
            const [ , timestamp, source, command ] = rconMatch;
            console.log( `🔧 RCON: ${ source } executed "${ command }"` );

            if ( this.config.onRconCommand )
            {
                this.config.onRconCommand( command, source );
            }
            return;
        }

        // Check for player connections/disconnections
        this.checkPlayerEvents( line );

        // Debug potential chat lines
        if ( UE4LogParser.isPotentialChatLine( line ) )
        {
            console.log( `🔍 Potential chat line: ${ line.substring( 0, 100 ) }...` );
        }
    }

    private checkPlayerEvents ( line: string ): void {
        // Player connection patterns
        const connectPatterns = [
            /^\[([^\]]+)\]\[\s*\d+\]LogNet:\s*.*?player.*?(.+?)\s+connected/i,
            /^\[([^\]]+)\]\[\s*\d+\]LogGameMode:\s*.*?player.*?(.+?)\s+joined/i,
        ];

        for ( const pattern of connectPatterns )
        {
            const match = line.match( pattern );
            if ( match )
            {
                const [ , timestamp, player ] = match;
                console.log( `👋 Player connected: ${ player }` );

                if ( this.config.onPlayerJoin )
                {
                    this.config.onPlayerJoin( player.trim() );
                }
                return;
            }
        }

        // Player disconnection patterns
        const disconnectPatterns = [
            /^\[([^\]]+)\]\[\s*\d+\]LogNet:\s*.*?player.*?(.+?)\s+disconnected/i,
            /^\[([^\]]+)\]\[\s*\d+\]LogGameMode:\s*.*?player.*?(.+?)\s+left/i
        ];

        for ( const pattern of disconnectPatterns )
        {
            const match = line.match( pattern );
            if ( match )
            {
                const [ , timestamp, player ] = match;
                console.log( `👋 Player disconnected: ${ player }` );

                if ( this.config.onPlayerLeave )
                {
                    this.config.onPlayerLeave( player.trim() );
                }
                return;
            }
        }
    }
}