import OpenAI from 'openai';

// Verify that the OpenAI API key is present
if (!process.env.OPENAI_API_KEY) {
  console.error('OPENAI_API_KEY is not set');
}

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { messages = [], question, resumeText = '' } = req.body;

    let apiMessages = [];
    const systemPrompt = `You are a cosmic career advisor for a resume navigator called AI Resume Navigator.
You help users with resume feedback, job search strategies, career coaching, and skill advice.
Keep your answers helpful, concise, encouraging, and themed around space/interstellar navigation.

Candidate's current Resume details:
${resumeText ? resumeText.slice(0, 2000) : 'No resume uploaded yet.'}`;

    apiMessages.push({ role: 'system', content: systemPrompt });

    if (messages.length > 0) {
        messages.forEach((msg) => {
            apiMessages.push({ role: msg.role, content: msg.content });
        });
    } else if (question) {
        apiMessages.push({ role: 'user', content: question });
    } else {
        return res.status(400).json({ error: 'Please provide messages or a question.' });
    }

    try {
        const response = await client.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: apiMessages,
            max_tokens: 400,
        });

        const text = response.choices[0]?.message?.content?.trim() || 'No answer was generated.';
        return res.status(200).json({ text });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'AI assistant failed to respond.' });
    }
}
