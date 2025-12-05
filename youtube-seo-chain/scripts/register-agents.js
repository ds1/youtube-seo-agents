#!/usr/bin/env node

/**
 * AGT MCP Registry - Agent Registration Script
 *
 * Registers all YouTube SEO Chain agents with the AGT MCP Registry
 * on Polygon Amoy testnet (Chain ID: 80002)
 *
 * Prerequisites:
 * - Wallet with MATIC on Polygon Amoy testnet
 * - .agt domain registered
 * - Agents deployed with public WebSocket URLs
 */

require('dotenv').config();
const { ethers } = require('ethers');

// AGT Registry ABI (minimal interface for registration)
const REGISTRY_ABI = [
  'function registerAgent(string calldata agentId, string calldata metadata) external',
  'function updateAgentEndpoint(string calldata agentId, string calldata endpoint) external',
  'function getAgent(string calldata agentId) external view returns (tuple(string agentId, address owner, string metadata, string endpoint, bool active))',
  'function isAgentRegistered(string calldata agentId) external view returns (bool)',
  'event AgentRegistered(string indexed agentId, address indexed owner)',
  'event AgentUpdated(string indexed agentId, string endpoint)'
];

// Agent configurations
const agents = [
  {
    id: 'yt-keyword-brainstormer',
    name: 'YouTube Keyword Brainstormer',
    description: 'Generates keyword ideas for YouTube videos based on concept and audience',
    capabilities: ['youtube', 'keywords', 'brainstorm', 'seo'],
    tool: 'brainstormKeywords',
    urlEnvVar: 'YT_KEYWORD_BRAINSTORMER_URL'
  },
  {
    id: 'yt-keyword-analyzer',
    name: 'YouTube Keyword Analyzer',
    description: 'Analyzes keywords for competition, search volume, and opportunity',
    capabilities: ['youtube', 'keywords', 'analyze', 'competition'],
    tool: 'analyzeKeywords',
    urlEnvVar: 'YT_KEYWORD_ANALYZER_URL'
  },
  {
    id: 'yt-title-generator',
    name: 'YouTube Title Generator',
    description: 'Creates SEO-optimized, click-worthy video titles',
    capabilities: ['youtube', 'titles', 'optimization', 'seo'],
    tool: 'generateTitles',
    urlEnvVar: 'YT_TITLE_GENERATOR_URL'
  },
  {
    id: 'yt-description-writer',
    name: 'YouTube Description Writer',
    description: 'Writes comprehensive, SEO-optimized video descriptions',
    capabilities: ['youtube', 'description', 'seo', 'content'],
    tool: 'writeDescription',
    urlEnvVar: 'YT_DESCRIPTION_WRITER_URL'
  },
  {
    id: 'yt-tag-generator',
    name: 'YouTube Tag Generator',
    description: 'Generates optimized video tags for discoverability',
    capabilities: ['youtube', 'tags', 'metadata', 'seo'],
    tool: 'generateTags',
    urlEnvVar: 'YT_TAG_GENERATOR_URL'
  },
  {
    id: 'yt-hashtag-creator',
    name: 'YouTube Hashtag Creator',
    description: 'Creates trending and relevant hashtags for video discovery',
    capabilities: ['youtube', 'hashtags', 'trending', 'discovery'],
    tool: 'createHashtags',
    urlEnvVar: 'YT_HASHTAG_CREATOR_URL'
  },
  {
    id: 'yt-script-optimizer',
    name: 'YouTube Script Optimizer',
    description: 'Optimizes video scripts for SEO keyword integration',
    capabilities: ['youtube', 'script', 'keywords', 'optimization'],
    tool: 'optimizeScript',
    urlEnvVar: 'YT_SCRIPT_OPTIMIZER_URL'
  },
  {
    id: 'yt-metadata-validator',
    name: 'YouTube Metadata Validator',
    description: 'Validates metadata against YouTube best practices',
    capabilities: ['youtube', 'validation', 'quality', 'seo'],
    tool: 'validateMetadata',
    urlEnvVar: 'YT_METADATA_VALIDATOR_URL'
  },
  {
    id: 'yt-refinement-agent',
    name: 'YouTube Refinement Agent',
    description: 'Refines and improves metadata based on validation feedback',
    capabilities: ['youtube', 'refinement', 'improvement'],
    tool: 'refineMetadata',
    urlEnvVar: 'YT_REFINEMENT_AGENT_URL'
  },
  {
    id: 'yt-orchestrator',
    name: 'YouTube SEO Orchestrator',
    description: 'Coordinates the entire YouTube SEO optimization workflow',
    capabilities: ['youtube', 'orchestration', 'workflow', 'chain'],
    tool: 'runFullOptimization',
    urlEnvVar: 'YT_ORCHESTRATOR_URL'
  }
];

