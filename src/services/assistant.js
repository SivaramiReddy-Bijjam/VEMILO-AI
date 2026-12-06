// Site FAQ works without a backend. General knowledge requires a real AI endpoint.
const faq = [
  [/free|price|payment|subscription|credits|limit/i, 'Vemilo AI is free for users. There are no subscription plans or scan-credit limits.'],
  [/scan|camera|photo|upload/i, 'Choose Scan with Camera or Upload Photo on the dashboard. Allow camera permission if prompted. Object identification requires the recognition service to be configured.'],
  [/language|translate|speak|voice/i, 'Choose your preferred language in the assistant. Voice playback uses the voices available on your device. Image-result translation requires a translation service.'],
  [/account|sign up|login|password/i, 'Create an account using the Sign Up option, then log in. Authentication requires the website owner to configure Supabase.'],
  [/boy|girl|mascot|character/i, 'Use the Character selector to switch between the boy and girl mascot.'],
  [/privacy|photos|data/i, 'Only share images you are comfortable uploading. Ask the website owner about data retention and privacy before uploading sensitive content.'],
];
export async function askAssistant(message, history = [], language = 'en') {
  const url = import.meta.env.VITE_ASSISTANT_API_URL;
  if (url) {
    const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message, history: history.slice(-10), language }) });
    if (!response.ok) throw new Error('The AI assistant is temporarily unavailable. Please try again.');
    const data = await response.json();
    if (typeof data.answer !== 'string' || !data.answer.trim()) throw new Error('The AI service returned no answer.');
    return data.answer;
  }
  const match = faq.find(([pattern]) => pattern.test(message));
  return match ? match[1] : 'I can help with Vemilo AI features right now. For questions about other topics, the website owner needs to connect an AI assistant service.';
}
