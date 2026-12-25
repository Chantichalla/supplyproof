const api = 'https://api.sarvam.ai';

async function request(path, key, options = {}) {
  if (!key) throw new Error('Sarvam API key is missing');
  const response = await fetch(api + path, {
    ...options,
    headers: { 'api-subscription-key': key, ...options.headers },
    signal: AbortSignal.timeout(60000),
  });
  if (!response.ok) throw new Error(`Sarvam ${path} returned ${response.status}`);
  return response.json();
}

function json(body) {
  return { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
}

function audioFile(body) {
  if (!body.audio || typeof body.audio !== 'string') throw new Error('Audio is required');
  const bytes = Buffer.from(body.audio, 'base64');
  if (!bytes.length || bytes.length > 10 * 1024 * 1024) throw new Error('Invalid audio size');
  const mime = body.mime || 'audio/wav';
  const extension = ({ 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/webm': 'webm', 'audio/mpeg': 'mp3', 'audio/mp4': 'm4a', 'audio/ogg': 'ogg' })[mime];
  if (!extension) throw new Error('Unsupported audio type');
  return { bytes, mime, name: `recording.${extension}` };
}

export async function voice(action, body, key) {
  if (action === 'saaras' || action === 'dictate') {
    const file = audioFile(body);
    const form = new FormData();
    form.append('file', new Blob([file.bytes], { type: file.mime }), file.name);
    if (action === 'saaras') {
      form.append('model', 'saaras:v4');
      form.append('mode', 'transcribe');
    } else {
      form.append('language_code', body.language || 'auto');
    }
    return request(action === 'saaras' ? '/speech-to-text' : '/v2/dictate', key, { method: 'POST', body: form });
  }
  if (action === 'translate') {
    if (!body.text || !body.target) throw new Error('Text and target language are required');
    return request('/translate', key, json({
      input: body.text,
      source_language_code: body.language || 'en-IN',
      target_language_code: body.target,
    }));
  }
  if (action === 'bulbul') {
    if (!body.text || body.text.length > 2500) throw new Error('Text must contain 1–2500 characters');
    return request('/text-to-speech', key, json({
      text: body.text,
      language_code: body.language || 'en-IN',
      model: 'bulbul:v3',
      speaker: 'shubh',
      output_audio_codec: 'wav',
    }));
  }
  if (action === 'studio') {
    if (body.jobId) {
      if (!/^[a-zA-Z0-9_-]+$/.test(body.jobId)) throw new Error('Invalid job ID');
      const status = await request(`/dubbing/jobs/${body.jobId}/live-status`, key);
      if (status.data?.status !== 'completed') return { status: status.data?.status || 'pending' };
      const exports = await request(`/dubbing/jobs/${body.jobId}/export-status`, key);
      const audio = exports.data?.exports?.find(item => item.export_type === 'audio_vocals' && item.status === 'completed');
      return audio ? { status: 'completed', audioUrl: audio.download_url } : { status: 'Preparing audio export' };
    }
    const file = audioFile(body);
    if (body.consent !== true) throw new Error('Permission to dub this recording is required');
    const created = await request('/dubbing/jobs', key, json({
      src_lang: body.language || 'en-IN',
      target_langs: [body.target || 'te-IN'],
      export_options: ['audio_vocals'],
      voice_cloning: false,
      voice_id: 'shubh',
      num_speakers: 1,
      job_name: 'SupplyProof explanation',
    }));
    const data = created.data || created;
    if (!data.job_id || !data.upload_url || new URL(data.upload_url).protocol !== 'https:') {
      throw new Error('Invalid dubbing upload response');
    }
    const uploaded = await fetch(data.upload_url, {
      method: 'PUT', body: file.bytes, headers: { 'x-ms-blob-type': 'BlockBlob', 'Content-Type': file.mime }, signal: AbortSignal.timeout(60000),
    });
    if (!uploaded.ok) throw new Error(`Dubbing upload failed (${uploaded.status})`);
    await request(`/dubbing/jobs/${encodeURIComponent(data.job_id)}/start`, key, { method: 'POST' });
    return { job_id: data.job_id, status: 'started' };
  }
  throw new Error('Unknown voice action');
}

