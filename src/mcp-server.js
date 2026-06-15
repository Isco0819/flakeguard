import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { toJsonArray } from './render.js';

export async function startMcpServer(getResults) {
  const server = new Server(
    { name: 'flakeguard', version: '0.1.0' },
    { capabilities: { tools: {} } }
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: [
      {
        name: 'get_flaky_tests',
        description: 'Run the test suite N times and return flaky tests sorted by flakiness score.',
        inputSchema: { type: 'object', properties: {}, required: [] },
      },
    ],
  }));

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    if (request.params.name !== 'get_flaky_tests') {
      throw new Error(`Unknown tool: ${request.params.name}`);
    }

    const resultsMap = await getResults();
    const flaky = toJsonArray(resultsMap);

    return {
      content: [{ type: 'text', text: JSON.stringify(flaky, null, 2) }],
    };
  });

  const transport = new StdioServerTransport();
  await server.connect(transport);
  // Server runs until stdin closes
}
