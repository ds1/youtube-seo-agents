#!/usr/bin/env node

/**
 * End-to-End Orchestrator Test
 *
 * Tests the full YouTube SEO optimization workflow through the orchestrator.
 * This demonstrates the complete pipeline from concept to optimized metadata.
 */

const { spawn } = require('child_process');
const WebSocket = require('ws');
const path = require('path');

const ORCHESTRATOR_DIR = path.join(__dirname, '..', 'agents', 'yt-orchestrator');
const PORT = 3000;
const TEST_TIMEOUT = 60000; // 60 seconds for full workflow

// Test scenarios
const testScenarios = [
  {
    name: 'Tech Tutorial Video',
    input: {
      concept: 'Building a REST API with Node.js and Express',
      targetAudience: 'intermediate developers',
      contentStyle: 'tutorial',
      niche: 'programming',
      channelName: 'CodeMaster'
    }
  },
  {
    name: 'Gaming Content',
    input: {
      concept: 'Top 10 Tips for Beginners in Minecraft',
      targetAudience: 'casual gamers',
      contentStyle: 'listicle',
      niche: 'gaming',
      channelName: 'GameGuides'
    }
  },
  {
    name: 'Educational Content',
    input: {
      concept: 'How Photosynthesis Works - Simple Explanation',
      targetAudience: 'students',
      contentStyle: 'educational',
      niche: 'education',
      channelName: 'ScienceSimplified'
    }
  }
];

class OrchestratorE2ETest {
  constructor() {
    this.process = null;
    this.results = [];
  }

  async startOrchestrator() {
    return new Promise((resolve, reject) => {
      console.log('Starting orchestrator...');

      this.process = spawn('node', ['index.js'], {
        cwd: ORCHESTRATOR_DIR,
        env: { ...process.env, PORT: PORT.toString() },
        stdio: ['pipe', 'pipe', 'pipe']
      });

      let started = false;
      const timeout = setTimeout(() => {
        if (!started) {
          reject(new Error('Timeout starting orchestrator'));
        }
      }, 10000);

      this.process.stdout.on('data', (data) => {
        const output = data.toString();
        if (output.includes('running on port') && !started) {
          started = true;
          clearTimeout(timeout);
          console.log('Orchestrator started successfully\n');
          resolve();
        }
      });

      this.process.stderr.on('data', (data) => {
        const err = data.toString();
        if (err.includes('EADDRINUSE')) {
          clearTimeout(timeout);
          reject(new Error(`Port ${PORT} already in use`));
        }
      });

      this.process.on('error', (err) => {
        clearTimeout(timeout);
        reject(err);
      });
    });
  }

  async runFullOptimization(scenario) {
    return new Promise((resolve, reject) => {
      const result = {
        scenario: scenario.name,
        success: false,
        duration: 0,
        output: null,
        error: null
      };

      const startTime = Date.now();

      try {
        const ws = new WebSocket(`ws://localhost:${PORT}`);

        const timeout = setTimeout(() => {
          ws.close();
          result.error = 'Timeout waiting for optimization';
          result.duration = Date.now() - startTime;
          resolve(result);
        }, TEST_TIMEOUT);

        ws.on('open', () => {
          // Call runFullOptimization
          ws.send(JSON.stringify({
            jsonrpc: '2.0',
            method: 'tools/call',
            id: 1,
            params: {
              name: 'runFullOptimization',
              arguments: scenario.input
            }
          }));
        });

        ws.on('message', (data) => {
          try {
            const response = JSON.parse(data.toString());

            if (response.id === 1) {
              clearTimeout(timeout);
              result.duration = Date.now() - startTime;

              if (response.result) {
                result.success = true;
                result.output = JSON.parse(response.result.content[0].text);
              } else if (response.error) {
                result.error = response.error.message;
              }

              ws.close();
              resolve(result);
            }
          } catch (e) {
            result.error = e.message;
            ws.close();
            resolve(result);
          }
        });

        ws.on('error', (err) => {
          clearTimeout(timeout);
          result.error = err.message;
          result.duration = Date.now() - startTime;
          resolve(result);
        });

      } catch (e) {
        result.error = e.message;
        result.duration = Date.now() - startTime;
        resolve(result);
      }
    });
  }

  async listAgents() {
    return new Promise((resolve) => {
      const ws = new WebSocket(`ws://localhost:${PORT}`);

      ws.on('open', () => {
        ws.send(JSON.stringify({
          jsonrpc: '2.0',
          method: 'tools/call',
          id: 1,
          params: { name: 'listAgents', arguments: {} }
        }));
      });

      ws.on('message', (data) => {
        try {
          const response = JSON.parse(data.toString());
          if (response.result) {
            resolve(JSON.parse(response.result.content[0].text));
          } else {
            resolve(null);
          }
        } catch (e) {
          resolve(null);
        }
        ws.close();
      });

      ws.on('error', () => resolve(null));

      setTimeout(() => {
        ws.close();
        resolve(null);
      }, 5000);
    });
  }

