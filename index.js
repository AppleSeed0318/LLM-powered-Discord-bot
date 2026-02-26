const { Client, Events, GatewayIntentBits } = require("discord.js");
require("dotenv/config");
const { OpenAIApi, Configuration } = require("openai");
const { createClient } = require("@supabase/supabase-js");

const config = new Configuration({
  apiKey: process.env.OPENAI_KEY,
});

const openai = new OpenAIApi(config);

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.once(Events.ClientReady, (clientUser) => {
  console.log(`Logged in as ${clientUser.user.tag}`);
});

const BOT_CHANNEL = process.env.BOT_CHANNEL;
const PAST_MESSAGES = Number.parseInt(process.env.PAST_MESSAGES ?? "5", 10);

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

client.on(Events.MessageCreate, async (message) => {
  if (message.author.bot) return;
  if (message.channel.id !== BOT_CHANNEL) return;

  message.channel.sendTyping();

  let messages = Array.from(
    await message.channel.messages.fetch({
      limit: PAST_MESSAGES,
      before: message.id,
    })
  );
  messages = messages.map((m) => m[1]);
  messages.unshift(message);

  let users = [
    ...new Set([
      ...messages.map((m) => m.author.username),
      client.user.username,
    ]),
  ];

  let lastUser = users.pop();

  let prompt = `The following is a conversation between ${users.join(
    ", "
  )}, and ${lastUser}. \n\n`;

  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    prompt += `${m.author.username}: ${m.content}\n`;
  }

  prompt += `${client.user.username}:`;

  const embeddingResponse = await openai.createEmbedding({
    model: process.env.OPENAI_EMBEDDING_MODEL ?? "text-embedding-ada-002",
    input: messages[0].content,
  });

  const embedding = embeddingResponse.data.data[0].embedding;

  const { data: chunks, error } = await supabaseAdmin.rpc('rpc_bot_database');

  console.log(chunks);

  const newPrompt = `
    Use this as additional context if needed:
    ${chunks?.map((d) => d.content).join("\n\n")}
    
    ${prompt}`;

  const response = await openai.createChatCompletion({
    messages: [
      {
        role: "system",
        content:
          process.env.SYSTEM_PROMPT ??
          "You are Ninja, your professional backend development partner",
      },
      {
        role: "user",
        content: newPrompt,
      },
    ],
    model: process.env.OPENAI_CHAT_MODEL ?? "gpt-3.5-turbo",
    max_tokens: 500,
    stop: ["\n"],
    temperature: 0.9,
  });

  await message.channel.send(response.data.choices[0].message.content);
});
