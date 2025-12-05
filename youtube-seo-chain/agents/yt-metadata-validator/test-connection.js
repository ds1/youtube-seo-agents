// Test script for yt-metadata-validator MCP Server

const WebSocket = require('ws');

async function testConnection() {
  const url = process.env.REPL_SLUG 
    ? `wss://${process.env.REPL_SLUG}.${process.env.REPL_OWNER}.repl.co`
    : 'ws://localhost:3000';
    
  console.log(`Testing connection to: ${url}\n`);
  
  const ws = new WebSocket(url);
  
  ws.on('open', async function open() {
    console.log('✅ Connected successfully!\n');
    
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
    console.log('Response:', JSON.stringify(response, null, 2), '\n');
    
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
    console.log('\n📡 Connection closed');
  });
}

// Run the test
console.log('🧪 yt-metadata-validator MCP Server Test\n');
console.log('========================================\n');
testConnection();