#!/usr/bin/env node

// File: setup-youtube-seo-chain.js
// Script to create the complete YouTube SEO Chain project structure

const fs = require('fs');
const path = require('path');

// Color codes for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

// Project root directory
const PROJECT_NAME = 'youtube-seo-chain';
const PROJECT_ROOT = path.join(process.cwd(), PROJECT_NAME);

// Helper function to create directory
function createDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`${colors.green}✓${colors.reset} Created directory: ${colors.cyan}${path.relative(PROJECT_ROOT, dirPath)}${colors.reset}`);
  }
}

// Helper function to create file
function createFile(filePath, content) {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, content);
    console.log(`${colors.green}✓${colors.reset} Created file: ${colors.blue}${path.relative(PROJECT_ROOT, filePath)}${colors.reset}`);
  } else {
    console.log(`${colors.yellow}⚠${colors.reset} File already exists: ${path.relative(PROJECT_ROOT, filePath)}`);
  }
}

// Agent configuration
const agents = [
  { name: 'yt-keyword-brainstormer', capabilities: ['youtube', 'keywords', 'brainstorm', 'seo'] },
  { name: 'yt-keyword-analyzer', capabilities: ['youtube', 'keywords', 'analyze', 'competition'] },
  { name: 'yt-title-generator', capabilities: ['youtube', 'titles', 'optimization', 'seo'] },
  { name: 'yt-description-writer', capabilities: ['youtube', 'description', 'seo', 'content'] },
  { name: 'yt-tag-generator', capabilities: ['youtube', 'tags', 'metadata', 'seo'] },
  { name: 'yt-hashtag-creator', capabilities: ['youtube', 'hashtags', 'trending', 'discovery'] },
  { name: 'yt-script-optimizer', capabilities: ['youtube', 'script', 'keywords', 'optimization'] },
  { name: 'yt-metadata-validator', capabilities: ['youtube', 'validation', 'quality', 'seo'] },
  { name: 'yt-refinement-agent', capabilities: ['youtube', 'refinement', 'improvement', 'optimization'] },
  { name: 'yt-orchestrator', capabilities: ['youtube', 'orchestration', 'workflow', 'chain'] }
];