  printOutput(output) {
    if (!output) return;

    console.log('\n  --- Workflow Output ---');
    console.log(`  Workflow ID: ${output.workflowId}`);
    console.log(`  Status: ${output.status}`);
    console.log(`  Stages Completed: ${output.stages?.length || 0}`);

    if (output.stages) {
      console.log('\n  Stages:');
      for (const stage of output.stages) {
        console.log(`    - ${stage.name}: ${stage.status}`);
      }
    }

    if (output.finalOutput) {
      const final = output.finalOutput;
      console.log('\n  --- Final Output ---');

      if (final.title) {
        console.log(`  Title: "${final.title.title || final.title}"`);
      }

      if (final.description) {
        const desc = final.description.description || final.description;
        console.log(`  Description: ${desc.substring(0, 100)}...`);
      }

      if (final.tags) {
        const tags = Array.isArray(final.tags) ? final.tags : final.tags.tags || [];
        console.log(`  Tags (${tags.length}): ${tags.slice(0, 5).join(', ')}...`);
      }

      if (final.hashtags) {
        const hashtags = Array.isArray(final.hashtags) ? final.hashtags : final.hashtags.hashtags || [];
        console.log(`  Hashtags: ${hashtags.slice(0, 3).join(' ')}`);
      }

      if (final.validation) {
        console.log(`  Validation Score: ${final.validation.score || 'N/A'}/100`);
      }
    }
  }

  async runTests() {
    console.log('='.repeat(70));
    console.log('YouTube SEO Chain - End-to-End Orchestrator Test');
    console.log('='.repeat(70));
    console.log('');

    try {
      // Start orchestrator
      await this.startOrchestrator();

      // Wait for server to be fully ready
      await new Promise(r => setTimeout(r, 1000));

      // List available agents
      console.log('Querying orchestrator for available agents...');
      const agents = await this.listAgents();
      if (agents) {
        console.log(`Found ${agents.agents?.length || 0} agents in chain\n`);
      }

      // Run test scenarios
      for (let i = 0; i < testScenarios.length; i++) {
        const scenario = testScenarios[i];
        console.log('-'.repeat(70));
        console.log(`[${i + 1}/${testScenarios.length}] Running: ${scenario.name}`);
        console.log(`Concept: "${scenario.input.concept}"`);
        console.log(`Audience: ${scenario.input.targetAudience}`);
        console.log(`Style: ${scenario.input.contentStyle}`);
        console.log('');
        console.log('Running full optimization pipeline...');

        const result = await this.runFullOptimization(scenario);
        this.results.push(result);

        if (result.success) {
          console.log(`\nStatus: SUCCESS (${(result.duration / 1000).toFixed(2)}s)`);
          this.printOutput(result.output);
        } else {
          console.log(`\nStatus: FAILED`);
          console.log(`Error: ${result.error}`);
        }
        console.log('');
      }

      // Summary
      console.log('='.repeat(70));
      console.log('TEST SUMMARY');
      console.log('='.repeat(70));

      const passed = this.results.filter(r => r.success).length;
      const failed = this.results.length - passed;
      const totalTime = this.results.reduce((sum, r) => sum + r.duration, 0);

      console.log(`\nTotal Scenarios: ${this.results.length}`);
      console.log(`Passed: ${passed}`);
      console.log(`Failed: ${failed}`);
      console.log(`Total Time: ${(totalTime / 1000).toFixed(2)}s`);
      console.log(`Average Time: ${(totalTime / this.results.length / 1000).toFixed(2)}s per scenario`);

      console.log('\nResults:');
      console.log('-'.repeat(70));
      for (const r of this.results) {
        const status = r.success ? 'PASS' : 'FAIL';
        const time = `${(r.duration / 1000).toFixed(2)}s`;
        console.log(`${status.padEnd(6)} ${r.scenario.padEnd(40)} ${time}`);
        if (r.error && !r.success) {
          console.log(`       Error: ${r.error}`);
        }
      }

      console.log('\n' + '='.repeat(70));

      if (failed > 0) {
        console.log('Some scenarios failed. Review the errors above.');
      } else {
        console.log('All scenarios completed successfully!');
        console.log('\nThe YouTube SEO optimization pipeline is working end-to-end.');
      }

    } catch (error) {
      console.error('Test failed:', error.message);
    } finally {
      // Cleanup
      if (this.process) {
        console.log('\nCleaning up...');
        this.process.kill();
      }
    }
  }
}

// Run tests
const test = new OrchestratorE2ETest();
test.runTests().then(() => {
  process.exit(test.results.every(r => r.success) ? 0 : 1);
}).catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
