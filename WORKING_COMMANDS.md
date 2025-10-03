# Insurgency: Sandstorm RCON Commands - Working Solution

## The Problem

You were experiencing issues with RCON commands because **Insurgency: Sandstorm has a much more limited set of RCON commands** compared to other Source engine games. Commands like `status`, `stats`, `fps`, etc. simply don't exist in Insurgency: Sandstorm.

## ✅ Commands That Actually Work

Based on the server's `help` output, here are the **only** commands available:

### Information Commands

- ✅ `help` - Lists all available commands
- ✅ `listplayers` - Lists currently connected players
- ✅ `listbans` - Shows the ban list
- ✅ `maps` - Lists available maps
- ✅ `scenarios` - Lists available scenarios/game modes
- ✅ `listgamemodeproperties` - Shows current game mode properties

### Player Management

- ✅ `kick <player> [reason]` - Kick a player
- ✅ `ban <player> [duration] [reason]` - Temporarily ban a player
- ✅ `permban <player> [reason]` - Permanently ban a player
- ✅ `banid <netid> [duration] [reason]` - Ban by Steam ID
- ✅ `unban <netid>` - Remove a ban

### Server Control

- ✅ `say <message>` - Send message to all players (you already knew this worked)
- ✅ `restartround [0|1]` - Restart the current round (0 = no team swap, 1 = swap teams)

### Map/Level Control

- ✅ `travel <url>` - Change to a different level
- ✅ `travelscenario <scenario>` - Change to a specific scenario

### Game Settings

- ✅ `gamemodeproperty <property> [value]` - Get or set game mode properties

## ❌ Commands That DON'T Work

These commands don't exist in Insurgency: Sandstorm:

- ❌ `status` - No equivalent
- ❌ `stats` - No equivalent
- ❌ `fps` - No equivalent
- ❌ `listbots` - No equivalent
- ❌ `listadmins` - No equivalent
- ❌ `sv_*` commands - No equivalent
- ❌ `broadcast` - Use `say` instead
- ❌ `changemap`/`changeScenario` - Use `travel`/`travelscenario` instead

## Updated Code Examples

### Basic Usage

\`\`\`typescript
import { RconClient, InsurgencyCommands, autoLoadEnv, getEnv } from './src/index';

autoLoadEnv();

const client = new RconClient({
host: getEnv('RCON_HOST', '127.0.0.1')!,
port: parseInt(getEnv('RCON_PORT', '27015')!),
password: getEnv('RCON_PASSWORD')!,
timeout: 5000
});

await client.connect();

// Get help - shows all available commands
const help = await client.execute(InsurgencyCommands.help);
console.log(help.body);

// List maps
const maps = await client.execute(InsurgencyCommands.maps);
const mapList = maps.body.trim().split('\\n');
console.log('Available maps:', mapList);

// List current players
const players = await client.execute(InsurgencyCommands.listPlayers);
console.log(players.body);

// Send message
await client.execute(InsurgencyCommands.say('Hello everyone!'));

// Change map
await client.execute(InsurgencyCommands.travelScenario('Scenario_Farmhouse_Checkpoint_Security'));
\`\`\`

### Working Commands Object

The updated `InsurgencyCommands` object now only includes commands that actually exist:

\`\`\`typescript
export const InsurgencyCommands = {
// Information
help: 'help',
listPlayers: 'listplayers',
listBans: 'listbans',
maps: 'maps',
scenarios: 'scenarios',
listGamemodeProperties: 'listgamemodeproperties',

    // Player management
    kick: (player: string, reason?: string) => \`kick \${player}\${reason ? \` \${reason}\` : ''}\`,
    ban: (player: string, duration?: number, reason?: string) =>
        \`ban \${player}\${duration ? \` \${duration}\` : ''}\${reason ? \` \${reason}\` : ''}\`,
    permban: (player: string, reason?: string) =>
        \`permban \${player}\${reason ? \` \${reason}\` : ''}\`,
    unban: (netId: string) => \`unban \${netId}\`,

    // Server control
    say: (message: string) => \`say \${message}\`,
    restartRound: (swapTeams = false) => \`restartround \${swapTeams ? 1 : 0}\`,

    // Map control
    travel: (travelUrl: string) => \`travel \${travelUrl}\`,
    travelScenario: (scenario: string) => \`travelscenario \${scenario}\`,

    // Game settings
    getGamemodeProperty: (property: string) => \`gamemodeproperty \${property}\`,
    setGamemodeProperty: (property: string, value: string|number) =>
        \`gamemodeproperty \${property} \${value}\`

};
\`\`\`

## Key Takeaways

1. **Your RCON client is working perfectly** - the issue was trying commands that don't exist
2. **Use `help` command first** to see what's available on any server
3. **Insurgency: Sandstorm is more limited** than other Source games for RCON
4. **Focus on the available commands** - they're sufficient for basic server management

The updated code now only uses commands that actually work, so you should see proper responses for all operations!
