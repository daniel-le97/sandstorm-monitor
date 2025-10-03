/**
 * Test suite for the RCON client
 */

import { describe, it, expect, beforeEach, afterEach } from 'bun:test';
import { RconClient, RconProtocol, InsurgencyCommands, RateLimiter, CommandHistory } from '../src/index.js';
import { RconPacketType, RconClientState } from '../src/types.js';

describe( 'RconProtocol', () => {
    it( 'should encode auth packet correctly', () => {
        const packet = RconProtocol.createAuthPacket( 1, 'test123' );
        const buffer = RconProtocol.encode( packet );

        expect( buffer.length ).toBeGreaterThan( 14 ); // Minimum packet size
        expect( buffer.readInt32LE( 4 ) ).toBe( 1 ); // Packet ID
        expect( buffer.readInt32LE( 8 ) ).toBe( RconPacketType.SERVERDATA_AUTH ); // Auth type
    } );

    it( 'should encode command packet correctly', () => {
        const packet = RconProtocol.createCommandPacket( 2, 'status' );
        const buffer = RconProtocol.encode( packet );

        expect( buffer.length ).toBeGreaterThan( 14 );
        expect( buffer.readInt32LE( 4 ) ).toBe( 2 ); // Packet ID
        expect( buffer.readInt32LE( 8 ) ).toBe( RconPacketType.SERVERDATA_EXECCOMMAND ); // Command type
    } );

    it( 'should decode packet correctly', () => {
        const originalPacket = RconProtocol.createAuthPacket( 42, 'password123' );
        const buffer = RconProtocol.encode( originalPacket );
        const decoded = RconProtocol.decode( buffer );

        expect( decoded ).toHaveLength( 1 );
        expect( decoded[ 0 ].id ).toBe( 42 );
        expect( decoded[ 0 ].type ).toBe( RconPacketType.SERVERDATA_AUTH );
        expect( decoded[ 0 ].body ).toBe( 'password123' );
    } );

    it( 'should validate packets', () => {
        const validPacket = { id: 1, type: RconPacketType.SERVERDATA_AUTH, body: 'test' };
        const invalidPacket1 = { id: -1, type: RconPacketType.SERVERDATA_AUTH, body: 'test' };
        const invalidPacket2 = { id: 1, type: 999 as any, body: 'test' };

        expect( RconProtocol.validatePacket( validPacket ) ).toBe( true );
        expect( RconProtocol.validatePacket( invalidPacket1 ) ).toBe( false );
        expect( RconProtocol.validatePacket( invalidPacket2 ) ).toBe( false );
    } );
} );

describe( 'RconClient', () => {
    let client: RconClient;

    beforeEach( () => {
        client = new RconClient( {
            host: '127.0.0.1',
            port: 27015,
            password: 'test123'
        } );
    } );

    afterEach( () => {
        if ( client )
        {
            client.destroy();
        }
    } );

    it( 'should initialize with correct state', () => {
        expect( client.getState() ).toBe( RconClientState.DISCONNECTED );
        expect( client.isReady() ).toBe( false );
    } );

    it( 'should throw error for invalid config', () => {
        expect( () => {
            new RconClient( {
                host: '',
                port: 27015,
                password: 'test'
            } );
        } ).toThrow( 'Host is required' );

        expect( () => {
            new RconClient( {
                host: '127.0.0.1',
                port: 0,
                password: 'test'
            } );
        } ).toThrow( 'Valid port is required' );

        expect( () => {
            new RconClient( {
                host: '127.0.0.1',
                port: 27015,
                password: ''
            } );
        } ).toThrow( 'Password is required' );
    } );

    it( 'should reject execute when not authenticated', async () => {
        await expect( client.execute( 'status' ) ).rejects.toThrow( 'Cannot execute command' );
    } );

    it( 'should reject empty commands', async () => {
        // Mock authenticated state for this test
        ( client as any ).state = RconClientState.AUTHENTICATED;

        await expect( client.execute( '' ) ).rejects.toThrow( 'Command cannot be empty' );
        await expect( client.execute( '   ' ) ).rejects.toThrow( 'Command cannot be empty' );
    } );
} );

describe( 'InsurgencyCommands', () => {
    it( 'should generate correct kick command', () => {
        expect( InsurgencyCommands.kick( 'player123' ) ).toBe( 'kick player123' );
        expect( InsurgencyCommands.kick( 'player123', 'cheating' ) ).toBe( 'kick player123 cheating' );
    } );

    it( 'should generate correct ban command', () => {
        expect( InsurgencyCommands.ban( 'player123' ) ).toBe( 'ban player123' );
        expect( InsurgencyCommands.ban( 'player123', 60 ) ).toBe( 'ban player123 60' );
        expect( InsurgencyCommands.ban( 'player123', 60, 'griefing' ) ).toBe( 'ban player123 60 griefing' );
    } );

    it( 'should generate correct say command', () => {
        expect( InsurgencyCommands.say( 'Hello world' ) ).toBe( 'say Hello world' );
    } );

    it( 'should generate correct map change command', () => {
        expect( InsurgencyCommands.changeMap( 'Ministry' ) ).toBe( 'changemap Ministry' );
    } );
} );

