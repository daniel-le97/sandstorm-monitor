# Contributing to Insurgency RCON Client

We welcome contributions to make this RCON client even better! Here's how you can help:

## 🚀 Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/your-username/insurgency-rcon-client.git`
3. Install dependencies: `bun install`
4. Create a feature branch: `git checkout -b feature/your-feature-name`

## 🛠️ Development

### Prerequisites

- Node.js 16+ or Bun 1.0+
- TypeScript knowledge
- Understanding of networking and TCP protocols (helpful)

### Running the Code

```bash
# Run examples
bun run examples/basic.ts
bun run examples/advanced.ts
bun run examples/bot.ts

# Run tests
bun test

# Build for production
bun run build

# Development mode
bun run dev
```

### Project Structure

```
src/
├── client.ts     # Main RCON client implementation
├── protocol.ts   # RCON protocol encoding/decoding
├── types.ts      # TypeScript definitions
└── utils.ts      # Utility functions and helpers

examples/
├── basic.ts      # Basic usage example
├── advanced.ts   # Advanced features example
└── bot.ts        # Server management bot example

test/
└── rcon.test.ts  # Test suite
```

## 🧪 Testing

Before submitting changes:

1. Run the full test suite: `bun test`
2. Test your changes with real servers (if possible)
3. Add tests for new features
4. Ensure all examples still work

### Test Guidelines

- Unit tests for protocol functions
- Integration tests for client functionality
- Mock network connections when appropriate
- Test error conditions and edge cases

## 📝 Code Style

- Use TypeScript with strict mode
- Follow existing code formatting
- Use meaningful variable and function names
- Add JSDoc comments for public APIs
- Keep functions focused and small

### Example Code Style

```typescript
/**
 * Execute a command with proper error handling
 * @param command - The command to execute
 * @returns Promise resolving to command response
 */
async executeCommand(command: string): Promise<RconResponse> {
  if (!this.isConnected()) {
    throw new Error('Client not connected');
  }

  return await this.client.execute(command);
}
```

## 🐛 Bug Reports

When reporting bugs, please include:

- Clear description of the issue
- Steps to reproduce
- Expected vs actual behavior
- Environment details (OS, Node/Bun version)
- Server details (if applicable)
- Code samples or error messages

## ✨ Feature Requests

For new features:

- Describe the use case and benefits
- Consider backwards compatibility
- Provide example code if possible
- Check if similar functionality already exists

## 🔧 Common Contributions

### Easy Contributions

- Fix typos in documentation
- Add more examples
- Improve error messages
- Add utility functions for common tasks

### Medium Contributions

- Add support for new commands
- Improve connection reliability
- Add configuration options
- Enhance logging and debugging

### Advanced Contributions

- Optimize protocol performance
- Add connection pooling
- Implement advanced server management features
- Add support for other Source games

## 🎯 Areas We Need Help With

1. **Documentation** - More examples, tutorials, best practices
2. **Testing** - More comprehensive test coverage
3. **Performance** - Optimization and benchmarking
4. **Compatibility** - Testing with different servers and setups
5. **Security** - Security audits and improvements

## 📋 Pull Request Process

1. **Fork and Branch**: Create a feature branch from `main`
2. **Code**: Implement your changes with tests
3. **Test**: Ensure all tests pass
4. **Document**: Update documentation as needed
5. **Commit**: Use clear, descriptive commit messages
6. **Pull Request**: Submit PR with detailed description

### PR Template

```
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Tests pass
- [ ] New tests added (if applicable)
- [ ] Manual testing performed

## Checklist
- [ ] Code follows project style
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] No breaking changes (or marked as such)
```

## 🤝 Code of Conduct

- Be respectful and inclusive
- Help others learn and grow
- Focus on constructive feedback
- Keep discussions on-topic
- Follow GitHub community guidelines

## 💬 Getting Help

- Open an issue for questions
- Check existing issues and documentation first
- Provide context when asking for help
- Be patient - we're all volunteers

## 🏷️ Commit Message Format

Use conventional commit format:

```
type(scope): description

feat(client): add connection pooling
fix(protocol): handle malformed packets
docs(readme): update examples
test(client): add reconnection tests
```

## 📦 Release Process

1. Version follows semantic versioning (semver)
2. Releases are tagged and published to npm
3. Changelog is automatically generated
4. Breaking changes are clearly documented

## ❓ Questions?

Feel free to:

- Open an issue with the "question" label
- Start a discussion in the GitHub Discussions tab
- Check the existing documentation and examples

Thank you for contributing to the Insurgency RCON Client! 🎮
