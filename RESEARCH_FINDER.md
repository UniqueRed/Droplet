# Research Finder Integration Guide

## Overview

The Research Finder feature has been fully integrated into Droplet. It allows users to automatically find professors, scrape their research information, and generate personalized outreach emails.

## Architecture

### API Integrations (Free)
- **OpenAlex**: Primary source for finding researchers and their work
- **Semantic Scholar**: Secondary source for academic papers
- **arXiv**: Preprint repository for recent papers

### LLM Integration
- **Primary**: Ollama (local, free, fast)
- **Fallback**: HuggingFace free inference API

### Scraping
- **Primary**: Cheerio (Node.js, fast)
- **Fallback**: Python + BeautifulSoup/Playwright (advanced)

## Workflow

1. User enters research interests
2. System searches OpenAlex for matching professors
3. For each professor:
   - Scrapes homepage (if available)
   - Fetches 2-3 recent papers
   - Summarizes research using LLM
4. User can generate personalized emails
5. User can create droplets directly from results

## API Routes

- `POST /api/find-professors` - Search for professors
- `POST /api/summarize` - Summarize research (optional)
- `POST /api/generate-email` - Generate personalized email

## UI Components

- `ResearchFinder` - Main search interface
- `ProfessorCard` - Display professor information with expandable details

## Setup Instructions

### Basic Setup (No LLM)
The app will work for finding professors and scraping, but email generation requires an LLM.

### With Ollama (Recommended)
1. Install Ollama: https://ollama.ai
2. Pull a model: `ollama pull llama3.1:8b`
3. Start Ollama (usually runs automatically)
4. The app will detect and use Ollama automatically

### With Python Scraper (Optional)
1. Install Python dependencies: `cd python && pip install -r requirements.txt`
2. Run FastAPI server: `uvicorn main:app --reload --port 8000`
3. The app will fall back to Python scraper if Cheerio fails

## Usage

1. Navigate to `/research` or click "Find Research" on the dashboard
2. Enter your research interests
3. Optionally provide your background and email template
4. Click "Find Professors"
5. Browse results and expand for details
6. Generate emails or create droplets directly

## Notes

- All APIs are free and open-source
- No API keys required for basic functionality
- LLM calls may be slow depending on your setup
- Python scraper is optional - Node.js scraping works for most cases

