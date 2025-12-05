# AGT MCP Registry - Registration Guide

This guide explains how to register your YouTube SEO Chain agents with the AGT MCP Registry on Polygon Amoy testnet.

## Overview

The AGT (Agent) MCP Registry is a blockchain-based registry that allows:
- Discovery of MCP agents by other services
- Verification of agent ownership
- Immutable record of agent capabilities
- Integration with .agt domain system

## Prerequisites

### 1. Polygon Amoy Testnet Wallet

You need a wallet with testnet MATIC:

1. Get your wallet address (MetaMask, etc.)
2. Get testnet MATIC from: https://faucet.polygon.technology/
3. Select "Amoy" network and request tokens

### 2. .agt Domain (Optional)

For premium registry features, register a .agt domain:
- Visit the AGT domain registration portal
- Register your domain (e.g., `youtube-seo.agt`)

### 3. Deployed Agents

All agents must be deployed and accessible via WebSocket URLs before registration.

## Network Configuration

| Setting | Value |
|---------|-------|
| Network | Polygon Amoy Testnet |
| Chain ID | 80002 |
| RPC URL | https://rpc-amoy.polygon.technology/ |
| Block Explorer | https://amoy.polygonscan.com/ |

## Setup

### 1. Install Dependencies

```bash
npm install
```

This installs `ethers` for blockchain interaction.

### 2. Configure Environment

Create a `.env` file from the example:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Registry Configuration
REGISTRY_ADDRESS=0x...  # AGT Registry contract address
CHAIN_ID=80002

# Your wallet private key (keep secret!)
PRIVATE_KEY=your_private_key_here

# Polygon Amoy RPC
RPC_URL=https://rpc-amoy.polygon.technology/

# Agent WebSocket URLs (from Replit deployment)
YT_KEYWORD_BRAINSTORMER_URL=wss://your-brainstormer.username.replit.app
YT_KEYWORD_ANALYZER_URL=wss://your-analyzer.username.replit.app
YT_TITLE_GENERATOR_URL=wss://your-title-gen.username.replit.app
YT_DESCRIPTION_WRITER_URL=wss://your-desc-writer.username.replit.app
YT_TAG_GENERATOR_URL=wss://your-tag-gen.username.replit.app
YT_HASHTAG_CREATOR_URL=wss://your-hashtag.username.replit.app
YT_SCRIPT_OPTIMIZER_URL=wss://your-script-opt.username.replit.app
YT_METADATA_VALIDATOR_URL=wss://your-validator.username.replit.app
YT_REFINEMENT_AGENT_URL=wss://your-refiner.username.replit.app
YT_ORCHESTRATOR_URL=wss://your-orchestrator.username.replit.app
```

### 3. Get Registry Address

Contact the AGT team or check the documentation for the current registry contract address on Polygon Amoy.

## Registration

### Run Registration Script

```bash
npm run register
```

Or directly:

```bash
node scripts/register-agents.js
```

### Expected Output

```
============================================================
AGT MCP Registry - Agent Registration
============================================================

Network: Polygon Amoy Testnet (Chain ID: 80002)

Wallet: 0x1234...5678
Balance: 0.5 MATIC

Registering agents...

[1/10] YouTube Keyword Brainstormer
  Registering new agent...
  Status: REGISTERED
  TX: 0xabcd...

[2/10] YouTube Keyword Analyzer
  Registering new agent...
  Status: REGISTERED
  TX: 0xefgh...

...

============================================================
REGISTRATION SUMMARY
============================================================

Total: 10 agents
Successful: 10
Failed: 0

============================================================
```

## What Gets Registered

Each agent registration includes:

```json
{
  "name": "YouTube Keyword Brainstormer",
  "description": "Generates keyword ideas for YouTube videos",
  "version": "1.0.0",
  "protocol": "mcp",
  "transport": "websocket",
  "capabilities": ["youtube", "keywords", "brainstorm", "seo"],
  "tools": [{
    "name": "brainstormKeywords",
    "description": "Generates keyword ideas for YouTube videos"
  }],
  "chain": "youtube-seo-chain",
  "registeredAt": "2024-01-15T12:00:00.000Z"
}
```

## Updating Agents

To update an agent's endpoint after re-deployment:

```bash
npm run register
```

The script automatically detects already-registered agents and updates their endpoints instead of re-registering.

## Verifying Registration

### Check on Block Explorer

1. Go to https://amoy.polygonscan.com/
2. Search for the registry contract address
3. View "Events" to see your registration transactions

### Query the Registry

```javascript
const { ethers } = require('ethers');

const provider = new ethers.JsonRpcProvider('https://rpc-amoy.polygon.technology/');
const registry = new ethers.Contract(REGISTRY_ADDRESS, REGISTRY_ABI, provider);

const agent = await registry.getAgent('yt-keyword-brainstormer');
console.log(agent);
```

## Troubleshooting

### "Insufficient funds"

Get more testnet MATIC from the faucet:
https://faucet.polygon.technology/

### "Transaction failed"

1. Check the registry contract address is correct
2. Ensure your wallet has enough MATIC for gas
3. Verify the RPC URL is accessible

### "Missing URL" errors

Ensure all `YT_*_URL` variables are set in your `.env` file with valid deployed URLs.

### "Already registered"

The script handles this automatically by updating the endpoint instead of re-registering.

## Security Notes

- **Never commit your `.env` file** - it contains your private key
- Use a dedicated wallet for registration, not your main wallet
- The private key only needs enough MATIC for gas fees
- Consider using a hardware wallet for production deployments

## Gas Costs

Approximate costs on Polygon Amoy:
- First registration: ~0.001-0.005 MATIC per agent
- Endpoint update: ~0.0005-0.001 MATIC per agent

Total for 10 agents: ~0.01-0.05 MATIC (testnet)

## Next Steps

After registration:

1. Verify agents appear in the registry
2. Test agent discovery through the registry
3. Configure the orchestrator to use registry-discovered agents
4. Set up monitoring for agent health

## Resources

- [Polygon Amoy Faucet](https://faucet.polygon.technology/)
- [Polygon Amoy Explorer](https://amoy.polygonscan.com/)
- [AGT Domain Registration](https://agt.domains/)
- [MCP Protocol Specification](https://modelcontextprotocol.io/)
