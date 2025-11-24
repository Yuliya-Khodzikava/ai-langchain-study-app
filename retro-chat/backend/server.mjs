import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { Ollama } from 'ollama';

const app = express();
app.use(cors());
app.use(express.json());

const chatHistories = {};

const ollama = new Ollama({
  host: "https://ollama.com",
  headers: {
    Authorization: "Bearer " + process.env.OLLAMA_API_KEY,
  },
});

app.post('/api/chat', async (req, res) => {
  const { message, conversationId } = req.body;

  if (!conversationId) return res.status(400).json({ error: "No conversationId" });

  if (!chatHistories[conversationId]) {
    chatHistories[conversationId] = [
      { role: "system" }
    ];
  }

  chatHistories[conversationId].push({ role: "user", content: message });

  try {
    const response = await ollama.chat({
      model: "gpt-oss:120b",
      messages: chatHistories[conversationId],
    });

    chatHistories[conversationId].push({ role: "assistant", content: response.message.content });

    res.json({ answer: response.message.content });
  } catch (err) {
    console.error(err);
    res.status(500).json({ answer: "Server error" });
  }
});

app.listen(3001, () => console.log('Backend started on port 3001'));
