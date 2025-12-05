# YouTube SEO Chain

A collection of specialized MCP agents for YouTube video optimization.

## Quick Start

### 1. Setup Project
```bash
npm install
node setup-youtube-seo-chain.js
```

### 2. Deploy Agents
Each agent needs to be deployed to its own Replit instance:
1. Create a new Repl for each agent
2. Copy the agent files from `agents/[agent-name]/`
3. Run `npm install` and start the server

### 3. Register with AGT Registry
Use your .agt domain to register each agent with the MCP Registry.

### 4. Configure Chain
Update `.env` with your agent URLs and registry addresses.

### 5. Run Chain
```bash
node examples/full-youtube-optimization.js
```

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
