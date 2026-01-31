# Mini AI Workflow Builder

An AI-powered workflow automation system with a visual flow builder interface. Users can create custom workflows that process messages through conditions, AI responses, and webhooks.

## Features

- 🎨 **Visual Flow Builder** - Drag-and-drop interface for creating workflows
- 🤖 **AI Integration** - Powered by Google Gemini AI
- 🔗 **Webhook Support** - Send data to external services
- ⚡ **Real-time Execution** - Test workflows instantly
- 🎯 **Conditional Logic** - Branch workflows based on user input

## Project Structure

```
/backend  - Node.js/Express server with AI handlers
/frontend - React + Vite interface with React Flow
```

## Tech Stack

**Frontend:**
- React 18
- Vite
- React Flow (visual workflow builder)
- Tailwind CSS

**Backend:**
- Node.js + Express
- Google Generative AI (Gemini)
- dotenv for environment management

## Setup

### Backend

```bash
cd backend
npm install
```

Create `.env` file with:
```
GEMINI_API_KEY=your_api_key_here
GEMINI_MODEL=gemini-2.5-flash-lite
```

Run server:
```bash
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Usage

1. Start both frontend and backend servers
2. Open http://localhost:5173
3. Build workflows by connecting nodes
4. Test with user messages
5. View AI responses and webhook calls

## License

MIT
