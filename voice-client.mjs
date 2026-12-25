import { ConversationAgent, BrowserAudioInterface, InteractionType } from '@sarvam/voice-agents-sdk/browser';

const start = document.getElementById('start-call');
const stop = document.getElementById('stop-call');
const status = document.getElementById('call-status');
let agent;
start.onclick = async () => {
  start.disabled = true;
  status.textContent = 'Connecting…';
  try {
    agent = new ConversationAgent({
      apiKey: '',
      baseUrl: location.origin + '/api/voice-proxy/',
      config: {
        org_id: 'supplyproof', workspace_id: 'workspace', app_id: 'assistant',
        user_identifier: 'supplyproof-demo', user_identifier_type: 'custom',
        interaction_type: InteractionType.CALL, input_sample_rate: 16000, output_sample_rate: 16000
      },
      audioInterface: new BrowserAudioInterface(),
      transcriptCallback: async message => {
        document.getElementById('call-transcript').textContent += JSON.stringify(message) + '\n';
      }
    });
    await agent.start();
    if (!await agent.waitForConnect(10)) throw new Error('Connection timed out');
    status.textContent = 'Connected';
    stop.disabled = false;
    await agent.waitForDisconnect();
  } catch (error) {
    status.textContent = 'Call unavailable. Check microphone access and agent configuration.';
  } finally {
    if (agent) await agent.stop().catch(() => {});
    agent = undefined;
    start.disabled = false;
    stop.disabled = true;
    if (status.textContent === 'Connected') status.textContent = 'Call ended';
  }
};
stop.onclick = async () => { if (agent) await agent.stop(); };

