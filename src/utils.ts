import type { RconResponse } from './types.js';

/**
 * Utility functions for RCON operations
 */

/**
 * Available Insurgency: Sandstorm RCON commands
 * Based on server's 'help' command output - only includes commands that actually work
 */
export const InsurgencyCommands = {
    // Information Commands
    help: 'help',
    listPlayers: 'listplayers',
    listBans: 'listbans',
    maps: 'maps',
    scenarios: 'scenarios',
    listGamemodeProperties: 'listgamemodeproperties',

    // Player Management
    kick: ( player: string, reason?: string ) =>
        `kick ${ player }${ reason ? ` ${ reason }` : '' }`,
    ban: ( player: string, duration?: number, reason?: string ) =>
        `ban ${ player }${ duration ? ` ${ duration }` : '' }${ reason ? ` ${ reason }` : '' }`,
    permban: ( player: string, reason?: string ) =>
        `permban ${ player }${ reason ? ` ${ reason }` : '' }`,
    banid: ( netId: string, duration?: number, reason?: string ) =>
        `banid ${ netId }${ duration ? ` ${ duration }` : '' }${ reason ? ` ${ reason }` : '' }`,
    unban: ( netId: string ) => `unban ${ netId }`,

    // Server Control
    say: ( message: string ) => `say ${ message }`,
    restartRound: ( swapTeams: boolean = false ) => `restartround ${ swapTeams ? 1 : 0 }`,

    // Level/Map Control
    travel: ( travelUrl: string ) => `travel ${ travelUrl }`,
    travelScenario: ( scenario: string ) => `travelscenario ${ scenario }`,

    // Gamemode Properties
    getGamemodeProperty: ( property: string ) => `gamemodeproperty ${ property }`,
    setGamemodeProperty: ( property: string, value: string | number ) => `gamemodeproperty ${ property } ${ value }`,

    // Filtered queries
    helpFilter: ( filter: string ) => `help ${ filter }`,
    mapsFilter: ( filter: string ) => `maps ${ filter }`,
    scenariosFilter: ( filter: string ) => `scenarios ${ filter }`,
    gamemodePropertiesFilter: ( filter: string ) => `listgamemodeproperties ${ filter }`
} as const;

/**
 * Parse player list response from 'listplayers' command
 */
export interface Player {
    id: number;
    name: string;
    steamId: string;
    team: string;
    score: number;
    ping: number;
    connected: string;
}

export function parsePlayerList ( response: RconResponse ): Player[] {
    const lines = response.body.split( '\n' ).filter( line => line.trim() );
    const players: Player[] = [];

    for ( const line of lines )
    {
        // Skip header line and separator lines
        if ( line.includes( 'ID' ) || line.includes( '===' ) || line.trim() === '' )
        {
            continue;
        }

        // Try to parse Insurgency: Sandstorm format
        // Format appears to be: ID | Name | NetID | IP | Score | ... (pipe-separated)
        const parts = line.split( '|' ).map( part => part.trim() );

        if ( parts.length >= 5 && parts[ 0 ].match( /^\d+$/ ) )
        {
            const id = parseInt( parts[ 0 ] );
            const name = parts[ 1 ];
            const netId = parts[ 2 ];
            const ip = parts[ 3 ];
            const score = parseInt( parts[ 4 ] ) || 0;

            // Only include players with actual names (not empty slots)
            if ( name && name.trim() && netId && netId !== 'None:INVALID' )
            {
                players.push( {
                    id,
                    name: name.trim(),
                    steamId: netId,
                    team: 'Unknown', // Team info not clearly in this format
                    score,
                    ping: 0, // Ping info not clearly available in this format
                    connected: ip || 'Unknown'
                } );
            }
        }
    }

    return players;
}

/**
 * Parse server status response
 */
export interface ServerStatus {
    hostname: string;
    version: string;
    map: string;
    players: string;
    maxPlayers: number;
    bots: number;
    serverType: string;
    environment: string;
    vac: boolean;
    mode: string;
}

