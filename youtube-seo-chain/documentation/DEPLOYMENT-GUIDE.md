# YouTube SEO Chain - Deployment Guide

This guide explains how to deploy all 10 MCP agents to Replit for production use.

## Prerequisites

- Replit account (https://replit.com)
- Node.js 20+ (for local testing)
- Git (optional, for version control)

## Deployment Options

### Option 1: Automated Package Preparation

Run the preparation script to create deployment-ready packages:

```bash
node scripts/prepare-replit-deploy.js
```

This creates a `deploy-packages/` directory with each agent ready for upload.

### Option 2: Manual Deployment

For each agent in the `agents/` directory:

1. Create a new Repl on replit.com
2. Select "Node.js" as the template
3. Upload the agent files:
   - `index.js`
   - `package.json`
   - `.replit`
4. Run `npm install` in the Shell
5. Click "Run" to start the server
6. Click "Deploy" to create a permanent deployment

## Step-by-Step Deployment

### Step 1: Create Replit Projects

Create 10 new Repls, one for each agent:

| Agent | Suggested Repl Name |
|-------|---------------------|
| yt-keyword-brainstormer | youtube-seo-brainstormer |
| yt-keyword-analyzer | youtube-seo-analyzer |
| yt-title-generator | youtube-seo-titles |
| yt-description-writer | youtube-seo-descriptions |
| yt-tag-generator | youtube-seo-tags |
| yt-hashtag-creator | youtube-seo-hashtags |
| yt-script-optimizer | youtube-seo-scripts |
| yt-metadata-validator | youtube-seo-validator |
| yt-refinement-agent | youtube-seo-refiner |
| yt-orchestrator | youtube-seo-orchestrator |

### Step 2: Upload Files

For each Repl:

1. Open the Repl
2. Delete any template files
3. Upload files from `agents/[agent-name]/`:
   - `index.js` - Main server code
   - `package.json` - Dependencies
   - `.replit` - Replit configuration

### Step 3: Install Dependencies

In each Repl's Shell tab:

```bash
npm install
```

### Step 4: Test Locally

Click "Run" to start the server. You should see:

```
🚀 [Agent-Name] MCP server running on port 3000
📡 Dev WebSocket URL: ws://localhost:3000
```

### Step 5: Deploy

1. Click the "Deploy" button in the Replit interface
2. Choose "Reserved VM" for production deployments
3. Click "Deploy" to publish

### Step 6: Note Your URLs

After deployment, note each agent's URL:

```
https://[repl-name].[username].replit.app
```

Example URLs structure:
```
https://youtube-seo-brainstormer.yourusername.replit.app
https://youtube-seo-analyzer.yourusername.replit.app
https://youtube-seo-titles.yourusername.replit.app
...
```

## Configuration

### Environment Variables

Each agent supports these environment variables:

| Variable | Default | Description |
|----------|---------|-------------|
| PORT | 3000 | Server port |

Set in Replit's "Secrets" tab if needed.

### Agent URLs Configuration

After deployment, create a `.env` file in your client application:

```env
YT_BRAINSTORMER_URL=wss://youtube-seo-brainstormer.username.replit.app
YT_ANALYZER_URL=wss://youtube-seo-analyzer.username.replit.app
YT_TITLE_GENERATOR_URL=wss://youtube-seo-titles.username.replit.app
YT_DESCRIPTION_WRITER_URL=wss://youtube-seo-descriptions.username.replit.app
YT_TAG_GENERATOR_URL=wss://youtube-seo-tags.username.replit.app
YT_HASHTAG_CREATOR_URL=wss://youtube-seo-hashtags.username.replit.app
YT_SCRIPT_OPTIMIZER_URL=wss://youtube-seo-scripts.username.replit.app
YT_METADATA_VALIDATOR_URL=wss://youtube-seo-validator.username.replit.app
YT_REFINEMENT_AGENT_URL=wss://youtube-seo-refiner.username.replit.app
YT_ORCHESTRATOR_URL=wss://youtube-seo-orchestrator.username.replit.app
```

## Verification

### Test Each Agent

Use the WebSocket test to verify each deployment:

```javascript
const WebSocket = require('ws');

const ws = new WebSocket('wss://your-agent.username.replit.app');

ws.on('open', () => {
  // Send ping
  ws.send(JSON.stringify({ jsonrpc: '2.0', method: 'ping', id: 1 }));
});

ws.on('message', (data) => {
  console.log('Response:', JSON.parse(data));
  ws.close();
});
```

### Run Full Chain Test

After all agents are deployed, update the test configuration and run:

```bash
npm test
```

## Troubleshooting

### Agent Not Starting

1. Check the Replit logs for errors
2. Verify `package.json` has correct dependencies
3. Run `npm install` again

### WebSocket Connection Failed

1. Ensure the agent is deployed (not just running in dev mode)
2. Use `wss://` (not `ws://`) for deployed URLs
3. Check Replit deployment status

### Port Already in Use

The `.replit` file configures port 3000. If there's a conflict:

1. Set a different PORT in Replit Secrets
2. Update the agent code if needed

## Cost Considerations

Replit deployment tiers:

- **Free**: Limited uptime, sleeps after inactivity
- **Hacker**: Always-on deployments
- **Pro**: Reserved VMs for production

For production use, consider Hacker or Pro tiers to ensure agents stay online.

## Next Steps

After deployment:

1. [Register with AGT MCP Registry](./AGT-REGISTRY-GUIDE.md)
2. [Configure the orchestrator](./ORCHESTRATOR-CONFIG.md)
3. [Run the full optimization pipeline](./USAGE-GUIDE.md)