// File templates
const templates = {
  packageJson: (agentName) => `{
  "name": "${agentName}",
  "version": "1.0.0",
  "description": "${agentName} MCP Agent for YouTube SEO Chain",
  "main": "index.js",
  "scripts": {
    "start": "node index.js",
    "test": "node test-connection.js"
  },
  "dependencies": {
    "ws": "^8.14.2",
    "uuid": "^9.0.1"
  },
  "engines": {
    "node": ">=14.0.0"
  }
}`,

  replit: `run = "npm start"
entrypoint = "index.js"

[nix]
channel = "stable-22_11"

[deployment]
run = ["node", "index.js"]

[[ports]]
localPort = 3000
externalPort = 80
exposeLocalhost = true`,

  agentIndex: (agentName, capabilities) => `// ${agentName} MCP Server
// TODO: Implement specific logic for this agent

const WebSocket = require('ws');
const { v4: uuidv4 } = require('uuid');

class ${agentName.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('')} {
  constructor() {
    this.name = '${agentName}';
    this.version = '1.0.0';
    this.capabilities = ${JSON.stringify(capabilities)};
    this.port = process.env.PORT || 3000;
  }

  start() {
    const wss = new WebSocket.Server({ port: this.port });
    
    wss.on('connection', (ws) => {
      console.log(\`[\${new Date().toISOString()}] Client connected\`);
      
      ws.on('message', async (message) => {
        try {
          const request = JSON.parse(message.toString());
          console.log(\`[\${new Date().toISOString()}] Received:\`, request.method);
          
          const response = await this.handleRequest(request);
          ws.send(JSON.stringify(response));
        } catch (error) {
          console.error('Error processing message:', error);
          ws.send(JSON.stringify({
            jsonrpc: '2.0',
            error: { code: -32700, message: 'Parse error' },
            id: null
          }));
        }
      });

      ws.on('close', () => {
        console.log(\`[\${new Date().toISOString()}] Client disconnected\`);
      });
    });
    
    console.log(\`🚀 \${this.name} MCP server running on port \${this.port}\`);
    if (process.env.REPL_SLUG) {
      console.log(\`WebSocket URL: wss://\${process.env.REPL_SLUG}.\${process.env.REPL_OWNER}.repl.co\`);
    }
  }

  async handleRequest(request) {
    const { method, params, id } = request;
    
    switch(method) {
      case 'ping':
        return this.handlePing(id);
      case 'tools/list':
        return this.handleToolsList(id);
      case 'tools/call':
        return await this.handleToolCall(params, id);
      default:
        return {
          jsonrpc: '2.0',
          error: { code: -32601, message: \`Method not found: \${method}\` },
          id
        };
    }
  }

  handlePing(id) {
    return {
      jsonrpc: '2.0',
      result: { 
        status: 'ok',
        agent: this.name,
        version: this.version,
        timestamp: new Date().toISOString()
      },
      id
    };
  }

  handleToolsList(id) {
    // TODO: Implement agent-specific tools
    return {
      jsonrpc: '2.0',
      result: {
        tools: [
          {
            name: 'process',
            description: 'Process input for ${agentName}',
            inputSchema: {
              type: 'object',
              properties: {
                input: {
                  type: 'object',
                  description: 'Input data to process'
                }
              },
              required: ['input']
            }
          }
        ]
      },
      id
    };
  }

  async handleToolCall(params, id) {
    const { name, arguments: args } = params;
    
    // TODO: Implement agent-specific tool logic
    try {
      const result = { 
        processed: true, 
        agent: this.name,
        timestamp: new Date().toISOString(),
        input: args 
      };
      
      return {
        jsonrpc: '2.0',
        result: { content: result },
        id
      };
    } catch (error) {
      return {
        jsonrpc: '2.0',
        error: { code: -32603, message: error.message },
        id
      };
    }
  }
}

// Start the server
const server = new ${agentName.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('')}();
server.start();

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing WebSocket server');
  process.exit(0);
});`,

  testConnection: (agentName) => `// Test script for ${agentName} MCP Server

const WebSocket = require('ws');

async function testConnection() {
  const url = process.env.REPL_SLUG 
    ? \`wss://\${process.env.REPL_SLUG}.\${process.env.REPL_OWNER}.repl.co\`
    : 'ws://localhost:3000';
    
  console.log(\`Testing connection to: \${url}\\n\`);
  
  const ws = new WebSocket(url);
  
  ws.on('open', async function open() {
    console.log('✅ Connected successfully!\\n');
    
    // Test: Ping
    console.log('Sending ping...');
    ws.send(JSON.stringify({
      jsonrpc: '2.0',
      method: 'ping',
      id: 1
    }));
  });
  
  ws.on('message', function message(data) {
    const response = JSON.parse(data.toString());
    console.log('Response:', JSON.stringify(response, null, 2), '\\n');
    
    if (response.id === 1) {
      // Test: List tools
      console.log('Listing tools...');
      ws.send(JSON.stringify({
        jsonrpc: '2.0',
        method: 'tools/list',
        id: 2
      }));
    } else if (response.id === 2) {
      console.log('✅ All tests completed successfully!');
      ws.close();
    }
  });
  
  ws.on('error', function error(err) {
    console.error('❌ Connection error:', err.message);
  });
  
  ws.on('close', function close() {
    console.log('\\n📡 Connection closed');
  });
}

// Run the test
console.log('🧪 ${agentName} MCP Server Test\\n');
console.log('========================================\\n');
testConnection();`,

  readme: (agentName) => `# ${agentName} MCP Agent

MCP Agent for YouTube SEO Chain System.

## Capabilities
- ${agentName.includes('keyword') ? 'Keyword generation and analysis' : ''}
- ${agentName.includes('title') ? 'Title optimization' : ''}
- ${agentName.includes('description') ? 'Description writing' : ''}
- ${agentName.includes('tag') ? 'Tag generation' : ''}
- ${agentName.includes('hashtag') ? 'Hashtag creation' : ''}
- ${agentName.includes('script') ? 'Script optimization' : ''}
- ${agentName.includes('validator') ? 'Metadata validation' : ''}
- ${agentName.includes('refinement') ? 'Content refinement' : ''}
- ${agentName.includes('orchestrator') ? 'Chain orchestration' : ''}

## Deployment

### Deploy to Replit
1. Create new Repl (Node.js template)
2. Copy all files
3. Run \`npm install\`
4. Click "Run" to start server

### Test Connection
\`\`\`bash
node test-connection.js
\`\`\`

## WebSocket URL
\`\`\`
wss://[REPL-NAME].[USERNAME].repl.co
\`\`\`

## MCP Methods
- \`ping\` - Health check
- \`tools/list\` - List available tools
- \`tools/call\` - Execute tool

## Registration
Register with AGT MCP Registry using your .agt domain.
`
};

