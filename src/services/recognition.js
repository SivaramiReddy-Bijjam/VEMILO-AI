/** Image recognition is performed by the server; never put an AI API key in React. */
export class RecognitionError extends Error {
  constructor(kind, message) { super(message); this.kind = kind; }
}
export async function recognize(blob) {
  if (!blob || !blob.type.startsWith('image/')) throw new RecognitionError('unclear', 'Please choose a valid image.');
  const body = new FormData();
  body.append('image', blob, 'photo.jpg');
  let response;
  try { response = await fetch('/api/recognize', { method: 'POST', body }); }
  catch { throw new RecognitionError('setup', 'Image analysis service is offline. Start the VEMILO AI server.'); }
  let data;
  try { data = await response.json(); }
  catch { throw new RecognitionError('setup', 'Image analysis server returned an invalid response.'); }
  if (!response.ok) throw new RecognitionError(response.status === 503 ? 'setup' : 'failed', data.error || 'Could not analyze this image.');
  if (!data.name || !data.description) throw new RecognitionError('unclear', 'The image could not be identified. Please try a clearer picture.');
  return data;
}
