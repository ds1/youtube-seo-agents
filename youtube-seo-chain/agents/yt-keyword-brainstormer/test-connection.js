// Test script for YT-Keyword-Brainstormer MCP Server

const WebSocket = require('ws');

async function testConnection() {
  // Use localhost for local testing, update with Replit URL when deployed
  const url = process.env.REPL_SLUG 
    ? `wss://${process.env.REPL_SLUG}.${process.env.REPL_OWNER}.repl.co`
    : 'ws://localhost:3000';
    
  console.log(`Testing connection to: ${url}\n`);
  
  const ws = new WebSocket(url);
  
  ws.on('open', async function open() {
    console.log('✅ Connected successfully!\n');
    
    // Test 1: Ping
    console.log('Test 1: Sending ping...');
    ws.send(JSON.stringify({
      jsonrpc: '2.0',
      method: 'ping',
      id: 1
    }));
  });
  
  let testNumber = 1;
  
  ws.on('message', function message(data) {
    const response = JSON.parse(data.toString());
    console.log('Response:', JSON.stringify(response, null, 2), '\n');
    
    if (response.id === 1) {
      // Test 2: List tools
      console.log('Test 2: Listing tools...');
      ws.send(JSON.stringify({
        jsonrpc: '2.0',
        method: 'tools/list',
        id: 2
      }));
    } else if (response.id === 2) {
      // Test 3: Call brainstormKeywords with basic input
      console.log('Test 3: Calling brainstormKeywords (basic)...');
      ws.send(JSON.stringify({
        jsonrpc: '2.0',
        method: 'tools/call',
        params: {
          name: 'brainstormKeywords',
          arguments: {
            concept: 'Building a Discord Bot',
            depth: 'basic'
          }
        },
        id: 3
      }));
    } else if (response.id === 3) {
      // Test 4: Call with full parameters
      console.log('Test 4: Calling brainstormKeywords (comprehensive)...');
      ws.send(JSON.stringify({
        jsonrpc: '2.0',
        method: 'tools/call',
        params: {
          name: 'brainstormKeywords',
          arguments: {
            concept: 'Machine Learning for Beginners',
            targetAudience: 'programming students',
            contentStyle: 'tutorial',
            depth: 'comprehensive'
          }
        },
        id: 4
      }));
    } else if (response.id === 4) {
      console.log('✅ All tests completed successfully!');
      ws.close();
    }
  });
  
  ws.on('error', function error(err) {
    console.error('❌ Connection error:', err.message);
  });
  
  ws.on('close', function close() {
    console.log('\n📡 Connection closed');
  });
}

// Run the test
console.log('🧪 YT-Keyword-Brainstormer MCP Server Test\n');
console.log('========================================\n');
testConnection();