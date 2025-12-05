// Full Chain Test for YouTube SEO Optimization Agents
// Tests each agent's connectivity, tool listing, and basic functionality

const { spawn } = require('child_process');
const WebSocket = require('ws');
const path = require('path');

const AGENTS_DIR = path.join(__dirname, '..', 'agents');
const BASE_PORT = 3000;
const TEST_TIMEOUT = 10000;

const agents = [
  { name: 'yt-keyword-brainstormer', tool: 'brainstormKeywords', args: { concept: 'JavaScript tutorial', targetAudience: 'beginners', niche: 'programming' } },
  { name: 'yt-keyword-analyzer', tool: 'analyzeKeywords', args: { keywords: ['javascript tutorial', 'learn coding'], niche: 'programming' } },
  { name: 'yt-title-generator', tool: 'generateTitles', args: { concept: 'JavaScript Tutorial', keywords: ['javascript', 'tutorial', 'beginner'], targetAudience: 'beginners' } },
  { name: 'yt-description-writer', tool: 'writeDescription', args: { title: 'Learn JavaScript in 2024', concept: 'JavaScript basics', keywords: ['javascript', 'tutorial'] } },
  { name: 'yt-tag-generator', tool: 'generateTags', args: { concept: 'JavaScript Tutorial', title: 'Learn JavaScript', description: 'A beginner tutorial', keywords: ['javascript', 'tutorial'], niche: 'programming' } },
  { name: 'yt-hashtag-creator', tool: 'createHashtags', args: { concept: 'JavaScript Tutorial', title: 'Learn JavaScript', keywords: ['javascript', 'tutorial'], niche: 'programming' } },
  { name: 'yt-script-optimizer', tool: 'optimizeScript', args: { concept: 'JavaScript Tutorial', script: 'Hello everyone, today we learn JavaScript basics.', keywords: ['javascript', 'basics'] } },
  { name: 'yt-metadata-validator', tool: 'validateMetadata', args: { title: 'Learn JavaScript', description: 'A tutorial about JavaScript', tags: ['javascript', 'tutorial'] } },
  { name: 'yt-refinement-agent', tool: 'refineMetadata', args: { concept: 'JavaScript Tutorial', metadata: { title: 'Learn JavaScript', description: 'Tutorial', tags: ['javascript'] }, validationIssues: [{ field: 'description', issue: 'too short', severity: 'warning' }] } },
  { name: 'yt-orchestrator', tool: 'listAgents', args: {} }
];

class AgentTester {
  constructor() {
    this.processes = [];
    this.results = [];
  }

  async startAgent(agentName, port) {
    return new Promise((resolve, reject) => {
      const agentPath = path.join(AGENTS_DIR, agentName);
      const env = { ...process.env, PORT: port.toString() };

      const proc = spawn('node', ['index.js'], {
        cwd: agentPath,
        env,
        stdio: ['pipe', 'pipe', 'pipe']
      });

      this.processes.push(proc);

      let started = false;
      const timeout = setTimeout(() => {
        if (!started) {
          reject(new Error(`Timeout starting ${agentName}`));
        }
      }, 5000);

      proc.stdout.on('data', (data) => {
        const output = data.toString();
        if (output.includes('running on port') && !started) {
          started = true;
          clearTimeout(timeout);
          resolve(proc);
        }
      });

      proc.stderr.on('data', (data) => {
        const err = data.toString();
        if (err.includes('EADDRINUSE')) {
          clearTimeout(timeout);
          reject(new Error(`Port ${port} already in use`));
        }
      });

      proc.on('error', (err) => {
        clearTimeout(timeout);
        reject(err);
      });
    });
  }

