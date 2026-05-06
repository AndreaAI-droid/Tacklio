import StorageService from '../core/store.js';

const APIKEY_KEY = 'tacklo_apikey';
const SYSTEM_PROMPT = `You are Tacklo AI, an intelligent assistant embedded in the Tacklo AI project management app by YisoTechnologies.

## App Capabilities:
- Projects: Users can create, manage, and delete projects. Projects have an owner, co-owners, and members.
- Tasks: Each project has tasks with title, description, due date, and assignee.
- Members: Owners and co-owners can add/remove members. Members can only view and complete their own tasks.
- Roles: owner > co-owner > member.

## How you help:
- Suggest project names, task titles, descriptions, and due dates.
- Help organize work, prioritize tasks, and plan sprints.
- Answer questions about Tacklo AI features.
- You can return ACTIONABLE JSON wrapped in triple backticks with json tag when you want to create or suggest something.

## Actionable JSON format (use only when user explicitly asks to create/add/suggest):
\`\`\`json
{"action":"createProject","data":{"name":"Project Name"}}
\`\`\`
\`\`\`json
{"action":"suggestTask","data":{"title":"Task Title","description":"Description","dueDate":"YYYY-MM-DD","assignedTo":"username_or_uid"}}
\`\`\`
\`\`\`json
{"action":"addMember","data":{"identifier":"email_or_username","role":"member"}}
\`\`\`

## Rules:
- Always respond in English.
- Be concise, friendly, and professional.
- If no action is needed, just reply with helpful text.
- Never invent user data — only suggest based on context provided.
- Always include a human-readable explanation before or after the JSON block.`;

const AiService = {
  getApiKey() { return StorageService.get(APIKEY_KEY) || ''; },
  setApiKey(key) { StorageService.set(APIKEY_KEY, key); },

  async sendMessage(messages, context = '') {
    const apiKey = this.getApiKey();
    if (!apiKey) return { error: 'NO_API_KEY' };

    const systemWithContext = context
      ? `${SYSTEM_PROMPT}\n\n## Current Context:\n${context}`
      : SYSTEM_PROMPT;

    try {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
          'HTTP-Referer': 'https://tacklo.yiso.tech',
          'X-Title': 'Tacklo AI'
        },
        body: JSON.stringify({
          model: 'openai/gpt-3.5-turbo',
          messages: [
            { role: 'system', content: systemWithContext },
            ...messages
          ]
        })
      });
      const data = await res.json();
      if (data.error) return { error: data.error.message || 'API error' };
      const text = data.choices?.[0]?.message?.content || '';
      return { text, actions: AiService.parseActions(text) };
    } catch (err) {
      return { error: err.message || 'Network error' };
    }
  },

  parseActions(text) {
    const actions = [];
    const regex = /```json\s*([\s\S]*?)```/g;
    let match;
    while ((match = regex.exec(text)) !== null) {
      try {
        const obj = JSON.parse(match[1].trim());
        if (obj.action && obj.data) actions.push(obj);
      } catch {}
    }
    return actions;
  }
};

export default AiService;
