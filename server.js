// ── Quote Generator — Express Backend ────────────────────────────────────────
// Serves random quotes from a local curated dataset (quotes.json).
// No external API, no API key required — works completely offline.
// Persists saved quotes in history.json.
// Serves the static frontend from the same origin.
// ─────────────────────────────────────────────────────────────────────────────

'use strict';

require('dotenv').config();

const express = require('express');
const path    = require('path');
const fs      = require('fs');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Load quotes into memory once ─────────────────────────────────────────────
const QUOTES_FILE  = path.join(__dirname, 'quotes.json');
const HISTORY_FILE = path.join(__dirname, 'history.json');

let quotesPool = [];
try {
  quotesPool = JSON.parse(fs.readFileSync(QUOTES_FILE, 'utf8'));
  console.log(`  Loaded ${quotesPool.length} quotes from quotes.json`);
} catch (err) {
  console.error('⚠  Could not load quotes.json:', err.message);
}

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.static(__dirname));

// ── History helpers ───────────────────────────────────────────────────────────
function readHistory() {
  try {
    if (!fs.existsSync(HISTORY_FILE)) return [];
    return JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf8'));
  } catch {
    return [];
  }
}

function writeHistory(data) {
  fs.writeFileSync(HISTORY_FILE, JSON.stringify(data, null, 2), 'utf8');
}

// ── Routes ────────────────────────────────────────────────────────────────────

// POST /api/quote — return a random quote from local pool
app.post('/api/quote', (_req, res) => {
  if (!quotesPool.length) {
    return res.status(500).json({ error: 'Quotes pool is empty. Check quotes.json.' });
  }

  const idx  = Math.floor(Math.random() * quotesPool.length);
  const item = quotesPool[idx];

  return res.json({
    id:      `local_${idx}_${Date.now()}`,
    quote:   String(item.quote),
    author:  String(item.author),
    tags:    Array.isArray(item.tags) ? item.tags.map(String) : [],
    savedAt: new Date().toISOString(),
  });
});

// GET /api/history — return all saved quotes
app.get('/api/history', (_req, res) => {
  res.json(readHistory());
});

// POST /api/history — save a quote (idempotent by id)
app.post('/api/history', (req, res) => {
  const { id, quote, author, tags, savedAt } = req.body;
  if (!id || !quote || !author) {
    return res.status(400).json({ error: 'Missing required fields: id, quote, author.' });
  }

  const history = readHistory();
  if (history.find(q => q.id === id)) {
    return res.status(200).json({ ok: true, message: 'Already saved.' });
  }

  const entry = {
    id,
    quote:   String(quote),
    author:  String(author),
    tags:    Array.isArray(tags) ? tags.map(String) : [],
    savedAt: savedAt || new Date().toISOString(),
  };

  history.unshift(entry);
  writeHistory(history);
  return res.status(201).json({ ok: true, entry });
});

// DELETE /api/history — clear all saved quotes
app.delete('/api/history', (_req, res) => {
  writeHistory([]);
  res.json({ ok: true });
});

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✓ Quote Generator running → http://localhost:${PORT}`);
  console.log('  Using local quotes.json — no external API or key required.');
});