  async testAgent(agentName, port, toolName, toolArgs) {
    return new Promise((resolve) => {
      const result = {
        agent: agentName,
        port,
        ping: false,
        toolsList: false,
        toolCall: false,
        error: null
      };

      try {
        const ws = new WebSocket(`ws://localhost:${port}`);
        let step = 0;

        const timeout = setTimeout(() => {
          ws.close();
          result.error = 'Timeout';
          resolve(result);
        }, TEST_TIMEOUT);

        ws.on('open', () => {
          // Step 1: Ping
          ws.send(JSON.stringify({ jsonrpc: '2.0', method: 'ping', id: 1 }));
        });

        ws.on('message', (data) => {
          try {
            const response = JSON.parse(data.toString());

            if (response.id === 1) {
              // Ping response
              result.ping = !!response.result;
              // Step 2: tools/list
              ws.send(JSON.stringify({ jsonrpc: '2.0', method: 'tools/list', id: 2 }));
            } else if (response.id === 2) {
              // Tools list response
              result.toolsList = !!response.result;
              // Step 3: tools/call
              ws.send(JSON.stringify({
                jsonrpc: '2.0',
                method: 'tools/call',
                id: 3,
                params: { name: toolName, arguments: toolArgs }
              }));
            } else if (response.id === 3) {
              // Tool call response
              result.toolCall = !!response.result;
              if (response.error) {
                result.error = response.error.message;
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

  async runTests() {
    console.log('='.repeat(60));
    console.log('YouTube SEO Chain - Full Agent Test Suite');
    console.log('='.repeat(60));
    console.log('');

    const results = [];

    for (let i = 0; i < agents.length; i++) {
      const agent = agents[i];
      const port = BASE_PORT + i;

      console.log(`\n[${i + 1}/${agents.length}] Testing: ${agent.name}`);
      console.log(`    Port: ${port}`);

      try {
        // Start agent
        process.stdout.write('    Starting... ');
        await this.startAgent(agent.name, port);
        console.log('OK');

        // Wait a moment for the server to be fully ready
        await new Promise(r => setTimeout(r, 500));

        // Test agent
        process.stdout.write('    Testing... ');
        const result = await this.testAgent(agent.name, port, agent.tool, agent.args);
        results.push(result);

        const status = result.ping && result.toolsList && result.toolCall ? 'PASS' : 'FAIL';
        console.log(status);

        if (result.error) {
          console.log(`    Error: ${result.error}`);
        }

        console.log(`    - Ping: ${result.ping ? 'OK' : 'FAIL'}`);
        console.log(`    - Tools List: ${result.toolsList ? 'OK' : 'FAIL'}`);
        console.log(`    - Tool Call (${agent.tool}): ${result.toolCall ? 'OK' : 'FAIL'}`);

      } catch (err) {
        console.log('FAIL');
        console.log(`    Error: ${err.message}`);
        results.push({
          agent: agent.name,
          port,
          ping: false,
          toolsList: false,
          toolCall: false,
          error: err.message
        });
      }
    }

    // Cleanup
    console.log('\nCleaning up processes...');
    for (const proc of this.processes) {
      try {
        proc.kill();
      } catch (e) {
        // Ignore
      }
    }

    // Summary
    console.log('\n' + '='.repeat(60));
    console.log('TEST SUMMARY');
    console.log('='.repeat(60));

    const passed = results.filter(r => r.ping && r.toolsList && r.toolCall).length;
    const failed = results.length - passed;

    console.log(`\nTotal: ${results.length} agents`);
    console.log(`Passed: ${passed}`);
    console.log(`Failed: ${failed}`);

    console.log('\nDetailed Results:');
    console.log('-'.repeat(60));

    for (const r of results) {
      const status = r.ping && r.toolsList && r.toolCall ? 'PASS' : 'FAIL';
      console.log(`${status.padEnd(6)} ${r.agent}`);
      if (r.error) {
        console.log(`       Error: ${r.error}`);
      }
    }

    console.log('\n' + '='.repeat(60));

    if (failed > 0) {
      console.log('Some tests failed. Please review the errors above.');
      process.exit(1);
    } else {
      console.log('All tests passed!');
      process.exit(0);
    }
  }
}

// Run tests
const tester = new AgentTester();
tester.runTests().catch(err => {
  console.error('Test suite error:', err);
  process.exit(1);
});
