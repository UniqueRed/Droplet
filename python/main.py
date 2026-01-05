"""
FastAPI server for Python-based scraping and LLM operations
Run with: uvicorn main:app --reload --port 8000
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import scraper

app = FastAPI()

# CORS middleware for Next.js integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ScrapeRequest(BaseModel):
    url: str


class ScrapeResponse(BaseModel):
    name: str
    email: Optional[str] = None
    homepage: Optional[str] = None
    bio: Optional[str] = None
    research_interests: Optional[List[str]] = None
    department: Optional[str] = None


@app.post("/scrape", response_model=ScrapeResponse)
async def scrape_endpoint(request: ScrapeRequest):
    """Scrape professor homepage"""
    result = scraper.scrape_professor_homepage(request.url)
    if result:
        return ScrapeResponse(**result)
    return ScrapeResponse(name="Unknown")


@app.get("/health")
async def health():
    """Health check"""
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

