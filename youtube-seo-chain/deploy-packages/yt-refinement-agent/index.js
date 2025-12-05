// YT-Refinement-Agent MCP Server
// Refines and improves YouTube metadata based on validation feedback

const WebSocket = require('ws');

class YTRefinementAgent {
  constructor() {
    this.name = 'YT-Refinement-Agent';
    this.version = '1.0.0';
    this.capabilities = ['youtube', 'refinement', 'improvement', 'optimization'];
    this.port = process.env.PORT || 3000;

    // Refinement strategies
    this.strategies = {
      title: {
        shorten: 'Remove filler words, use abbreviations',
        addKeyword: 'Insert primary keyword naturally',
        addPowerWord: 'Add engaging words (Best, Ultimate, How to)',
        restructure: 'Reorder for keyword prominence'
      },
      description: {
        expand: 'Add more detail and keywords',
        restructure: 'Improve organization with sections',
        addCTA: 'Include calls to action',
        addTimestamps: 'Add video chapter markers'
      },
      tags: {
        diversify: 'Add mix of broad and specific tags',
        prioritize: 'Reorder by relevance',
        addBranded: 'Include channel/brand tags',
        removeDuplicates: 'Clean up redundant tags'
      }
    };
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

    if (process.env.REPLIT_ENVIRONMENT === 'production') {
      console.log(`📡 Published WebSocket URL: wss://yt-refinement-agent-agt.replit.app`);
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
            name: 'refineMetadata',
            description: 'Refine YouTube metadata based on validation feedback',
            inputSchema: {
              type: 'object',
              properties: {
                metadata: {
                  type: 'object',
                  description: 'Current metadata (title, description, tags, hashtags)',
                  properties: {
                    title: { type: 'string' },
                    description: { type: 'string' },
                    tags: { type: 'array', items: { type: 'string' } },
                    hashtags: { type: 'array', items: { type: 'string' } }
                  }
                },
                validationResult: {
                  type: 'object',
                  description: 'Validation result from metadata validator'
                },
                keywords: {
                  type: 'object',
                  description: 'Keywords data from analyzer'
                },
                concept: {
                  type: 'string',
                  description: 'Video concept/topic'
                },
                targetScore: {
                  type: 'number',
                  default: 85,
                  description: 'Target validation score to achieve'
                },
                preserveStyle: {
                  type: 'boolean',
                  default: true,
                  description: 'Try to preserve original style while refining'
                }
              },
              required: ['metadata', 'concept']
            }
          }
        ]
      },
      id
    };
  }

  async handleToolCall(params, id) {
    const { name, arguments: args } = params;

    if (name !== 'refineMetadata') {
      return {
        jsonrpc: '2.0',
        error: { code: -32602, message: `Unknown tool: ${name}` },
        id
      };
    }

    try {
      const result = await this.refineMetadata(args);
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

  async refineMetadata({
    metadata,
    validationResult,
    keywords,
    concept,
    targetScore = 85,
    preserveStyle = true
  }) {
    if (!metadata || !concept) {
      throw new Error('Metadata and concept are required');
    }

    console.log(`Refining metadata for: "${concept}"`);

    // Extract keywords
    const primaryKeywords = keywords?.recommended?.primary?.map(k => k.keyword) || [concept];
    const secondaryKeywords = keywords?.recommended?.secondary?.map(k => k.keyword) || [];

    // Identify issues to fix
    const issues = validationResult?.allIssues || [];
    const componentScores = validationResult?.components || {};

    // Refine each component
    const refinedTitle = this.refineTitle(
      metadata.title,
      primaryKeywords,
      componentScores.title?.issues || [],
      preserveStyle
    );

    const refinedDescription = this.refineDescription(
      metadata.description || '',
      primaryKeywords,
      secondaryKeywords,
      componentScores.description?.issues || [],
      concept
    );

    const refinedTags = this.refineTags(
      metadata.tags || [],
      primaryKeywords,
      secondaryKeywords,
      componentScores.tags?.issues || []
    );

    const refinedHashtags = this.refineHashtags(
      metadata.hashtags || [],
      primaryKeywords,
      concept,
      componentScores.hashtags?.issues || []
    );

    // Track changes
    const changes = this.trackChanges(metadata, {
      title: refinedTitle,
      description: refinedDescription,
      tags: refinedTags,
      hashtags: refinedHashtags
    });

    return {
      concept,
      refinedAt: new Date().toISOString(),
      targetScore,
      original: metadata,
      refined: {
        title: refinedTitle,
        description: refinedDescription,
        tags: refinedTags,
        hashtags: refinedHashtags
      },
      changes,
      summary: {
        totalChanges: changes.length,
        componentsModified: [...new Set(changes.map(c => c.component))],
        issuesAddressed: issues.filter(i => this.isIssueAddressed(i, changes)).length
      },
      recommendations: this.generatePostRefinementRecommendations(
        refinedTitle,
        refinedDescription,
        refinedTags,
        refinedHashtags,
        primaryKeywords
      )
    };
  }

  refineTitle(title, primaryKeywords, issues, preserveStyle) {
    if (!title) return primaryKeywords[0] || 'Untitled Video';

    let refined = title;
    const primaryKeyword = primaryKeywords[0];

    // Check if keyword is missing
    if (primaryKeyword && !refined.toLowerCase().includes(primaryKeyword.toLowerCase())) {
      // Add keyword to beginning if space allows
      if (refined.length + primaryKeyword.length + 3 <= 70) {
        refined = `${this.capitalizeWords(primaryKeyword)}: ${refined}`;
      } else {
        // Try to work it in naturally
        const words = refined.split(' ');
        if (words.length > 2) {
          words.splice(1, 0, this.capitalizeWords(primaryKeyword) + ' -');
          refined = words.join(' ');
        }
      }
    }

    // Shorten if too long
    if (refined.length > 70) {
      refined = this.shortenTitle(refined, 65);
    }

    // Add power word if missing and space allows
    const powerWords = ['Best', 'Ultimate', 'Complete', 'Essential', 'Pro'];
    const hasPowerWord = powerWords.some(pw => refined.toLowerCase().includes(pw.toLowerCase()));

    if (!hasPowerWord && refined.length < 55) {
      // Add appropriate power word
      if (refined.toLowerCase().includes('guide')) {
        refined = refined.replace(/guide/i, 'Complete Guide');
      } else if (refined.toLowerCase().includes('tutorial')) {
        refined = refined.replace(/tutorial/i, 'Ultimate Tutorial');
      }
    }

    // Add year if not present and relevant
    const currentYear = new Date().getFullYear();
    if (!refined.includes(currentYear.toString()) && refined.length < 60) {
      refined = refined + ` (${currentYear})`;
    }

    return refined;
  }

  shortenTitle(title, maxLength) {
    if (title.length <= maxLength) return title;

    // Remove filler words
    const fillerWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for'];
    let words = title.split(' ');

    // Remove fillers from middle of title
    words = words.filter((word, index) => {
      if (index === 0 || index === words.length - 1) return true;
      return !fillerWords.includes(word.toLowerCase());
    });

    let shortened = words.join(' ');

    // If still too long, truncate with ellipsis
    if (shortened.length > maxLength) {
      shortened = shortened.substring(0, maxLength - 3) + '...';
    }

    return shortened;
  }

  refineDescription(description, primaryKeywords, secondaryKeywords, issues, concept) {
    let refined = description;

    // If empty or too short, generate a basic description
    if (!refined || refined.length < 100) {
      refined = this.generateBasicDescription(concept, primaryKeywords, secondaryKeywords);
    }

    const primaryKeyword = primaryKeywords[0];

    // Ensure primary keyword is in first 150 characters
    if (primaryKeyword && !refined.substring(0, 150).toLowerCase().includes(primaryKeyword.toLowerCase())) {
      const hook = `In this video about ${primaryKeyword}, `;
      refined = hook + refined.charAt(0).toLowerCase() + refined.slice(1);
    }

    // Add timestamps if missing
    if (!/\d{1,2}:\d{2}/.test(refined)) {
      const timestamps = `

TIMESTAMPS:
0:00 - Introduction
(Add more timestamps after editing your video)

`;
      // Insert after first paragraph
      const firstParagraphEnd = refined.indexOf('\n\n');
      if (firstParagraphEnd > 0) {
        refined = refined.slice(0, firstParagraphEnd) + timestamps + refined.slice(firstParagraphEnd);
      } else {
        refined = refined + timestamps;
      }
    }

    // Add CTA if missing
    if (!/subscribe|like|comment/i.test(refined)) {
      refined += `

----------------------------------------
If you found this helpful:
- LIKE this video
- SUBSCRIBE for more content
- COMMENT with your questions
----------------------------------------`;
    }

    // Add keywords section if description is short
    if (refined.length < 500 && secondaryKeywords.length > 0) {
      const keywordsSection = `

Topics covered: ${[...primaryKeywords, ...secondaryKeywords.slice(0, 5)].join(', ')}`;
      refined += keywordsSection;
    }

    return refined;
  }

  generateBasicDescription(concept, primaryKeywords, secondaryKeywords) {
    const primaryKeyword = primaryKeywords[0] || concept;
    const allKeywords = [...primaryKeywords, ...secondaryKeywords.slice(0, 3)];

    return `Welcome to this comprehensive video about ${primaryKeyword}!

In this video, you'll learn everything you need to know about ${concept}. Whether you're a beginner or looking to improve your skills, this content will help you achieve your goals.

WHAT YOU'LL LEARN:
- The fundamentals of ${primaryKeyword}
- Practical tips and techniques
- Common mistakes to avoid
- Best practices from experience

TIMESTAMPS:
0:00 - Introduction
(Update with actual timestamps)

Topics covered: ${allKeywords.join(', ')}

Don't forget to LIKE, SUBSCRIBE, and hit the notification bell for more content!`;
  }

  refineTags(tags, primaryKeywords, secondaryKeywords, issues) {
    let refined = [...tags];

    // Add primary keywords as tags if missing
    primaryKeywords.forEach(keyword => {
      if (!refined.some(t => t.toLowerCase() === keyword.toLowerCase())) {
        refined.unshift(keyword.toLowerCase());
      }
    });

    // Add secondary keywords
    secondaryKeywords.slice(0, 5).forEach(keyword => {
      if (!refined.some(t => t.toLowerCase() === keyword.toLowerCase())) {
        refined.push(keyword.toLowerCase());
      }
    });

    // Add year-based tag
    const currentYear = new Date().getFullYear();
    const yearTag = `${primaryKeywords[0] || 'video'} ${currentYear}`;
    if (!refined.some(t => t.includes(currentYear.toString()))) {
      refined.push(yearTag);
    }

    // Remove duplicates (case-insensitive)
    const seen = new Set();
    refined = refined.filter(tag => {
      const lower = tag.toLowerCase();
      if (seen.has(lower)) return false;
      seen.add(lower);
      return true;
    });

    // Filter tags that are too long
    refined = refined.filter(tag => tag.length <= 30);

    // Ensure total characters don't exceed 500
    let totalChars = refined.reduce((sum, t) => sum + t.length, 0);
    while (totalChars > 480 && refined.length > 5) {
      refined.pop();
      totalChars = refined.reduce((sum, t) => sum + t.length, 0);
    }

    // Limit to reasonable number
    return refined.slice(0, 15);
  }

  refineHashtags(hashtags, primaryKeywords, concept, issues) {
    let refined = [...hashtags];

    // Ensure all hashtags have # prefix
    refined = refined.map(h => h.startsWith('#') ? h : '#' + h);

    // Remove spaces from hashtags
    refined = refined.map(h => h.replace(/\s+/g, ''));

    // Add primary keyword hashtag if missing
    const primaryHashtag = '#' + (primaryKeywords[0] || concept).toLowerCase().replace(/\s+/g, '');
    if (!refined.some(h => h.toLowerCase() === primaryHashtag.toLowerCase())) {
      refined.unshift(primaryHashtag);
    }

    // Add concept hashtag
    const conceptHashtag = '#' + concept.toLowerCase().replace(/\s+/g, '');
    if (!refined.some(h => h.toLowerCase() === conceptHashtag.toLowerCase())) {
      refined.splice(1, 0, conceptHashtag);
    }

    // Remove duplicates
    const seen = new Set();
    refined = refined.filter(h => {
      const lower = h.toLowerCase();
      if (seen.has(lower)) return false;
      seen.add(lower);
      return true;
    });

    // Limit to 5 (optimal) to 15 (max)
    return refined.slice(0, 5);
  }

  trackChanges(original, refined) {
    const changes = [];

    // Title changes
    if (original.title !== refined.title) {
      changes.push({
        component: 'title',
        type: 'modified',
        original: original.title,
        refined: refined.title,
        reason: this.determineChangeReason(original.title, refined.title)
      });
    }

    // Description changes
    if (original.description !== refined.description) {
      changes.push({
        component: 'description',
        type: original.description ? 'modified' : 'created',
        lengthChange: refined.description.length - (original.description?.length || 0),
        reason: 'Improved SEO and structure'
      });
    }

    // Tag changes
    const originalTags = original.tags || [];
    const addedTags = refined.tags.filter(t => !originalTags.includes(t));
    const removedTags = originalTags.filter(t => !refined.tags.includes(t));

    if (addedTags.length > 0) {
      changes.push({
        component: 'tags',
        type: 'added',
        items: addedTags,
        reason: 'Added missing keyword tags'
      });
    }

    if (removedTags.length > 0) {
      changes.push({
        component: 'tags',
        type: 'removed',
        items: removedTags,
        reason: 'Removed duplicates or low-value tags'
      });
    }

    // Hashtag changes
    const originalHashtags = original.hashtags || [];
    const addedHashtags = refined.hashtags.filter(h => !originalHashtags.includes(h));

    if (addedHashtags.length > 0) {
      changes.push({
        component: 'hashtags',
        type: 'added',
        items: addedHashtags,
        reason: 'Added topic hashtags'
      });
    }

    return changes;
  }

  determineChangeReason(original, refined) {
    const reasons = [];

    if (refined.length < original.length) {
      reasons.push('shortened for better visibility');
    }

    if (/\d{4}/.test(refined) && !/\d{4}/.test(original)) {
      reasons.push('added year');
    }

    const powerWords = ['Best', 'Ultimate', 'Complete', 'Guide', 'Tutorial'];
    const addedPowerWord = powerWords.some(pw =>
      refined.toLowerCase().includes(pw.toLowerCase()) &&
      !original.toLowerCase().includes(pw.toLowerCase())
    );
    if (addedPowerWord) {
      reasons.push('added power word');
    }

    return reasons.length > 0 ? reasons.join(', ') : 'optimized for SEO';
  }

  isIssueAddressed(issue, changes) {
    // Check if any change addresses this issue
    return changes.some(change => {
      if (issue.component === change.component) {
        return true;
      }
      return false;
    });
  }

  generatePostRefinementRecommendations(title, description, tags, hashtags, keywords) {
    const recommendations = [];

    // Title recommendations
    if (title.length > 60) {
      recommendations.push({
        component: 'title',
        suggestion: 'Consider shortening further for mobile visibility'
      });
    }

    // Description recommendations
    if (description.length < 500) {
      recommendations.push({
        component: 'description',
        suggestion: 'Add more detail to description for better SEO'
      });
    }

    // Tag recommendations
    if (tags.length < 10) {
      recommendations.push({
        component: 'tags',
        suggestion: 'Consider adding more specific tags'
      });
    }

    // Final review recommendation
    recommendations.push({
      component: 'all',
      suggestion: 'Review refined metadata and run validation again'
    });

    return recommendations;
  }

  capitalizeWords(str) {
    return str.split(' ').map(word =>
      word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    ).join(' ');
  }
}

// Start the server
const server = new YTRefinementAgent();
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
