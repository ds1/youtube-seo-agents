# YT-Keyword-Brainstormer MCP Agent

A YouTube keyword generation agent that implements the MCP (Model Context Protocol) for the AGT MCP Registry.

## Features

- Generate SEO-optimized keywords from video concepts
- Categorize keywords (primary, secondary, long-tail)
- Support for target audience specification
- Multiple depth levels (basic, standard, comprehensive)
- Content style awareness (tutorial, review, vlog, etc.)

## Deployment Instructions

### Deploy to Replit

1. Copy all files to your Replit project
2. Run `npm install` in the Shell
3. Click "Run" to start the server
4. Note your WebSocket URL from the console output

### WebSocket URL Format

Your WebSocket URL will be:
```
wss://[YOUR-REPL-NAME].[YOUR-USERNAME].repl.co
```

## Testing the Connection

### Option 1: Using the test script
```bash
node test-connection.js
```

### Option 2: Using wscat
```bash
npm install -g wscat
wscat -c wss://your-repl-url.repl.co
```

Then send:
```json
{"jsonrpc":"2.0","method":"ping","id":1}
```

## MCP Protocol Methods

### 1. Ping
```json
{
  "jsonrpc": "2.0",
  "method": "ping",
  "id": 1
}
```

### 2. List Tools
```json
{
  "jsonrpc": "2.0",
  "method": "tools/list",
  "id": 2
}
```

### 3. Call Tool
```json
{
  "jsonrpc": "2.0",
  "method": "tools/call",
  "params": {
    "name": "brainstormKeywords",
    "arguments": {
      "concept": "Your video concept",
      "targetAudience": "your audience",
      "contentStyle": "tutorial",
      "depth": "standard"
    }
  },
  "id": 3
}
```

## Input Parameters

- **concept** (required): The main video topic or concept
- **targetAudience** (optional): Specific audience to target
- **contentStyle** (optional): Type of content (tutorial, review, vlog, etc.)
- **depth** (optional): How many keywords to generate
  - `basic`: ~10 keywords
  - `standard`: ~18 keywords (default)
  - `comprehensive`: ~35 keywords

## Output Format
```json
{
  "concept": "Building a Discord Bot",
  "targetAudience": "general",
  "contentStyle": "tutorial",
  "generatedAt": "2025-01-20T10:00:00Z",
  "totalKeywords": 18,
  "keywords": [
    {
      "keyword": "building a discord bot",
      "category": "primary",
      "searchVolume": "high",
      "competition": "high",
      "relevance": 1.0
    }
  ],
  "categories": {
    "primary": 3,
    "secondary": 5,
    "longTail": 10
  },
  "recommendations": []
}
```

## Registration with AGT MCP Registry

1. Deploy this agent to Replit
2. Get your WebSocket URL
3. Register with the AGT MCP Registry:
   - Domain: `yt-keyword-brainstormer.agt`
   - Endpoint: `wss://your-repl.repl.co`
   - Capabilities: `["youtube", "keywords", "brainstorm", "seo"]`

## Environment Variables

- `PORT`: Server port (default: 3000)
- `REPL_SLUG`: Automatically set by Replit
- `REPL_OWNER`: Automatically set by Replit

## License

MIT