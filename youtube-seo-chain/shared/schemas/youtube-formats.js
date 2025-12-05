// YouTube Data Format Schemas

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
};