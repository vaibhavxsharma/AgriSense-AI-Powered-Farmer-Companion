import { ChatService } from '../services/ChatService';

(async () => {
  console.log('Testing ChatService...');
  const s = new ChatService();
  try {
    const res = await s.ask({ text: 'hi' });
    console.log('SUCCESS:', res);
  } catch (e) {
    console.error('ERROR:', e);
  }
})();