class AGTRegistryClient {
  constructor() {
    this.validateEnv();
    this.provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
    this.wallet = new ethers.Wallet(process.env.PRIVATE_KEY, this.provider);
    this.registry = new ethers.Contract(
      process.env.REGISTRY_ADDRESS,
      REGISTRY_ABI,
      this.wallet
    );
  }

  validateEnv() {
    const required = ['RPC_URL', 'PRIVATE_KEY', 'REGISTRY_ADDRESS'];
    const missing = required.filter(key => !process.env[key]);

    if (missing.length > 0) {
      throw new Error(`Missing environment variables: ${missing.join(', ')}`);
    }
  }

  async getWalletInfo() {
    const address = await this.wallet.getAddress();
    const balance = await this.provider.getBalance(address);
    return {
      address,
      balance: ethers.formatEther(balance)
    };
  }

  createAgentMetadata(agent) {
    return JSON.stringify({
      name: agent.name,
      description: agent.description,
      version: '1.0.0',
      protocol: 'mcp',
      transport: 'websocket',
      capabilities: agent.capabilities,
      tools: [{
        name: agent.tool,
        description: agent.description
      }],
      chain: 'youtube-seo-chain',
      registeredAt: new Date().toISOString()
    });
  }

  async isRegistered(agentId) {
    try {
      return await this.registry.isAgentRegistered(agentId);
    } catch (error) {
      return false;
    }
  }

  async registerAgent(agent) {
    const endpoint = process.env[agent.urlEnvVar];
    if (!endpoint) {
      return { success: false, error: `Missing URL: ${agent.urlEnvVar}` };
    }

    const metadata = this.createAgentMetadata(agent);

    try {
      // Check if already registered
      const registered = await this.isRegistered(agent.id);

      if (registered) {
        console.log(`  Agent already registered, updating endpoint...`);
        const tx = await this.registry.updateAgentEndpoint(agent.id, endpoint);
        const receipt = await tx.wait();
        return {
          success: true,
          action: 'updated',
          txHash: receipt.hash
        };
      } else {
        console.log(`  Registering new agent...`);
        const tx = await this.registry.registerAgent(agent.id, metadata);
        const receipt = await tx.wait();

        // Update endpoint after registration
        const endpointTx = await this.registry.updateAgentEndpoint(agent.id, endpoint);
        await endpointTx.wait();

        return {
          success: true,
          action: 'registered',
          txHash: receipt.hash
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
}

async function main() {
  console.log('='.repeat(60));
  console.log('AGT MCP Registry - Agent Registration');
  console.log('='.repeat(60));
  console.log('');
  console.log('Network: Polygon Amoy Testnet (Chain ID: 80002)');
  console.log('');

  try {
    const client = new AGTRegistryClient();

    // Display wallet info
    const walletInfo = await client.getWalletInfo();
    console.log(`Wallet: ${walletInfo.address}`);
    console.log(`Balance: ${walletInfo.balance} MATIC`);
    console.log('');

    if (parseFloat(walletInfo.balance) < 0.01) {
      console.log('WARNING: Low MATIC balance. Get testnet MATIC from:');
      console.log('https://faucet.polygon.technology/');
      console.log('');
    }

    console.log('Registering agents...\n');

    const results = [];

    for (const agent of agents) {
      console.log(`[${agents.indexOf(agent) + 1}/${agents.length}] ${agent.name}`);

      const result = await client.registerAgent(agent);
      results.push({ ...result, agent: agent.id });

      if (result.success) {
        console.log(`  Status: ${result.action.toUpperCase()}`);
        console.log(`  TX: ${result.txHash}`);
      } else {
        console.log(`  Status: FAILED`);
        console.log(`  Error: ${result.error}`);
      }
      console.log('');
    }

    // Summary
    console.log('='.repeat(60));
    console.log('REGISTRATION SUMMARY');
    console.log('='.repeat(60));

    const successful = results.filter(r => r.success);
    const failed = results.filter(r => !r.success);

    console.log(`\nTotal: ${results.length} agents`);
    console.log(`Successful: ${successful.length}`);
    console.log(`Failed: ${failed.length}`);

    if (failed.length > 0) {
      console.log('\nFailed agents:');
      for (const f of failed) {
        console.log(`  - ${f.agent}: ${f.error}`);
      }
    }

    console.log('\n' + '='.repeat(60));

  } catch (error) {
    console.error('Registration failed:', error.message);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main().catch(console.error);
}

module.exports = { AGTRegistryClient, agents };