// Main setup function
function setupProject() {
  console.log(`\n${colors.bright}${colors.blue}🚀 YouTube SEO Chain Project Setup${colors.reset}\n`);
  console.log(`Creating project structure in: ${colors.cyan}${PROJECT_ROOT}${colors.reset}\n`);

  // Create root directory
  createDir(PROJECT_ROOT);

  // Create directory structure
  const directories = [
    'agents',
    'shared/schemas',
    'shared/utils',
    'chain-definitions',
    'registry-integration',
    'testing/test-data',
    'deployment/replit',
    'deployment/docker',
    'deployment/monitoring',
    'documentation',
    'examples',
    'scripts'
  ];

  directories.forEach(dir => createDir(path.join(PROJECT_ROOT, dir)));

  // Create agent directories and files
  console.log(`\n${colors.bright}Creating agent files...${colors.reset}\n`);
  
  agents.forEach(agent => {
    const agentDir = path.join(PROJECT_ROOT, 'agents', agent.name);
    createDir(agentDir);
    
    // Create agent files
    createFile(path.join(agentDir, 'package.json'), templates.packageJson(agent.name));
    createFile(path.join(agentDir, 'index.js'), templates.agentIndex(agent.name, agent.capabilities));
    createFile(path.join(agentDir, 'test-connection.js'), templates.testConnection(agent.name));
    createFile(path.join(agentDir, '.replit'), templates.replit);
    createFile(path.join(agentDir, 'README.md'), templates.readme(agent.name));
  });

  // Create shared files
  console.log(`\n${colors.bright}Creating shared utilities...${colors.reset}\n`);
  
  createFile(path.join(PROJECT_ROOT, 'shared/mcp-server-template.js'), `// MCP Server Template
// Base class for all MCP agents

const WebSocket = require('ws');

class MCPServerTemplate {
  constructor(config) {
    this.name = config.name;
    this.capabilities = config.capabilities;
    this.tools = config.tools || [];
    this.port = process.env.PORT || 3000;
  }

  // Common MCP server methods...
}

module.exports = MCPServerTemplate;`);

  createFile(path.join(PROJECT_ROOT, 'shared/schemas/youtube-formats.js'), `// YouTube Data Format Schemas

module.exports = {
  'youtube/concept/v1': {
    type: 'object',
    properties: {
      concept: { type: 'string' },
      targetAudience: { type: 'string' },
      channelName: { type: 'string' }
    },
    required: ['concept']
  },
  
  'youtube/keywords/v1': {
    type: 'object',
    properties: {
      keywords: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            keyword: { type: 'string' },
            category: { type: 'string' },
            searchVolume: { type: 'string' },
            competition: { type: 'string' },
            relevance: { type: 'number' }
          }
        }
      }
    }
  },
  
  'youtube/title/v1': {
    type: 'object',
    properties: {
      titles: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            score: { type: 'number' },
            primaryKeyword: { type: 'string' }
          }
        }
      }
    }
  },
  
  'youtube/metadata-complete/v1': {
    type: 'object',
    properties: {
      title: { type: 'string' },
      description: { type: 'string' },
      tags: { type: 'array', items: { type: 'string' } },
      hashtags: { type: 'array', items: { type: 'string' } }
    }
  }
};`);

  // Create chain definition
  createFile(path.join(PROJECT_ROOT, 'chain-definitions/youtube-optimization-chain.json'), JSON.stringify({
    name: "YouTube SEO Optimization Chain",
    version: "1.0.0",
    description: "Complete YouTube metadata optimization workflow",
    steps: [
      {
        agent: "yt-keyword-brainstormer",
        tool: "brainstormKeywords",
        input: "youtube/concept/v1",
        output: "youtube/keywords/v1"
      },
      {
        agent: "yt-keyword-analyzer",
        tool: "analyzeKeywords",
        input: "youtube/keywords/v1",
        output: "youtube/keywords-analyzed/v1"
      },
      {
        agent: "yt-title-generator",
        tool: "generateTitles",
        input: "youtube/keywords-analyzed/v1",
        output: "youtube/title/v1"
      },
      {
        agent: "yt-description-writer",
        tool: "writeDescription",
        input: "youtube/title/v1",
        output: "youtube/description/v1"
      },
      {
        agent: "yt-tag-generator",
        tool: "generateTags",
        input: "youtube/keywords-analyzed/v1",
        output: "youtube/tags/v1"
      },
      {
        agent: "yt-metadata-validator",
        tool: "validateMetadata",
        input: "youtube/metadata-complete/v1",
        output: "youtube/validation-result/v1"
      }
    ]
  }, null, 2));

  // Create documentation files
  console.log(`\n${colors.bright}Creating documentation...${colors.reset}\n`);
  
  createFile(path.join(PROJECT_ROOT, 'documentation/ARCHITECTURE.md'), `# YouTube SEO Chain Architecture

## Overview
The YouTube SEO Chain is a collection of specialized MCP agents that work together to optimize YouTube video metadata.

## Agents
1. **YT-Keyword-Brainstormer** - Generates keyword ideas
2. **YT-Keyword-Analyzer** - Analyzes keyword competition
3. **YT-Title-Generator** - Creates optimized titles
4. **YT-Description-Writer** - Writes SEO descriptions
5. **YT-Tag-Generator** - Generates relevant tags
6. **YT-Hashtag-Creator** - Creates trending hashtags
7. **YT-Script-Optimizer** - Optimizes scripts for keywords
8. **YT-Metadata-Validator** - Validates all metadata
9. **YT-Refinement-Agent** - Handles improvements
10. **YT-Orchestrator** - Coordinates the workflow

## Data Flow
\`\`\`
Concept → Keywords → Analysis → Title → Description → Tags → Validation → Output
\`\`\`
`);

  // Create test data
  createFile(path.join(PROJECT_ROOT, 'testing/test-data/sample-concepts.json'), JSON.stringify({
    concepts: [
      {
        concept: "Building a Discord Bot",
        targetAudience: "beginner programmers",
        contentStyle: "tutorial"
      },
      {
        concept: "Machine Learning Basics",
        targetAudience: "students",
        contentStyle: "educational"
      }
    ]
  }, null, 2));

  // Create scripts
  createFile(path.join(PROJECT_ROOT, 'scripts/deploy-all.sh'), `#!/bin/bash
# Deploy all agents to Replit

echo "Deploying YouTube SEO Chain agents..."

agents=(
  "yt-keyword-brainstormer"
  "yt-keyword-analyzer"
  "yt-title-generator"
  "yt-description-writer"
  "yt-tag-generator"
  "yt-hashtag-creator"
  "yt-script-optimizer"
  "yt-metadata-validator"
  "yt-refinement-agent"
  "yt-orchestrator"
)

for agent in "\${agents[@]}"; do
  echo "Deploying $agent..."
  # Add Replit CLI commands here
done

echo "Deployment complete!"
`);

  // Create .env.example
  createFile(path.join(PROJECT_ROOT, '.env.example'), `# YouTube SEO Chain Configuration

# Registry Configuration
REGISTRY_ADDRESS=0x...
AGT_NFT_ADDRESS=0x...
CHAIN_ID=80002

# Agent WebSocket URLs (update after deployment)
YT_KEYWORD_BRAINSTORMER_URL=wss://...
YT_KEYWORD_ANALYZER_URL=wss://...
YT_TITLE_GENERATOR_URL=wss://...
YT_DESCRIPTION_WRITER_URL=wss://...
YT_TAG_GENERATOR_URL=wss://...
YT_HASHTAG_CREATOR_URL=wss://...
YT_SCRIPT_OPTIMIZER_URL=wss://...
YT_METADATA_VALIDATOR_URL=wss://...
YT_REFINEMENT_AGENT_URL=wss://...
YT_ORCHESTRATOR_URL=wss://...

# Polygon RPC
RPC_URL=https://rpc-amoy.polygon.technology/

# Private Key (for registration)
PRIVATE_KEY=your_wallet_private_key_here
`);

  // Create .gitignore
  createFile(path.join(PROJECT_ROOT, '.gitignore'), `# Dependencies
node_modules/
package-lock.json

# Environment
.env
.env.local
.env.*.local

# Logs
*.log
npm-debug.log*

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Build
dist/
build/

# Testing
coverage/
.nyc_output/

# Replit
.replit
.config/
`);

  // Create root package.json
  createFile(path.join(PROJECT_ROOT, 'package.json'), `{
  "name": "youtube-seo-chain",
  "version": "1.0.0",
  "description": "YouTube SEO optimization chain using MCP agents",
  "main": "index.js",
  "scripts": {
    "setup": "node setup-youtube-seo-chain.js",
    "test": "node testing/test-full-chain.js",
    "deploy": "bash scripts/deploy-all.sh"
  },
  "dependencies": {
    "ws": "^8.14.2",
    "uuid": "^9.0.1",
    "dotenv": "^16.3.1"
  },
  "devDependencies": {
    "eslint": "^8.50.0",
    "jest": "^29.7.0"
  },
  "keywords": ["youtube", "seo", "mcp", "agents", "blockchain"],
  "author": "",
  "license": "MIT"
}`);

  // Create main README
  createFile(path.join(PROJECT_ROOT, 'README.md'), `# YouTube SEO Chain

A collection of specialized MCP agents for YouTube video optimization.

## Quick Start

### 1. Setup Project
\`\`\`bash
npm install
node setup-youtube-seo-chain.js
\`\`\`

### 2. Deploy Agents
Each agent needs to be deployed to its own Replit instance:
1. Create a new Repl for each agent
2. Copy the agent files from \`agents/[agent-name]/\`
3. Run \`npm install\` and start the server

### 3. Register with AGT Registry
Use your .agt domain to register each agent with the MCP Registry.

### 4. Configure Chain
Update \`.env\` with your agent URLs and registry addresses.

### 5. Run Chain
\`\`\`bash
node examples/full-youtube-optimization.js
\`\`\`

## Agents

| Agent | Purpose | Capabilities |
|-------|---------|-------------|
| yt-keyword-brainstormer | Generate keyword ideas | keywords, brainstorm, seo |
| yt-keyword-analyzer | Analyze competition | keywords, analyze, competition |
| yt-title-generator | Create titles | titles, optimization, seo |
| yt-description-writer | Write descriptions | description, seo, content |
| yt-tag-generator | Generate tags | tags, metadata, seo |
| yt-hashtag-creator | Create hashtags | hashtags, trending, discovery |
| yt-script-optimizer | Optimize scripts | script, keywords, optimization |
| yt-metadata-validator | Validate metadata | validation, quality, seo |
| yt-refinement-agent | Refine content | refinement, improvement |
| yt-orchestrator | Coordinate workflow | orchestration, workflow, chain |

## Documentation
- [Architecture](documentation/ARCHITECTURE.md)
- [Agent Specifications](documentation/AGENT-SPECS.md)
- [Data Formats](documentation/DATA-FORMATS.md)
- [Deployment Guide](documentation/DEPLOYMENT-GUIDE.md)

## License
MIT
`);

  // Create workflow file copy
  createFile(path.join(PROJECT_ROOT, 'youtube_seo_agent_workflow.mmd'), `# Copy your original .mmd file here`);

  console.log(`\n${colors.bright}${colors.green}✨ Project setup complete!${colors.reset}\n`);
  console.log(`${colors.bright}Next steps:${colors.reset}`);
  console.log(`1. ${colors.cyan}cd ${PROJECT_NAME}${colors.reset}`);
  console.log(`2. ${colors.cyan}npm install${colors.reset}`);
  console.log(`3. Deploy each agent to Replit`);
  console.log(`4. Update .env with your configuration`);
  console.log(`5. Register agents with AGT MCP Registry\n`);
  
  console.log(`${colors.bright}To deploy your first agent:${colors.reset}`);
  console.log(`1. Go to ${colors.cyan}agents/yt-keyword-brainstormer/${colors.reset}`);
  console.log(`2. Copy files to a new Replit project`);
  console.log(`3. Run the server and get your WebSocket URL\n`);
}

// Run setup
setupProject();