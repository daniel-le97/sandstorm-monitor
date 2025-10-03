/**
 * UE4 Log Parser for Insurgency: Sandstorm
 * Parses UE4 log format: [timestamp][frame]LogCategory: Content
 */

import type { ChatMessage } from './types.js';

export class UE4LogParser {
    /**
     * Parse UE4 timestamp format: 2025.10.03-11.35.47:313
     */
    static parseTimestamp ( timestamp: string ): Date {
        try
        {
            const match = timestamp.match( /(\d{4})\.(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2}):(\d+)/ );
            if ( match )
            {
                const [ , year, month, day, hour, minute, second, ms ] = match;
                return new Date(
                    parseInt( year ),
                    parseInt( month ) - 1, // Month is 0-based
                    parseInt( day ),
                    parseInt( hour ),
                    parseInt( minute ),
                    parseInt( second ),
                    parseInt( ms )
                );
            }
        } catch ( error )
        {
            console.warn( 'Failed to parse timestamp:', timestamp );
        }

        return new Date(); // Fallback to current time
    }

    /**
     * Parse chat message from UE4 log line
     */
    static parseChatMessage ( line: string ): ChatMessage | null {
        const patterns = [
            // Global chat: LogChat: Display: PlayerName(SteamID64) Global Chat: message
            {
                regex: /^\[([^\]]+)\]\[\s*\d+\]LogChat:\s*Display:\s*(.+?)\((\d+)\)\s+Global\s+Chat:\s*(.+)$/,
                channel: 'All' as const
            },
            // Team chat: LogChat: Display: PlayerName(SteamID64) Team Chat: message
            {
                regex: /^\[([^\]]+)\]\[\s*\d+\]LogChat:\s*Display:\s*(.+?)\((\d+)\)\s+Team\s+Chat:\s*(.+)$/,
                channel: 'Team' as const
            },
            // Squad chat: LogChat: Display: PlayerName(SteamID64) Squad Chat: message
            {
                regex: /^\[([^\]]+)\]\[\s*\d+\]LogChat:\s*Display:\s*(.+?)\((\d+)\)\s+Squad\s+Chat:\s*(.+)$/,
                channel: 'Squad' as const
            }
        ];

        for ( const pattern of patterns )
        {
            const match = line.match( pattern.regex );
            if ( match )
            {
                const [ , timestamp, player, steamId, message ] = match;

                return {
                    timestamp: this.parseTimestamp( timestamp ),
                    player: player.trim(),
                    steamId: steamId,
                    channel: pattern.channel,
                    message: message.trim()
                };
            }
        }

        return null;
    }

    /**
     * Check if line contains potential chat content
     */
    static isPotentialChatLine ( line: string ): boolean {
        return line.toLowerCase().includes( 'logchat: display:' );
    }
}