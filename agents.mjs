// Server-side integration for Sarvam Voice Agents and a Cowork MCP connector.
const compareTool = {
  name: 'compare_supplier_lines',
  description: 'Compare confirmed supplier quantities in the same unit. Never sends a claim.',
  inputSchema: {
    type: 'object',
    properties: {
      item: { type: 'string' },
      ordered: { type: 'number', minimum: 0 },
      received: { type: 'number', minimum: 0 },
      billed: { type: 'number', minimum: 0 },
      unit: { type: 'string' }
    },
    required: ['item', 'ordered', 'received', 'billed', 'unit'],
    additionalProperties: false
  }
};

export function handleMcp(message) {
  const reply = result => ({ jsonrpc: '2.0', id: message.id ?? null, result });
  const error = (code, text) => ({
    jsonrpc: '2.0', id: message.id ?? null, error: { code, message: text }
  });
  if (!message || message.jsonrpc !== '2.0') {
    return { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid request' } };
  }
  if (message.method === 'notifications/initialized') return null;
  if (message.method === 'initialize') {
    return reply({
      protocolVersion: ['2025-03-26', '2025-06-18', '2025-11-25'].includes(message.params?.protocolVersion)
        ? message.params.protocolVersion : '2025-03-26',
      capabilities: { tools: {} },
      serverInfo: { name: 'supplyproof', version: '1.0.0' }
    });
  }
  if (message.method === 'ping') return reply({});
  if (message.method === 'tools/list') return reply({ tools: [compareTool] });
  if (message.method !== 'tools/call') return error(-32601, 'Method not found');
  if (message.params?.name !== compareTool.name) return error(-32602, 'Unknown tool');
  const args = message.params.arguments ?? {};
  const quantities = [args.ordered, args.received, args.billed];
  if (!args.item || !args.unit || !quantities.every(n => Number.isFinite(n) && n >= 0)) {
    return error(-32602, 'Item, unit and non-negative quantities are required');
  }
  const result = {
    item: args.item,
    unit: args.unit,
    billedMinusReceived: args.billed - args.received,
    orderedMinusReceived: args.ordered - args.received,
    requiresReview: args.billed !== args.received
  };
  return reply({ content: [{ type: 'text', text: JSON.stringify(result) }] });
}

export async function agents(action, body = {}, key) {
  if (action === 'cowork') {
    if (!body.message) throw new Error('Provide an MCP message');
    return handleMcp(body.message);
  }
  if (action !== 'voice-agent') throw new Error('Unknown agent action');
  const org = process.env.SARVAM_ORG_ID;
  const workspace = process.env.SARVAM_WORKSPACE_ID;
  const app = process.env.SARVAM_AGENT_ID;
  const agentKey = process.env.SARVAM_AGENTS_KEY;
  if (!agentKey || ![org, workspace, app].every(id => /^[\w.-]{3,80}$/.test(id ?? ''))) {
    throw new Error('Configure SARVAM_AGENTS_KEY, SARVAM_ORG_ID, SARVAM_WORKSPACE_ID and SARVAM_AGENT_ID');
  }
  const response = await fetch(
    `https://apps.sarvam.ai/api/app-runtime/orgs/${org}/workspaces/${workspace}/apps/${app}/url?interaction_type=call`,
    { headers: { 'X-API-Key': agentKey }, signal: AbortSignal.timeout(15000) }
  );
  if (!response.ok) throw new Error(`Voice Agents returned HTTP ${response.status}`);
  const { url, reference_id } = await response.json();
  if (!/^wss:\/\//.test(url ?? '')) throw new Error('Invalid voice session address');
  return { url, reference_id };
}

