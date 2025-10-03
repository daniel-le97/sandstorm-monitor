# Insurgency: Sandstorm Source RCON Client

A comprehensive, full-featured Source RCON client for Insurgency: Sandstorm server management, built for Node.js and Bun with TypeScript support.

## 🚀 Features

- **Full Source RCON Protocol Implementation** - Complete implementation of the Source RCON protocol
- **Auto-Reconnection** - Automatic reconnection with configurable retry logic
- **Command Queueing** - Intelligent command queueing and response matching
- **Event-Driven Architecture** - Rich event system for real-time monitoring
- **Rate Limiting** - Built-in rate limiting to prevent server overload
- **Command History** - Track and analyze command execution history
- **TypeScript Support** - Full TypeScript definitions and type safety
- **Connection Statistics** - Detailed connection and performance metrics
- **Insurgency-Specific Utilities** - Pre-built commands and response parsers
- **Server Management Bot** - Example automated server management bot
- **Cross-Platform** - Works with Node.js 16+ and Bun 1.0+

## 📦 Installation

```bash
# Using Bun
bun add insurgency-rcon-client

# Using npm
npm install insurgency-rcon-client

# Using yarn
yarn add insurgency-rcon-client
```

## 🔧 Quick Start

### Basic Usage

```typescript
import { RconClient, InsurgencyCommands } from "insurgency-rcon-client";

const client = new RconClient({
  host: "127.0.0.1",
  port: 27015,
  password: "your_rcon_password",
});

// Connect and execute commands
await client.connect();

// Get server status
const status = await client.execute(InsurgencyCommands.status);
console.log("Server Status:", status.body);

// List players
const players = await client.execute(InsurgencyCommands.listPlayers);
console.log("Players:", players.body);

// Send message to all players
await client.execute(InsurgencyCommands.say("Hello from RCON!"));

await client.disconnect();
```

### Advanced Usage with Events

```typescript
import {
  RconClient,
  InsurgencyCommands,
  parsePlayerList,
  RateLimiter,
  CommandHistory,
} from "insurgency-rcon-client";

const client = new RconClient({
  host: "your-server-ip",
  port: 27015,
  password: "your_rcon_password",
  timeout: 10000,
  reconnectDelay: 3000,
  maxReconnectAttempts: 5,
  keepAlive: true,
});

// Enable auto-reconnection
client.enableAutoReconnect();

// Set up event listeners
client.on("connect", () => {
  console.log("Connected to server");
});

client.on("authenticated", () => {
  console.log("Successfully authenticated");
});

client.on("command", (command, response) => {
  console.log(`Executed: ${command}`);
  console.log(`Response: ${response.body}`);
});

client.on("disconnect", (error) => {
  if (error) {
    console.log("Disconnected due to error:", error.message);
  }
});

await client.connect();
```

## 📚 API Reference

### RconClient

#### Constructor Options

```typescript
interface RconConfig {
  host: string; // Server IP address
  port: number; // RCON port (usually 27015)
  password: string; // RCON password
  timeout?: number; // Command timeout (default: 5000ms)
  reconnectDelay?: number; // Delay between reconnection attempts (default: 3000ms)
  maxReconnectAttempts?: number; // Max reconnection attempts (default: 5)
  encoding?: BufferEncoding; // Text encoding (default: 'ascii')
  tcpTimeout?: number; // TCP socket timeout (default: 30000ms)
  keepAlive?: boolean; // Enable TCP keep-alive (default: true)
  keepAliveInitialDelay?: number; // Keep-alive delay (default: 0)
}
```

#### Methods

- `connect(): Promise<void>` - Connect to the RCON server
- `disconnect(): Promise<void>` - Disconnect from the server
- `execute(command: string): Promise<RconResponse>` - Execute a command
- `getStats(): ConnectionStats` - Get connection statistics
- `getState(): RconClientState` - Get current client state
- `isReady(): boolean` - Check if ready to execute commands
- `enableAutoReconnect(): void` - Enable automatic reconnection
- `destroy(): void` - Destroy the client and clean up resources

#### Events

- `connect` - Connected to server
- `disconnect(error?)` - Disconnected from server
- `authenticated` - Successfully authenticated
- `authFailed(error)` - Authentication failed
- `command(command, response)` - Command executed
- `response(response)` - Response received
- `error(error)` - Error occurred
- `reconnecting(attempt, maxAttempts)` - Reconnection attempt
- `reconnected` - Successfully reconnected
- `reconnectFailed` - Reconnection failed
- `debug(message)` - Debug message

