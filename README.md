# HireLens AI — Resume Screening & Job Recommendation

An NLP web app that reads resumes, scores them and recommends jobs. It runs fully in the browser: no server, no API key, and resumes are never uploaded.

## Features
- PDF, DOCX and TXT upload with drag and drop
- ATS score with a six-part breakdown and improvement tips
- Skill extraction, skill radar and keyword cloud
- 19 job roles ranked for you, with search, filters, saved jobs and skill-gap roadmaps
- Job description matcher
- Recruiter mode: rank many resumes and export CSV
- Cover letter writer, interview questions, history, 3 themes, printable report

## NLP used
Tokenization, stop-word removal, light stemming, dictionary-based skill entity extraction with aliases, TF-IDF vectors and cosine similarity. This is classical, rule-based NLP, not a trained model. Scores are guidance, not hiring decisions.

## Run
Open `index.html` in Chrome, Edge or Firefox. PDF and DOCX reading needs internet (libraries load from cdnjs).
Optional local server: `python -m http.server 8000`, then visit http://localhost:8000

Tests (Node 18+): `node --test tests/nlp.test.js`

## Publish with GitHub Pages
Settings → Pages → Deploy from a branch → `main` / `/ (root)` → Save.
