// YT-Keyword-Brainstormer MCP Server

const WebSocket = require('ws');

class YTKeywordBrainstormer {
  constructor() {
    this.name = 'YT-Keyword-Brainstormer';
    this.version = '1.0.0';
    this.capabilities = ['youtube', 'keywords', 'brainstorm', 'seo'];
    this.port = process.env.PORT || 3000;
  }

  start() {
    const wss = new WebSocket.Server({ port: this.port });
    
    wss.on('connection', (ws) => {
      console.log(`[${new Date().toISOString()}] Client connected`);
      
      ws.on('message', async (message) => {
        try {
          const request = JSON.parse(message.toString());
          console.log(`[${new Date().toISOString()}] Received:`, request.method);
          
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
        console.log(`[${new Date().toISOString()}] Client disconnected`);
      });
    });
    
    console.log(`🚀 ${this.name} MCP server running on port ${this.port}`);
    
    // Show the correct published WebSocket URL
    if (process.env.REPLIT_ENVIRONMENT === 'production') {
      console.log(`📡 Published WebSocket URL: wss://yt-keyword-brainstormer-agt.replit.app`);
    } else {
      console.log(`📡 Dev WebSocket URL: ws://localhost:${this.port}`);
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
          error: { code: -32601, message: `Method not found: ${method}` },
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
    return {
      jsonrpc: '2.0',
      result: {
        tools: [
          {
            name: 'brainstormKeywords',
            description: 'Generate SEO-optimized keyword ideas from a video concept',
            inputSchema: {
              type: 'object',
              properties: {
                concept: {
                  type: 'string',
                  description: 'The main video concept or topic'
                },
                targetAudience: {
                  type: 'string',
                  description: 'Target audience for the video (optional)'
                },
                contentStyle: {
                  type: 'string',
                  description: 'Style of content: tutorial, review, vlog, etc. (optional)',
                  enum: ['tutorial', 'review', 'vlog', 'documentary', 'entertainment', 'educational', 'other']
                },
                depth: {
                  type: 'string',
                  description: 'How many keywords to generate',
                  enum: ['basic', 'standard', 'comprehensive'],
                  default: 'standard'
                }
              },
              required: ['concept']
            }
          }
        ]
      },
      id
    };
  }

  async handleToolCall(params, id) {
    const { name, arguments: args } = params;
    
    if (name !== 'brainstormKeywords') {
      return {
        jsonrpc: '2.0',
        error: { code: -32602, message: `Unknown tool: ${name}` },
        id
      };
    }

    try {
      const result = await this.brainstormKeywords(args);
      return {
        jsonrpc: '2.0',
        result: {
          content: result
        },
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

  async brainstormKeywords({ concept, targetAudience, contentStyle, depth = 'standard' }) {
    if (!concept) {
      throw new Error('Concept is required');
    }

    console.log(`Generating keywords for: "${concept}"`);
    
    const keywords = [];
    const conceptWords = concept.toLowerCase().split(' ').filter(w => w.length > 2);
    
    // Depth determines how many keywords we generate
    const counts = {
      basic: { primary: 2, secondary: 3, longTail: 5 },
      standard: { primary: 3, secondary: 5, longTail: 10 },
      comprehensive: { primary: 5, secondary: 10, longTail: 20 }
    };
    
    const count = counts[depth];
    
    // Primary keywords (exact match, high competition)
    keywords.push({
      keyword: concept.toLowerCase(),
      category: 'primary',
      searchVolume: 'high',
      competition: 'high',
      relevance: 1.0
    });
    
    // Add style-specific primary keyword if provided
    if (contentStyle && contentStyle !== 'other') {
      keywords.push({
        keyword: `${concept.toLowerCase()} ${contentStyle}`,
        category: 'primary',
        searchVolume: 'medium',
        competition: 'medium',
        relevance: 0.95
      });
    }
    
    // Secondary keywords (variations)
    const secondaryPrefixes = ['how to', 'best', 'top', 'ultimate guide to', 'complete'];
    const secondarySuffixes = ['tutorial', 'guide', 'tips', 'explained', 'for beginners', '2025', '2024'];
    
    for (let i = 0; i < Math.min(count.secondary, secondaryPrefixes.length); i++) {
      keywords.push({
        keyword: `${secondaryPrefixes[i]} ${concept.toLowerCase()}`,
        category: 'secondary',
        searchVolume: 'medium',
        competition: 'medium',
        relevance: 0.85
      });
    }
    
    for (let i = 0; i < Math.min(count.secondary, secondarySuffixes.length); i++) {
      keywords.push({
        keyword: `${concept.toLowerCase()} ${secondarySuffixes[i]}`,
        category: 'secondary',
        searchVolume: 'medium',
        competition: i < 3 ? 'medium' : 'low',
        relevance: 0.80
      });
    }
    
    // Long-tail keywords (specific, low competition)
    const longTailTemplates = [
      `what is ${concept.toLowerCase()}`,
      `how does ${concept.toLowerCase()} work`,
      `${concept.toLowerCase()} step by step`,
      `easy ${concept.toLowerCase()} tutorial`,
      `${concept.toLowerCase()} mistakes to avoid`,
      `${concept.toLowerCase()} vs alternatives`,
      `is ${concept.toLowerCase()} worth it`,
      `${concept.toLowerCase()} setup guide`,
      `${concept.toLowerCase()} troubleshooting`,
      `${concept.toLowerCase()} frequently asked questions`
    ];
    
    // Add audience-specific long-tail keywords
    if (targetAudience) {
      longTailTemplates.push(
        `${concept.toLowerCase()} for ${targetAudience}`,
        `${targetAudience} ${concept.toLowerCase()} guide`,
        `best ${concept.toLowerCase()} for ${targetAudience}`
      );
    }
    
    for (let i = 0; i < Math.min(count.longTail, longTailTemplates.length); i++) {
      keywords.push({
        keyword: longTailTemplates[i],
        category: 'long-tail',
        searchVolume: 'low',
        competition: 'low',
        relevance: 0.70
      });
    }
    
    // Add some creative combinations from concept words
    if (conceptWords.length > 1) {
      for (let i = 0; i < Math.min(3, conceptWords.length); i++) {
        keywords.push({
          keyword: `${conceptWords[i]} tutorial ${new Date().getFullYear()}`,
          category: 'long-tail',
          searchVolume: 'low',
          competition: 'low',
          relevance: 0.65
        });
      }
    }
    
    // Return formatted response
    return {
      concept,
      targetAudience: targetAudience || 'general',
      contentStyle: contentStyle || 'general',
      generatedAt: new Date().toISOString(),
      totalKeywords: keywords.length,
      keywords: keywords,
      categories: {
        primary: keywords.filter(k => k.category === 'primary').length,
        secondary: keywords.filter(k => k.category === 'secondary').length,
        longTail: keywords.filter(k => k.category === 'long-tail').length
      },
      recommendations: [
        'Focus on 2-3 primary keywords for title optimization',
        'Use secondary keywords in your description',
        'Incorporate long-tail keywords naturally in your script',
        targetAudience ? `Emphasize content relevance for ${targetAudience}` : 'Consider defining a specific target audience'
      ]
    };
  }
}

// Start the server
const server = new YTKeywordBrainstormer();
server.start();

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing WebSocket server');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received: closing WebSocket server');
  process.exit(0);
});