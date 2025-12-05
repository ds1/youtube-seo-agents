#!/usr/bin/env node

/**
 * Test All Deployed Agents
 *
 * Tests connectivity and basic functionality of all 10 deployed YouTube SEO agents.
 */

const WebSocket = require('ws');

const DEPLOYED_AGENTS = [
  { name: 'yt-keyword-brainstormer', url: 'wss://yt-keyword-brainstormer-agt.replit.app' },
  { name: 'yt-keyword-analyzer', url: 'wss://yt-keyword-analyzer--agtdomains.replit.app' },
  { name: 'yt-title-generator', url: 'wss://yt-title-generator--agtdomains.replit.app' },
  { name: 'yt-description-writer', url: 'wss://yt-description-writer--agtdomains.replit.app' },
  { name: 'yt-tag-generator', url: 'wss://yt-tag-generator--agtdomains.replit.app' },
  { name: 'yt-hashtag-creator', url: 'wss://yt-hashtag-creator--agtdomains.replit.app' },
  { name: 'yt-script-optimizer', url: 'wss://yt-script-optimizer--agtdomains.replit.app' },
  { name: 'yt-metadata-validator', url: 'wss://yt-metadata-validator--agtdomains.replit.app' },
  { name: 'yt-refinement-agent', url: 'wss://yt-refinement-agent--agtdomains.replit.app' },
  { name: 'yt-orchestrator', url: 'wss://yt-orchestrator--agtdomains.replit.app' }
];

const TIMEOUT = 15000;

async function testAgent(agent) {
  return new Promise((resolve) => {
    const result = {
      name: agent.name,
      url: agent.url,
      connected: false,
      ping: false,
      tools: null,
      error: null
    };

    try {
      const ws = new WebSocket(agent.url);
      let step = 'ping';

      const timeout = setTimeout(() => {
        ws.close();
        result.error = 'Timeout';
        resolve(result);
      }, TIMEOUT);

      ws.on('open', () => {
        result.connected = true;
        // Send ping
        ws.send(JSON.stringify({
          jsonrpc: '2.0',
          method: 'ping',
          id: 1
        }));
      });

      ws.on('message', (data) => {
        try {
          const response = JSON.parse(data.toString());

          if (response.id === 1 && step === 'ping') {
            result.ping = true;
            step = 'tools';
            // Request tools list
            ws.send(JSON.stringify({
              jsonrpc: '2.0',
              method: 'tools/list',
              id: 2
            }));
          } else if (response.id === 2 && step === 'tools') {
            if (response.result && response.result.tools) {
              result.tools = response.result.tools.map(t => t.name);
            }
            clearTimeout(timeout);
            ws.close();
            resolve(result);
          }
        } catch (e) {
          result.error = e.message;
        }
      });

      ws.on('error', (err) => {
        clearTimeout(timeout);
        result.error = err.message;
        resolve(result);
      });

    } catch (e) {
      result.error = e.message;
      resolve(result);
    }
  });
}

async function main() {
  console.log('='.repeat(70));
  console.log('YouTube SEO Chain - Deployed Agents Test');
  console.log('='.repeat(70));
  console.log('');
  console.log(`Testing ${DEPLOYED_AGENTS.length} agents...\n`);

  const results = [];

  for (const agent of DEPLOYED_AGENTS) {
    process.stdout.write(`Testing ${agent.name}... `);
    const result = await testAgent(agent);
    results.push(result);

    if (result.connected && result.ping && result.tools) {
      console.log(`OK (${result.tools.join(', ')})`);
    } else if (result.connected && result.ping) {
      console.log(`PARTIAL (connected, ping ok, no tools)`);
    } else if (result.connected) {
      console.log(`PARTIAL (connected only)`);
    } else {
      console.log(`FAILED: ${result.error || 'Could not connect'}`);
    }
  }

  // Summary
  console.log('\n' + '='.repeat(70));
  console.log('SUMMARY');
  console.log('='.repeat(70));

  const passed = results.filter(r => r.connected && r.ping && r.tools);
  const partial = results.filter(r => r.connected && (!r.ping || !r.tools));
  const failed = results.filter(r => !r.connected);

  console.log(`\nTotal: ${results.length}`);
  console.log(`Passed: ${passed.length}`);
  console.log(`Partial: ${partial.length}`);
  console.log(`Failed: ${failed.length}`);

  if (failed.length > 0) {
    console.log('\nFailed agents:');
    for (const r of failed) {
      console.log(`  - ${r.name}: ${r.error}`);
    }
  }

  if (partial.length > 0) {
    console.log('\nPartial agents:');
    for (const r of partial) {
      console.log(`  - ${r.name}: connected=${r.connected}, ping=${r.ping}, tools=${!!r.tools}`);
    }
  }

  console.log('\n' + '='.repeat(70));

  if (passed.length === results.length) {
    console.log('All agents are operational!');
    console.log('\nYouTube SEO Chain is ready for use.');
  }

  process.exit(failed.length > 0 ? 1 : 0);
}

main().catch(console.error);
