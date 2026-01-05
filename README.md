# Droplet - Research Outreach Tracker

A sleek, minimalist application to help students track their research outreach efforts.

## Features

- **User Authentication**: Sign up and sign in to secure your data
- **Droplet Management**: Create, view, edit, and delete research outreach droplets
- **Research Finder**: Automatically find professors, scrape their research, and generate personalized emails
- **AI-Powered Email Generation**: Uses local LLMs (Ollama) or HuggingFace to generate personalized outreach emails
- **Dashboard**: Track metrics like success rate, response rate, and status breakdown
- **Status Tracking**: Monitor your outreach with statuses: pending, sent, responded, accepted, rejected
- **Professional Design**: Clean, minimalist UI with smooth animations

## Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **Prisma** - Database ORM
- **SQLite** - Database (easily switchable to PostgreSQL)
- **NextAuth.js** - Authentication
- **Tailwind CSS** - Styling
- **bcryptjs** - Password hashing
- **OpenAlex API** - Free academic research database
- **Semantic Scholar API** - Free academic paper search
- **arXiv API** - Free preprint repository
- **Ollama** - Local LLM (primary, free)
- **HuggingFace** - Free LLM inference (fallback)
- **Cheerio** - Web scraping
- **Python/FastAPI** - Optional advanced scraping (fallback)

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- (Optional) Ollama installed for local LLM support

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and set:
- `DATABASE_URL` - Database connection string (default: `file:./dev.db`)
- `NEXTAUTH_URL` - Your app URL (default: `http://localhost:3000`)
- `NEXTAUTH_SECRET` - A random secret string (generate one for production)

3. Set up the database:
```bash
npx prisma generate
npx prisma migrate dev --name init
```

4. Run the development server:
```bash
npm run dev
```

5. (Optional) Set up Ollama for local LLM:
   - Install Ollama from https://ollama.ai
   - Run: `ollama pull llama3.1:8b` (or another model)
   - The app will automatically use Ollama if available

6. (Optional) Set up Python scraper fallback:
   - See `/python/README.md` for instructions

7. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
├── app/
│   ├── api/              # API routes
│   ├── auth/             # Authentication pages
│   ├── droplets/         # Droplet pages
│   ├── globals.css       # Global styles
│   ├── layout.tsx        # Root layout
│   └── page.tsx          # Homepage
├── components/           # React components
├── lib/                  # Utility functions
│   ├── search/           # API integrations (OpenAlex, Semantic Scholar, arXiv)
│   ├── scraper/          # Web scraping utilities
│   ├── papers/           # Paper fetching and processing
│   ├── llm/              # LLM integrations (Ollama, HuggingFace)
│   ├── agents/           # Agent workflows
│   └── prompts/          # LLM prompt templates
├── prisma/               # Database schema
├── python/               # Optional Python backend (scraping fallback)
└── types/                # TypeScript type definitions
```

## Usage

1. **Sign Up**: Create a new account
2. **Find Research**: Click "Find Research" to search for professors by research interests
3. **Generate Emails**: Use AI to generate personalized outreach emails based on professor research
4. **Create Droplets**: Create droplets from research finder results or manually
5. **Track Progress**: Update droplet status as you progress through your outreach
6. **Monitor Metrics**: View your success rate and response rate on the dashboard

## Database Schema

- **User**: Stores user account information
- **Droplet**: Stores research outreach entries with professor name, subject, email draft, notes, and status

## Research Finder

The Research Finder feature allows you to:
- Search for professors by research interests using free APIs (OpenAlex, Semantic Scholar, arXiv)
- Automatically scrape professor homepages for contact information and research details
- Fetch and summarize recent papers
- Generate personalized outreach emails using AI (Ollama or HuggingFace)

### LLM Setup

**Option 1: Ollama (Recommended - Free, Local)**
1. Install Ollama from https://ollama.ai
2. Pull a model: `ollama pull llama3.1:8b`
3. The app will automatically detect and use Ollama

**Option 2: HuggingFace (Free, Cloud)**
- Works automatically as a fallback
- May have rate limits on free tier

## Future Enhancements

The core features are complete, but you can extend this with:
- Email integration (SMTP sending)
- More advanced scraping with Playwright
- Batch email generation
- Analytics and insights
- Export functionality
- And more!

## License

MIT

