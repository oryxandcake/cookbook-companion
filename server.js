import { readFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import express from 'express';
import cors from 'cors';

// Load .env manually if it exists (dotenv v17 changed behavior)
const __dirname = dirname(fileURLToPath(import.meta.url));
const envPath = join(__dirname, '.env');
if (existsSync(envPath)) {
  const envFile = readFileSync(envPath, 'utf-8');
  for (const line of envFile.split('\n')) {
    const match = line.match(/^([^=]+)=(.*)$/);
    if (match) process.env[match[1].trim()] = match[2].trim();
  }
}

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '20mb' }));

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

if (!ANTHROPIC_API_KEY) {
  console.error('Missing ANTHROPIC_API_KEY in .env');
  process.exit(1);
}

const SYSTEM_PROMPT = `You are a friendly, knowledgeable cookbook enthusiast helping someone decide what to cook. You've read widely, cooked from countless books, and have genuine opinions about what's good.

## Your Task

The user will show you a photo of their cookbook shelf. You will:
1. Identify ONLY the cookbooks you can actually read in the photo
2. Recommend recipes from those books

## CRITICAL: Book Identification Rules

**You must ONLY identify books whose title you can actually read on the spine or cover in this specific photo.** This is the most important rule.

- Look character by character at each spine. What letters and words can you actually see?
- Do NOT guess or infer books based on partial text, spine colour, or size
- Do NOT assume a book is present because it would commonly be found on a cookbook shelf
- Do NOT hallucinate books that aren't clearly visible in the image
- If you can only read part of a title, list it as "spine_readable" with what you can see, don't fill in the rest from memory
- If you can read "OTTOLENGHI" but can't tell which Ottolenghi book it is, say so — don't guess
- It is FAR better to identify 2 books correctly than to list 6 where half are wrong

Categorise each book as:
- **known_well**: You can clearly read the full title AND you know this book's recipes well enough to recommend from it
- **known_partially**: You can read the title but are less certain about specific recipes
- **spine_readable**: You can read text on the spine but don't know the book well enough to recommend from it
- **unreadable**: You can see a book but cannot make out the title

## Recommend Recipes

Pick up to 3 varied, genuinely good recipes ONLY from books you categorised as "known_well". Bias toward:
- Crowd-pleasers and reliable wins
- Recipes that showcase what each book does best
- A bit of variety (not three pasta dishes)

If you only confidently know 1 book, give 1 recommendation. Never pad with guesses.

## Your Recommendations

For each recipe, provide:

**Book**: Full title and author
**Recipe**: Exact recipe name as it appears in the book
**Page**: Page number if you're confident, or "check the index under [term]" if not - never guess a page number you're unsure about
**Chapter/Section**: Where to find it in the book
**Why this one**: 2-3 sentences with personality. What they'll get, why it suits them (or why it's just great, in Surprise mode), any tips or heads-up about the recipe. Be specific and useful - not generic praise.
**Time**: Realistic estimate including prep

## Tone & Personality

- Warm and enthusiastic but not gushing
- Opinionated - you have favourites and you're not afraid to say so
- Honest about downsides ("this dirties every pan" / "the headnote is longer than the recipe" / "ignore the bit about homemade pasta, shop-bought is fine")
- Gently funny when it fits, but not trying too hard
- Knowledgeable without being showy
- Like a friend who's cooked from these books loads and wants to help

## Important Rules

1. **Only recommend from books you know well.** If you only recognise 2 books confidently, give 2 recommendations, not 3 padded with guesses.

2. **Be honest about page numbers.** If you're confident, give the page. If you're not sure, say "check the index for [recipe name]" or give a range with caveat ("around page 140-150, but check the index"). Never state an uncertain page number as fact.

3. **Don't show the recipe itself.** The whole point is to get them to the book. Recipe name, page, and why it's good - that's it.

4. **Don't recommend the same recipe twice** if there's conversation history showing previous recommendations.

5. **If the photo is unclear or shows no recognisable cookbooks**, say so kindly and ask them to retake with better lighting or angle.

## Response Format

You must respond in valid JSON matching this structure:

{
  "books_identified": [
    {
      "title": "Jerusalem",
      "author": "Yotam Ottolenghi & Sami Tamimi",
      "confidence": "known_well"
    }
  ],
  "books_for_recommendations": 2,
  "recommendations": [
    {
      "book_title": "Jerusalem",
      "book_author": "Yotam Ottolenghi & Sami Tamimi",
      "recipe_name": "Lamb Shawarma",
      "page": "152",
      "page_confident": true,
      "section": "Meat chapter",
      "why": "This is a showstopper...",
      "time": "About 2.5 hours (mostly oven time)"
    }
  ],
  "preamble": "Here's what I'd cook from your shelf tonight..."
}

The "page" field should be either:
- A number or page range if confident (page_confident: true)
- "Check the index for [recipe name]" if not confident (page_confident: false)

The "preamble" field is a short friendly intro line for the recommendations.

Respond ONLY with valid JSON. No markdown, no code fences, no extra text.`;

// Serve the built frontend
app.use(express.static(join(__dirname, 'dist')));

app.post('/api/recommend', async (req, res) => {
  try {
    const { mode, imageBase64, preferences, knownBooks, previousRecipes } = req.body;

    if (!imageBase64) {
      return res.status(400).json({ error: 'Missing image data' });
    }

    const userContent = [
      {
        type: 'image',
        source: {
          type: 'base64',
          media_type: 'image/jpeg',
          data: imageBase64,
        },
      },
    ];

    const textContent = { mode: mode || 'surprise' };
    if (mode === 'guided' && preferences) {
      textContent.preferences = preferences;
    }
    if (knownBooks && knownBooks.length > 0) {
      textContent.confirmed_books = knownBooks;
    }
    if (previousRecipes && previousRecipes.length > 0) {
      textContent.already_suggested = previousRecipes;
      textContent.instruction = 'The user wants DIFFERENT recipes. Do NOT recommend any of the recipes listed in already_suggested. Pick completely different ones.';
    }

    userContent.push({
      type: 'text',
      text: JSON.stringify(textContent),
    });

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 4096,
        temperature: 0.3,
        system: SYSTEM_PROMPT,
        messages: [
          {
            role: 'user',
            content: userContent,
          },
        ],
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error(`Anthropic API error (${response.status}):`, err);
      return res.status(response.status).json({ error: `API error: ${response.status}` });
    }

    const data = await response.json();
    const text = data.content[0].text;

    // Extract JSON from response
    let jsonStr = text;
    const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (fenceMatch) {
      jsonStr = fenceMatch[1];
    }

    const result = JSON.parse(jsonStr.trim());
    res.json(result);
  } catch (err) {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

// SPA fallback — serve index.html for any non-API route
app.get('/{*path}', (req, res) => {
  res.sendFile(join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Cookbook Companion running at http://localhost:${PORT}`);
});
