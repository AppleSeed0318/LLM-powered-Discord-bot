# Discord OpenAI Bot with Supabase RAG

A Discord bot that responds to messages in a designated channel using OpenAI's chat models, augmented with context retrieved from a Supabase vector database (RAG - Retrieval-Augmented Generation).

## Features

- Listens for messages in a specific Discord channel
- Maintains conversation context by fetching recent message history
- Uses OpenAI embeddings to find relevant context from a Supabase database
- Generates responses using OpenAI's chat completion API (default: `gpt-3.5-turbo`)
- Customizable system prompt and models via environment variables

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)
- A [Discord bot application](https://discord.com/developers/applications) with a bot token
- An [OpenAI API key](https://platform.openai.com/api-keys)
- A [Supabase](https://supabase.com/) project with the `pgvector` extension and an RPC function named `rpc_bot_database`

## Installation

```bash
git clone https://github.com/AppleSeed0318/RAG-LLM-powered-Discord-bot.git
cd RAG-LLM-powered-Discord-bot
npm install discord.js dotenv openai @supabase/supabase-js
