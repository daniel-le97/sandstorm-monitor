export interface ChatMessage {
    timestamp: Date;
    player: string;
    steamId?: string;
    channel: 'All' | 'Team' | 'Squad' | 'Admin' | 'RCON';
    message: string;
}

export interface ChatWatcherConfig {
    logFilePath: string;
    onChatMessage?: ( message: ChatMessage ) => void;
    onPlayerJoin?: ( player: string ) => void;
    onPlayerLeave?: ( player: string ) => void;
    onRconCommand?: ( command: string, source: string ) => void;
}