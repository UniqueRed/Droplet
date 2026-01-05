"""
Python scraper for professor homepages
Used as fallback when Cheerio scraping fails
"""

from bs4 import BeautifulSoup
import requests
import re
from typing import Optional, Dict, List


def scrape_professor_homepage(url: str) -> Optional[Dict]:
    """
    Scrape professor homepage for information
    
    Returns:
        Dict with keys: name, email, bio, research_interests, department, institution
    """
    try:
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
        response = requests.get(url, headers=headers, timeout=10)
        response.raise_for_status()
        
        soup = BeautifulSoup(response.text, 'html.parser')
        
        # Extract name
        name = (
            soup.find('h1') and soup.find('h1').get_text().strip() or
            soup.find('title') and soup.find('title').get_text().split('|')[0].strip() or
            'Unknown'
        )
        
        # Extract email
        email_match = re.search(r'[\w.-]+@[\w.-]+\.\w+', response.text)
        email = email_match.group(0) if email_match else None
        
        # Extract bio
        bio = (
            soup.find(class_=re.compile(r'bio|about', re.I)) and 
            soup.find(class_=re.compile(r'bio|about', re.I)).get_text().strip() or
            soup.find('p') and soup.find('p').get_text().strip() or
            None
        )
        
        # Extract research interests
        research_text = (
            soup.find(class_=re.compile(r'research|interests', re.I)) and
            soup.find(class_=re.compile(r'research|interests', re.I)).get_text() or
            ''
        )
        research_interests = [
            s.strip() for s in re.split(r'[,;]', research_text) 
            if s.strip()
        ][:10]
        
        # Extract department
        department = (
            soup.find(class_=re.compile(r'department|affiliation', re.I)) and
            soup.find(class_=re.compile(r'department|affiliation', re.I)).get_text().strip() or
            None
        )
        
        return {
            'name': name,
            'email': email,
            'homepage': url,
            'bio': bio,
            'research_interests': research_interests if research_interests else None,
            'department': department,
        }
    except Exception as e:
        print(f"Error scraping {url}: {e}")
        return None


if __name__ == '__main__':
    # Test scraper
    import sys
    if len(sys.argv) > 1:
        result = scrape_professor_homepage(sys.argv[1])
        print(result)
    else:
        print("Usage: python scraper.py <url>")

