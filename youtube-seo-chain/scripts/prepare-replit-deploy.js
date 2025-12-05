#!/usr/bin/env node

/**
 * Prepare Replit Deployment Script
 *
 * This script prepares individual agent packages for deployment to Replit.
 * It creates deployment-ready zip files for each agent that can be imported
 * directly into a new Replit project.
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const AGENTS_DIR = path.join(__dirname, '..', 'agents');
const OUTPUT_DIR = path.join(__dirname, '..', 'deploy-packages');

const agents = [
  'yt-keyword-brainstormer',
  'yt-keyword-analyzer',
  'yt-title-generator',
  'yt-description-writer',
  'yt-tag-generator',
  'yt-hashtag-creator',
  'yt-script-optimizer',
  'yt-metadata-validator',
  'yt-refinement-agent',
  'yt-orchestrator'
];

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function copyAgentFiles(agentName) {
  const srcDir = path.join(AGENTS_DIR, agentName);
  const destDir = path.join(OUTPUT_DIR, agentName);

  ensureDir(destDir);

  // Files to copy
  const filesToCopy = [
    'index.js',
    'package.json',
    '.replit'
  ];

  for (const file of filesToCopy) {
    const srcPath = path.join(srcDir, file);
    const destPath = path.join(destDir, file);

    if (fs.existsSync(srcPath)) {
      fs.copyFileSync(srcPath, destPath);
      console.log(`  Copied: ${file}`);
    }
  }

  // Create replit.nix
  const replitNix = `{ pkgs }: {
  deps = [
    pkgs.nodejs-20_x
    pkgs.nodePackages.npm
  ];
}`;

  fs.writeFileSync(path.join(destDir, 'replit.nix'), replitNix);
  console.log('  Created: replit.nix');

  // Create README for the agent
  const readme = `# ${agentName}

YouTube SEO Optimization MCP Agent

## Quick Start

1. Click "Run" to start the server
2. The WebSocket server will be available at the URL shown in the console
3. Connect using an MCP client

## Deployment

Click the "Deploy" button in Replit to deploy this agent.
The deployed URL will be your agent's permanent endpoint.

## API

This agent exposes its functionality through the MCP protocol over WebSocket.

### Methods

- \`ping\` - Health check
- \`tools/list\` - List available tools
- \`tools/call\` - Execute a tool

## Environment Variables

- \`PORT\` - Server port (default: 3000)
`;

  fs.writeFileSync(path.join(destDir, 'README.md'), readme);
  console.log('  Created: README.md');
}

function createDeploymentManifest() {
  const manifest = {
    name: 'YouTube SEO Chain',
    version: '1.0.0',
    agents: agents.map(name => ({
      name,
      directory: name,
      description: getAgentDescription(name)
    })),
    deployedAt: new Date().toISOString()
  };

  fs.writeFileSync(
    path.join(OUTPUT_DIR, 'manifest.json'),
    JSON.stringify(manifest, null, 2)
  );
  console.log('\nCreated deployment manifest');
}

function getAgentDescription(name) {
  const descriptions = {
    'yt-keyword-brainstormer': 'Generates keyword ideas for YouTube videos',
    'yt-keyword-analyzer': 'Analyzes keywords for competition and opportunity',
    'yt-title-generator': 'Creates SEO-optimized video titles',
    'yt-description-writer': 'Writes comprehensive video descriptions',
    'yt-tag-generator': 'Generates optimized video tags',
    'yt-hashtag-creator': 'Creates trending hashtags',
    'yt-script-optimizer': 'Optimizes video scripts for SEO',
    'yt-metadata-validator': 'Validates metadata against best practices',
    'yt-refinement-agent': 'Refines and improves metadata',
    'yt-orchestrator': 'Coordinates the entire optimization workflow'
  };
  return descriptions[name] || 'MCP Agent';
}

// Main
console.log('='.repeat(60));
console.log('Preparing Replit Deployment Packages');
console.log('='.repeat(60));
console.log('');

ensureDir(OUTPUT_DIR);

for (const agent of agents) {
  console.log(`\nPreparing: ${agent}`);
  copyAgentFiles(agent);
}

createDeploymentManifest();

console.log('\n' + '='.repeat(60));
console.log('Deployment packages ready!');
console.log(`Output directory: ${OUTPUT_DIR}`);
console.log('');
console.log('Next steps:');
console.log('1. Create a new Repl for each agent on replit.com');
console.log('2. Upload the files from each agent folder');
console.log('3. Run npm install and click Deploy');
console.log('4. Note down each deployed URL');
console.log('='.repeat(60));
