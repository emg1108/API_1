# API Automation Bot

A robust automation bot designed to integrate Slack, Notion, and Supabase.

## Features
- 🚀 **Supabase Integration**: Managed database and authentication.
- 💬 **Slack Integration**: Automated messaging and interaction.
- 📝 **Notion Integration**: Automated database and page management.
- 🤖 **Health Checks**: Continuous monitoring of all API connections.

## Tech Stack
- **Runtime**: Node.js (TypeScript)
- **Database/Auth**: Supabase
- **Deployment**: Railway

## Getting Started

### 1. Prerequisites
- Node.js (v18+)
- A Supabase project
- A Slack App (with `chat:write` permissions)
- A Notion Integration (with `Insert` and `Read` permissions)

### 2. Local Development
1. **Clone the repository**:
   ```bash
   git clone <<repositoryrepository-url>
   cd api-automation-bot
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Environment Setup**:
   - Create a `.env` file based on `.env.example`:
     ```bash
     cp .env.example .env
     ```
   - Fill in your credentials in `.env`.

4. **Run in Development Mode**:
   ```bash
   npm run dev
   ```

5. **Build and Run**:
   ```bash
   npm run build
   npm start
   ```

### 3. Deployment to Railway

The project is configured for easy deployment to [Railway](https://railway.app/).

1. **Create a new project in Railway**.
2. **Connect your GitHub repository**.
3. **Add Environment Variables**:
   Copy the values from your `.env` file into the Railway "Variables" tab.
4. **Deployment**:
   Railway will automatically detect the `package.json` and use the start command.

## Project Structure
- `src/config/`: Client initializations and environment loading.
- `src/services/`: Business logic for Slack, Notion, and Supabase.
- `src/utils/`: Helper functions and health checks.
- `src/index.ts`: Main application entry point.