export function parseServerStatus ( response: RconResponse ): Partial<ServerStatus> {
    const lines = response.body.split( '\n' );
    const status: Partial<ServerStatus> = {};

    for ( const line of lines )
    {
        const trimmed = line.trim();

        if ( trimmed.includes( 'hostname:' ) )
        {
            status.hostname = trimmed.split( 'hostname:' )[ 1 ]?.trim();
        } else if ( trimmed.includes( 'version :' ) )
        {
            status.version = trimmed.split( 'version :' )[ 1 ]?.trim();
        } else if ( trimmed.includes( 'map     :' ) )
        {
            status.map = trimmed.split( 'map     :' )[ 1 ]?.trim();
        } else if ( trimmed.includes( 'players :' ) )
        {
            const playerInfo = trimmed.split( 'players :' )[ 1 ]?.trim();
            if ( playerInfo )
            {
                const match = playerInfo.match( /(\d+) \((\d+) max\) \((\d+) bots\)/ );
                if ( match && match.length >= 4 )
                {
                    const [ , currentPlayers, maxPlayers, bots ] = match;
                    if ( currentPlayers && maxPlayers && bots )
                    {
                        status.players = currentPlayers;
                        status.maxPlayers = parseInt( maxPlayers );
                        status.bots = parseInt( bots );
                    }
                }
            }
        }
    }

    return status;
}

/**
 * Command response parser utility
 */
export class ResponseParser {
    /**
     * Check if response indicates success
     */
    static isSuccess ( response: RconResponse ): boolean {
        const body = response.body.toLowerCase();
        return !body.includes( 'error' ) &&
            !body.includes( 'failed' ) &&
            !body.includes( 'invalid' ) &&
            !body.includes( 'unknown command' );
    }

    /**
     * Extract error message from response
     */
    static getError ( response: RconResponse ): string | null {
        const body = response.body.toLowerCase();

        if ( body.includes( 'error' ) )
        {
            return response.body;
        }

        if ( body.includes( 'failed' ) )
        {
            return response.body;
        }

        if ( body.includes( 'invalid' ) )
        {
            return response.body;
        }

        if ( body.includes( 'unknown command' ) )
        {
            return 'Unknown command';
        }

        return null;
    }

    /**
     * Clean response body by removing extra whitespace and formatting
     */
    static clean ( response: RconResponse ): string {
        return response.body
            .split( '\n' )
            .map( line => line.trim() )
            .filter( line => line.length > 0 )
            .join( '\n' );
    }
}

/**
 * Rate limiter for commands
 */
export class RateLimiter {
    private commandTimes: number[] = [];
    private maxCommands: number;
    private timeWindow: number;

    constructor ( maxCommands: number = 10, timeWindowMs: number = 1000 ) {
        this.maxCommands = maxCommands;
        this.timeWindow = timeWindowMs;
    }

    /**
     * Check if command can be executed
     */
    canExecute (): boolean {
        const now = Date.now();

        // Remove old entries
        this.commandTimes = this.commandTimes.filter(
            time => now - time < this.timeWindow
        );

        return this.commandTimes.length < this.maxCommands;
    }

    /**
     * Record command execution
     */
    recordExecution (): void {
        this.commandTimes.push( Date.now() );
    }

    /**
     * Get time until next command can be executed
     */
    getWaitTime (): number {
        if ( this.canExecute() )
        {
            return 0;
        }

        const oldestCommand = Math.min( ...this.commandTimes );
        return this.timeWindow - ( Date.now() - oldestCommand );
    }

    /**
     * Reset the rate limiter
     */
    reset (): void {
        this.commandTimes = [];
    }
}

/**
 * Command history manager
 */
export class CommandHistory {
    private history: Array<{
        command: string;
        response: RconResponse;
        timestamp: Date;
        success: boolean;
    }> = [];
    private maxHistory: number;

    constructor ( maxHistory: number = 100 ) {
        this.maxHistory = maxHistory;
    }

    /**
     * Add command to history
     */
    add ( command: string, response: RconResponse ): void {
        this.history.unshift( {
            command,
            response,
            timestamp: new Date(),
            success: ResponseParser.isSuccess( response )
        } );

        if ( this.history.length > this.maxHistory )
        {
            this.history = this.history.slice( 0, this.maxHistory );
        }
    }

    /**
     * Get command history
     */
    getHistory (): typeof this.history {
        return [ ...this.history ];
    }

    /**
     * Get successful commands only
     */
    getSuccessful (): typeof this.history {
        return this.history.filter( item => item.success );
    }

    /**
     * Get failed commands only
     */
    getFailed (): typeof this.history {
        return this.history.filter( item => !item.success );
    }

    /**
     * Clear history
     */
    clear (): void {
        this.history = [];
    }

    /**
     * Get most recent command
     */
    getLast (): typeof this.history[ 0 ] | undefined {
        return this.history[ 0 ];
    }
}