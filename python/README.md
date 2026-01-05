# Python Backend (Optional)

This Python backend provides advanced scraping capabilities as a fallback when Node.js scraping fails.

## Setup

1. Install dependencies:
```bash
cd python
pip install -r requirements.txt
```

2. Install Playwright browsers (if needed):
```bash
playwright install
```

3. Run the FastAPI server:
```bash
uvicorn main:app --reload --port 8000
```

The server will be available at `http://localhost:8000`

## Endpoints

- `POST /scrape` - Scrape a professor homepage
- `GET /health` - Health check

## Integration

The Next.js app will automatically fall back to this Python scraper if Cheerio scraping fails. Make sure the server is running on port 8000.

## Note

This is optional. The app works fine with just Node.js scraping. Only use this if you need more advanced scraping capabilities.

