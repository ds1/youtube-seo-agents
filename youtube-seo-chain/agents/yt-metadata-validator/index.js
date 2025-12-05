// YT-Metadata-Validator MCP Server
// Validates YouTube metadata against best practices and platform requirements

const WebSocket = require('ws');

class YTMetadataValidator {
  constructor() {
    this.name = 'YT-Metadata-Validator';
    this.version = '1.0.0';
    this.capabilities = ['youtube', 'validation', 'quality', 'seo'];
    this.port = process.env.PORT || 3000;

    // YouTube platform limits
    this.limits = {
      title: {
        max: 100,
        recommended: { min: 40, max: 60 },
        critical: 70 // After this, truncation in search results
      },
      description: {
        max: 5000,
        recommended: { min: 200, max: 2000 },
        foldPoint: 150 // Characters visible before "show more"
      },
      tags: {
        maxTotal: 500, // Total characters
        maxPerTag: 30,
        recommendedCount: { min: 5, max: 15 }
      },
      hashtags: {
        max: 15,
        recommended: { min: 3, max: 5 },
        aboveTitle: 3 // First 3 appear above title
      }
    };

    // SEO best practices checklist
    this.seoChecklist = {
      title: [
        'Contains primary keyword',
        'Keyword near the beginning',
        'Appropriate length (40-60 chars)',
        'No clickbait that doesn\'t deliver',
        'Includes numbers or power words'
      ],
      description: [
        'Primary keyword in first 150 chars',
        'Contains relevant links',
        'Includes timestamps',
        'Has call to action',
        'Natural keyword integration'
      ],
      tags: [
        'Includes exact match keywords',
        'Mix of broad and specific tags',
        'Channel name included',
        'No irrelevant tags',
        'Within character limit'
      ]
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
      console.log(`📡 Published WebSocket URL: wss://yt-metadata-validator-agt.replit.app`);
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
            name: 'validateMetadata',
            description: 'Validate YouTube video metadata against best practices',
            inputSchema: {
              type: 'object',
              properties: {
                title: {
                  type: 'string',
                  description: 'Video title to validate'
                },
                description: {
                  type: 'string',
                  description: 'Video description to validate'
                },
                tags: {
                  type: 'array',
                  items: { type: 'string' },
                  description: 'Video tags to validate'
                },
                hashtags: {
                  type: 'array',
                  items: { type: 'string' },
                  description: 'Hashtags to validate'
                },
                keywords: {
                  type: 'object',
                  description: 'Keywords data from analyzer for SEO validation'
                },
                channelName: {
                  type: 'string',
                  description: 'Channel name for branded tag validation'
                },
                strictMode: {
                  type: 'boolean',
                  default: false,
                  description: 'Enable strict validation for maximum SEO'
                }
              },
              required: ['title']
            }
          }
        ]
      },
      id
    };
  }

  async handleToolCall(params, id) {
    const { name, arguments: args } = params;

    if (name !== 'validateMetadata') {
      return {
        jsonrpc: '2.0',
        error: { code: -32602, message: `Unknown tool: ${name}` },
        id
      };
    }

    try {
      const result = await this.validateMetadata(args);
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

  async validateMetadata({
    title,
    description = '',
    tags = [],
    hashtags = [],
    keywords = {},
    channelName = '',
    strictMode = false
  }) {
    if (!title) {
      throw new Error('Title is required');
    }

    console.log(`Validating metadata for: "${title.substring(0, 50)}..."`);

    // Extract primary keywords for SEO validation
    const primaryKeywords = keywords?.recommended?.primary?.map(k => k.keyword) || [];
    const allKeywords = [
      ...primaryKeywords,
      ...(keywords?.recommended?.secondary?.map(k => k.keyword) || [])
    ];

    // Validate each component
    const titleValidation = this.validateTitle(title, primaryKeywords, strictMode);
    const descriptionValidation = this.validateDescription(description, allKeywords, strictMode);
    const tagsValidation = this.validateTags(tags, allKeywords, channelName, strictMode);
    const hashtagsValidation = this.validateHashtags(hashtags, strictMode);

    // Calculate overall score
    const scores = [
      titleValidation.score,
      descriptionValidation.score,
      tagsValidation.score,
      hashtagsValidation.score
    ].filter(s => s !== null);

    const overallScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);

    // Collect all issues
    const allIssues = [
      ...titleValidation.issues.map(i => ({ ...i, component: 'title' })),
      ...descriptionValidation.issues.map(i => ({ ...i, component: 'description' })),
      ...tagsValidation.issues.map(i => ({ ...i, component: 'tags' })),
      ...hashtagsValidation.issues.map(i => ({ ...i, component: 'hashtags' }))
    ];

    // Sort issues by severity
    allIssues.sort((a, b) => {
      const severityOrder = { error: 0, warning: 1, suggestion: 2 };
      return severityOrder[a.severity] - severityOrder[b.severity];
    });

    // Determine if ready to publish
    const criticalIssues = allIssues.filter(i => i.severity === 'error');
    const isReadyToPublish = criticalIssues.length === 0;

    return {
      validatedAt: new Date().toISOString(),
      strictMode,
      overallScore,
      overallRating: this.getScoreRating(overallScore),
      isReadyToPublish,
      summary: {
        totalIssues: allIssues.length,
        errors: allIssues.filter(i => i.severity === 'error').length,
        warnings: allIssues.filter(i => i.severity === 'warning').length,
        suggestions: allIssues.filter(i => i.severity === 'suggestion').length
      },
      components: {
        title: titleValidation,
        description: descriptionValidation,
        tags: tagsValidation,
        hashtags: hashtagsValidation
      },
      allIssues,
      criticalFixes: criticalIssues.map(i => i.message),
      recommendations: this.generateRecommendations(
        titleValidation,
        descriptionValidation,
        tagsValidation,
        hashtagsValidation
      ),
      seoChecklist: this.generateSEOChecklist(
        title,
        description,
        tags,
        primaryKeywords
      )
    };
  }

  validateTitle(title, primaryKeywords, strictMode) {
    const issues = [];
    let score = 100;

    // Length checks
    const length = title.length;

    if (length > this.limits.title.max) {
      issues.push({
        severity: 'error',
        message: `Title exceeds maximum length (${length}/${this.limits.title.max} chars)`,
        fix: 'Shorten title to under 100 characters'
      });
      score -= 30;
    } else if (length > this.limits.title.critical) {
      issues.push({
        severity: 'warning',
        message: `Title may be truncated in search results (${length} chars)`,
        fix: 'Keep title under 70 characters for full visibility'
      });
      score -= 15;
    } else if (length < this.limits.title.recommended.min) {
      issues.push({
        severity: 'suggestion',
        message: `Title is short (${length} chars) - may miss SEO opportunities`,
        fix: 'Consider adding more descriptive keywords'
      });
      score -= 5;
    }

    // Keyword checks
    if (primaryKeywords.length > 0) {
      const primaryKeyword = primaryKeywords[0].toLowerCase();
      const titleLower = title.toLowerCase();

      if (!titleLower.includes(primaryKeyword)) {
        issues.push({
          severity: strictMode ? 'error' : 'warning',
          message: `Primary keyword "${primaryKeywords[0]}" not found in title`,
          fix: `Include "${primaryKeywords[0]}" in your title`
        });
        score -= strictMode ? 25 : 15;
      } else {
        const keywordPosition = titleLower.indexOf(primaryKeyword);
        if (keywordPosition > 30) {
          issues.push({
            severity: 'suggestion',
            message: 'Primary keyword appears late in title',
            fix: 'Move primary keyword closer to the beginning'
          });
          score -= 5;
        }
      }
    }

    // Format checks
    if (title === title.toUpperCase() && title.length > 10) {
      issues.push({
        severity: 'warning',
        message: 'All caps titles may appear spammy',
        fix: 'Use proper capitalization'
      });
      score -= 10;
    }

    // Clickbait patterns (basic check)
    const clickbaitPatterns = /won't believe|shocking|insane|crazy/i;
    if (clickbaitPatterns.test(title) && strictMode) {
      issues.push({
        severity: 'suggestion',
        message: 'Title contains potential clickbait phrases',
        fix: 'Ensure title accurately represents content'
      });
      score -= 5;
    }

    // Power word check
    const powerWords = /best|ultimate|complete|guide|how to|tips|\d+/i;
    const hasPowerWord = powerWords.test(title);

    return {
      score: Math.max(0, score),
      rating: this.getScoreRating(Math.max(0, score)),
      length,
      limits: this.limits.title,
      hasPrimaryKeyword: primaryKeywords.length > 0 &&
        title.toLowerCase().includes(primaryKeywords[0].toLowerCase()),
      hasPowerWord,
      issues
    };
  }

  validateDescription(description, keywords, strictMode) {
    const issues = [];
    let score = 100;

    if (!description || description.trim().length === 0) {
      return {
        score: 0,
        rating: 'poor',
        length: 0,
        issues: [{
          severity: 'error',
          message: 'Description is empty',
          fix: 'Add a description with at least 200 characters'
        }]
      };
    }

    const length = description.length;

    // Length checks
    if (length < this.limits.description.recommended.min) {
      issues.push({
        severity: 'warning',
        message: `Description is too short (${length} chars)`,
        fix: `Expand to at least ${this.limits.description.recommended.min} characters`
      });
      score -= 20;
    } else if (length > this.limits.description.max) {
      issues.push({
        severity: 'error',
        message: `Description exceeds maximum (${length}/${this.limits.description.max})`,
        fix: 'Shorten description to under 5000 characters'
      });
      score -= 30;
    }

    // First 150 characters (above fold) check
    const aboveFold = description.substring(0, this.limits.description.foldPoint);
    const primaryKeyword = keywords[0]?.toLowerCase();

    if (primaryKeyword && !aboveFold.toLowerCase().includes(primaryKeyword)) {
      issues.push({
        severity: strictMode ? 'warning' : 'suggestion',
        message: 'Primary keyword not in first 150 characters',
        fix: 'Add primary keyword to the beginning of description'
      });
      score -= 10;
    }

    // Structure checks
    const hasTimestamps = /\d{1,2}:\d{2}/.test(description);
    const hasLinks = /https?:\/\//.test(description);
    const hasCTA = /subscribe|like|comment|share/i.test(description);
    const hasHashtags = /#\w+/.test(description);

    if (!hasTimestamps) {
      issues.push({
        severity: 'suggestion',
        message: 'No timestamps found in description',
        fix: 'Add timestamps to improve navigation and SEO'
      });
      score -= 5;
    }

    if (!hasCTA) {
      issues.push({
        severity: 'suggestion',
        message: 'No call to action found',
        fix: 'Add engagement prompts (subscribe, like, comment)'
      });
      score -= 5;
    }

    // Keyword density check
    const words = description.split(/\s+/).length;
    const keywordCount = keywords.reduce((count, kw) => {
      const regex = new RegExp(kw, 'gi');
      return count + (description.match(regex) || []).length;
    }, 0);
    const density = (keywordCount / words) * 100;

    if (density > 5) {
      issues.push({
        severity: 'warning',
        message: `Keyword density is high (${density.toFixed(1)}%)`,
        fix: 'Reduce keyword repetition to avoid appearing spammy'
      });
      score -= 10;
    }

    return {
      score: Math.max(0, score),
      rating: this.getScoreRating(Math.max(0, score)),
      length,
      limits: this.limits.description,
      structure: {
        hasTimestamps,
        hasLinks,
        hasCTA,
        hasHashtags
      },
      keywordDensity: density.toFixed(2) + '%',
      issues
    };
  }

  validateTags(tags, keywords, channelName, strictMode) {
    const issues = [];
    let score = 100;

    if (!tags || tags.length === 0) {
      return {
        score: 30,
        rating: 'poor',
        count: 0,
        issues: [{
          severity: 'warning',
          message: 'No tags provided',
          fix: 'Add 5-15 relevant tags'
        }]
      };
    }

    // Count check
    if (tags.length < this.limits.tags.recommendedCount.min) {
      issues.push({
        severity: 'suggestion',
        message: `Only ${tags.length} tags - consider adding more`,
        fix: `Add at least ${this.limits.tags.recommendedCount.min} tags`
      });
      score -= 10;
    } else if (tags.length > this.limits.tags.recommendedCount.max) {
      issues.push({
        severity: 'suggestion',
        message: `Many tags (${tags.length}) - quality over quantity`,
        fix: 'Focus on most relevant tags'
      });
      score -= 5;
    }

    // Character count check
    const totalChars = tags.reduce((sum, tag) => sum + tag.length, 0);
    if (totalChars > this.limits.tags.maxTotal) {
      issues.push({
        severity: 'error',
        message: `Total tag characters (${totalChars}) exceeds limit (${this.limits.tags.maxTotal})`,
        fix: 'Remove some tags or shorten them'
      });
      score -= 25;
    }

    // Individual tag checks
    const longTags = tags.filter(t => t.length > this.limits.tags.maxPerTag);
    if (longTags.length > 0) {
      issues.push({
        severity: 'warning',
        message: `${longTags.length} tag(s) exceed ${this.limits.tags.maxPerTag} characters`,
        fix: `Shorten these tags: ${longTags.slice(0, 3).join(', ')}`
      });
      score -= 10;
    }

    // Keyword presence check
    const tagsLower = tags.map(t => t.toLowerCase());
    const primaryKeyword = keywords[0]?.toLowerCase();

    if (primaryKeyword && !tagsLower.some(t => t.includes(primaryKeyword))) {
      issues.push({
        severity: strictMode ? 'warning' : 'suggestion',
        message: 'Primary keyword not found in tags',
        fix: `Add "${keywords[0]}" as a tag`
      });
      score -= 10;
    }

    // Channel name check
    if (channelName && !tagsLower.includes(channelName.toLowerCase())) {
      issues.push({
        severity: 'suggestion',
        message: 'Channel name not in tags',
        fix: `Add "${channelName}" for brand association`
      });
      score -= 5;
    }

    // Duplicate check
    const uniqueTags = new Set(tagsLower);
    if (uniqueTags.size < tags.length) {
      issues.push({
        severity: 'warning',
        message: 'Duplicate tags found',
        fix: 'Remove duplicate tags'
      });
      score -= 10;
    }

    return {
      score: Math.max(0, score),
      rating: this.getScoreRating(Math.max(0, score)),
      count: tags.length,
      totalCharacters: totalChars,
      limits: this.limits.tags,
      hasPrimaryKeyword: primaryKeyword && tagsLower.some(t => t.includes(primaryKeyword)),
      hasChannelName: channelName && tagsLower.includes(channelName.toLowerCase()),
      issues
    };
  }

  validateHashtags(hashtags, strictMode) {
    const issues = [];
    let score = 100;

    if (!hashtags || hashtags.length === 0) {
      return {
        score: 60,
        rating: 'fair',
        count: 0,
        issues: [{
          severity: 'suggestion',
          message: 'No hashtags provided',
          fix: 'Add 3-5 relevant hashtags'
        }]
      };
    }

    // Count check
    if (hashtags.length > this.limits.hashtags.max) {
      issues.push({
        severity: 'error',
        message: `Too many hashtags (${hashtags.length}/${this.limits.hashtags.max})`,
        fix: 'Reduce to 15 or fewer hashtags'
      });
      score -= 25;
    } else if (hashtags.length > this.limits.hashtags.recommended.max) {
      issues.push({
        severity: 'suggestion',
        message: `Many hashtags (${hashtags.length}) - 3-5 is optimal`,
        fix: 'Consider reducing to focus on best hashtags'
      });
      score -= 5;
    } else if (hashtags.length < this.limits.hashtags.recommended.min) {
      issues.push({
        severity: 'suggestion',
        message: `Only ${hashtags.length} hashtag(s)`,
        fix: 'Add at least 3 hashtags'
      });
      score -= 10;
    }

    // Format check
    const malformed = hashtags.filter(h => !h.startsWith('#'));
    if (malformed.length > 0) {
      issues.push({
        severity: 'error',
        message: 'Some hashtags missing # prefix',
        fix: `Add # to: ${malformed.join(', ')}`
      });
      score -= 15;
    }

    // Spaces check
    const withSpaces = hashtags.filter(h => /\s/.test(h));
    if (withSpaces.length > 0) {
      issues.push({
        severity: 'error',
        message: 'Hashtags cannot contain spaces',
        fix: `Fix: ${withSpaces.join(', ')}`
      });
      score -= 15;
    }

    return {
      score: Math.max(0, score),
      rating: this.getScoreRating(Math.max(0, score)),
      count: hashtags.length,
      limits: this.limits.hashtags,
      aboveTitleHashtags: hashtags.slice(0, this.limits.hashtags.aboveTitle),
      issues
    };
  }

  getScoreRating(score) {
    if (score >= 90) return 'excellent';
    if (score >= 75) return 'good';
    if (score >= 60) return 'fair';
    if (score >= 40) return 'needs improvement';
    return 'poor';
  }

  generateRecommendations(title, description, tags, hashtags) {
    const recommendations = [];

    // Priority fixes
    if (title.score < 70) {
      recommendations.push({
        priority: 'high',
        area: 'title',
        action: 'Improve your title - it\'s the most important SEO element'
      });
    }

    if (description.score < 60) {
      recommendations.push({
        priority: 'high',
        area: 'description',
        action: 'Expand your description with keywords and useful information'
      });
    }

    if (tags.score < 50) {
      recommendations.push({
        priority: 'medium',
        area: 'tags',
        action: 'Add more relevant tags to improve discoverability'
      });
    }

    // General recommendations
    if (!description.structure?.hasTimestamps) {
      recommendations.push({
        priority: 'medium',
        area: 'description',
        action: 'Add timestamps to boost watch time and SEO'
      });
    }

    if (hashtags.count < 3) {
      recommendations.push({
        priority: 'low',
        area: 'hashtags',
        action: 'Add hashtags for additional discovery'
      });
    }

    return recommendations;
  }

  generateSEOChecklist(title, description, tags, primaryKeywords) {
    const primaryKeyword = primaryKeywords[0]?.toLowerCase() || '';

    return {
      title: [
        {
          check: 'Primary keyword in title',
          passed: primaryKeyword && title.toLowerCase().includes(primaryKeyword)
        },
        {
          check: 'Optimal length (40-60 chars)',
          passed: title.length >= 40 && title.length <= 60
        },
        {
          check: 'Contains numbers or power words',
          passed: /\d|best|ultimate|how to|guide|tips/i.test(title)
        }
      ],
      description: [
        {
          check: 'Keyword in first 150 chars',
          passed: primaryKeyword && description.substring(0, 150).toLowerCase().includes(primaryKeyword)
        },
        {
          check: 'Contains timestamps',
          passed: /\d{1,2}:\d{2}/.test(description)
        },
        {
          check: 'Has call to action',
          passed: /subscribe|like|comment/i.test(description)
        },
        {
          check: 'Minimum 200 characters',
          passed: description.length >= 200
        }
      ],
      tags: [
        {
          check: 'Has 5+ tags',
          passed: tags.length >= 5
        },
        {
          check: 'Primary keyword in tags',
          passed: primaryKeyword && tags.some(t => t.toLowerCase().includes(primaryKeyword))
        },
        {
          check: 'Within character limit',
          passed: tags.reduce((sum, t) => sum + t.length, 0) <= 500
        }
      ]
    };
  }
}

// Start the server
const server = new YTMetadataValidator();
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