### Pre-built Commands

```typescript
// Server information
InsurgencyCommands.status
InsurgencyCommands.listPlayers
InsurgencyCommands.listBots
InsurgencyCommands.listAdmins

// Player management
InsurgencyCommands.kick(player, reason?)
InsurgencyCommands.ban(player, duration?, reason?)
InsurgencyCommands.unban(steamId)

// Communication
InsurgencyCommands.say(message)
InsurgencyCommands.broadcast(message)

// Map control
InsurgencyCommands.restartRound
InsurgencyCommands.changeMap(mapName)
InsurgencyCommands.changeScenario(scenarioName)

// Server settings
InsurgencyCommands.setMaxPlayers(count)
InsurgencyCommands.enableCheats
InsurgencyCommands.disableCheats
```

### Utility Classes

#### RateLimiter

```typescript
const limiter = new RateLimiter(10, 1000); // 10 commands per second

if (limiter.canExecute()) {
  limiter.recordExecution();
  await client.execute(command);
}
```

#### CommandHistory

```typescript
const history = new CommandHistory(100); // Keep last 100 commands

client.on("command", (command, response) => {
  history.add(command, response);
});

const recentCommands = history.getHistory();
const failedCommands = history.getFailed();
```

#### Response Parser

```typescript
import {
  ResponseParser,
  parsePlayerList,
  parseServerStatus,
} from "insurgency-rcon-client";

// Check if command succeeded
const success = ResponseParser.isSuccess(response);

// Parse structured data
const players = parsePlayerList(playersResponse);
const status = parseServerStatus(statusResponse);
```

## 🤖 Server Management Bot

The package includes a complete server management bot example:

```typescript
import { ServerBot } from "insurgency-rcon-client/examples/bot";

const bot = new ServerBot({
  rcon: {
    host: "127.0.0.1",
    port: 27015,
    password: "your_password",
  },
  rules: {
    maxPlayers: 28,
    autoMapRotation: true,
    mapRotationMinutes: 45,
    welcomeMessage: "Welcome {name}!",
    autoAnnouncements: ["Play the objective!", "Use teamwork!"],
    announcementIntervalMinutes: 15,
  },
});

await bot.start();
```

## 📋 Examples

Run the included examples:

```bash
# Basic usage example
bun run examples/basic.ts

# Advanced features example
bun run examples/advanced.ts

# Server management bot
bun run examples/bot.ts
```

## 🔐 Security Considerations

- **Never commit RCON passwords** to version control
- Use environment variables for sensitive configuration:
  ```typescript
  const client = new RconClient({
    host: process.env.RCON_HOST!,
    port: parseInt(process.env.RCON_PORT!),
    password: process.env.RCON_PASSWORD!,
  });
  ```
- Implement rate limiting to prevent server overload
- Use secure connections when possible (VPN/private networks)
- Regularly rotate RCON passwords

## 🐛 Error Handling

```typescript
try {
  await client.connect();
  const response = await client.execute("status");
} catch (error) {
  if (error.message.includes("Authentication failed")) {
    console.error("Invalid RCON password");
  } else if (error.message.includes("Connection timeout")) {
    console.error("Server is not responding");
  } else {
    console.error("Unexpected error:", error.message);
  }
}
```

## 📊 Connection Statistics

```typescript
const stats = client.getStats();
console.log({
  connected: stats.connected,
  authenticated: stats.authenticated,
  commandsSent: stats.commandsSent,
  responsesReceived: stats.responsesReceived,
  uptime: stats.uptime,
  state: stats.state,
});
```

## 🔧 Development

```bash
# Clone the repository
git clone <repository-url>
cd insurgency-rcon-client

# Install dependencies
bun install

# Run development version
bun run dev

# Build for production
bun run build

# Run tests
bun test
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built for the Insurgency: Sandstorm community
- Implements the Source RCON protocol specification
- Inspired by the need for reliable server management tools

## 📞 Support

- GitHub Issues: Report bugs and request features
- Discord: Join the community discussions
- Documentation: Comprehensive API documentation

---

**Note**: This client is designed specifically for Insurgency: Sandstorm but should work with any Source engine game that supports RCON. Always test commands in a development environment first.all dependencies:

```bash
bun install
```

To run:

```bash
bun run index.ts
```

This project was created using `bun init` in bun v1.2.22. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.