describe( 'RateLimiter', () => {
    it( 'should allow execution initially', () => {
        const limiter = new RateLimiter( 5, 1000 );
        expect( limiter.canExecute() ).toBe( true );
    } );

    it( 'should enforce rate limit', () => {
        const limiter = new RateLimiter( 2, 1000 );

        // First two should be allowed
        expect( limiter.canExecute() ).toBe( true );
        limiter.recordExecution();
        expect( limiter.canExecute() ).toBe( true );
        limiter.recordExecution();

        // Third should be blocked
        expect( limiter.canExecute() ).toBe( false );
    } );

    it( 'should reset after time window', async () => {
        const limiter = new RateLimiter( 1, 50 ); // 1 command per 50ms

        limiter.recordExecution();
        expect( limiter.canExecute() ).toBe( false );

        await new Promise( resolve => setTimeout( resolve, 60 ) );
        expect( limiter.canExecute() ).toBe( true );
    } );

    it( 'should calculate wait time correctly', () => {
        const limiter = new RateLimiter( 1, 1000 );
        limiter.recordExecution();

        const waitTime = limiter.getWaitTime();
        expect( waitTime ).toBeGreaterThan( 0 );
        expect( waitTime ).toBeLessThanOrEqual( 1000 );
    } );
} );

describe( 'CommandHistory', () => {
    it( 'should add commands to history', () => {
        const history = new CommandHistory( 5 );
        const response = { id: 1, body: 'OK', timestamp: new Date() };

        history.add( 'status', response );
        expect( history.getHistory() ).toHaveLength( 1 );
        expect( history.getHistory()[ 0 ].command ).toBe( 'status' );
    } );

    it( 'should maintain max history size', () => {
        const history = new CommandHistory( 2 );
        const response = { id: 1, body: 'OK', timestamp: new Date() };

        history.add( 'cmd1', response );
        history.add( 'cmd2', response );
        history.add( 'cmd3', response );

        expect( history.getHistory() ).toHaveLength( 2 );
        expect( history.getHistory()[ 0 ].command ).toBe( 'cmd3' ); // Most recent first
        expect( history.getHistory()[ 1 ].command ).toBe( 'cmd2' );
    } );

    it( 'should filter successful/failed commands', () => {
        const history = new CommandHistory( 10 );
        const successResponse = { id: 1, body: 'OK', timestamp: new Date() };
        const errorResponse = { id: 2, body: 'Error: Invalid command', timestamp: new Date() };

        history.add( 'good_cmd', successResponse );
        history.add( 'bad_cmd', errorResponse );

        expect( history.getSuccessful() ).toHaveLength( 1 );
        expect( history.getFailed() ).toHaveLength( 1 );
    } );

    it( 'should clear history', () => {
        const history = new CommandHistory( 5 );
        const response = { id: 1, body: 'OK', timestamp: new Date() };

        history.add( 'cmd1', response );
        history.add( 'cmd2', response );

        expect( history.getHistory() ).toHaveLength( 2 );

        history.clear();
        expect( history.getHistory() ).toHaveLength( 0 );
    } );
} );

describe( 'Integration Tests', () => {
    it( 'should handle packet encoding/decoding round trip', () => {
        const commands = [
            { id: 1, type: RconPacketType.SERVERDATA_AUTH, body: 'password123' },
            { id: 2, type: RconPacketType.SERVERDATA_EXECCOMMAND, body: 'status' },
            { id: 3, type: RconPacketType.SERVERDATA_RESPONSE_VALUE, body: 'Server response here' }
        ];

        for ( const cmd of commands )
        {
            const encoded = RconProtocol.encode( cmd );
            const decoded = RconProtocol.decode( encoded );

            expect( decoded ).toHaveLength( 1 );
            expect( decoded[ 0 ] ).toEqual( cmd );
        }
    } );

    it( 'should handle multiple packets in single buffer', () => {
        const packet1 = RconProtocol.createAuthPacket( 1, 'pass1' );
        const packet2 = RconProtocol.createCommandPacket( 2, 'status' );

        const buffer1 = RconProtocol.encode( packet1 );
        const buffer2 = RconProtocol.encode( packet2 );
        const combined = Buffer.concat( [ buffer1, buffer2 ] );

        const decoded = RconProtocol.decode( combined );
        expect( decoded ).toHaveLength( 2 );
        expect( decoded[ 0 ].id ).toBe( 1 );
        expect( decoded[ 1 ].id ).toBe( 2 );
    } );
} );