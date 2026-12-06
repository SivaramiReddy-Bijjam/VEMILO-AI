import { createClient } from '@supabase/supabase-js';
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
const client = url && key ? createClient(url, key) : null;
export async function sendFeedback({ name, email, rating, category, message }) {
  if (!client) throw new Error('Feedback is not available yet. Please try again later.');
  const { error } = await client.from('feedback').insert({ name: name.trim().slice(0,100), email: email.trim().slice(0,200) || null, rating, category, message: message.trim().slice(0,2000) });
  if (error) throw new Error('Unable to send feedback right now. Please try again later.');
}
