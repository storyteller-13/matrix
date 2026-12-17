/**
 * Vercel Serverless Function - Chess.com daily puzzle proxy
 * Avoids CORS in the browser. No API key required; read-only public data.
 *
 * Only the position reaches the client: `{ fen }`, the one field the chess panel reads.
 * A missing or malformed FEN is an upstream failure (500, never cached), not a 200 the panel can't draw.
 */

import { createHandler, fetchJson } from './_lib/http.js';

const API_URL = 'https://api.chess.com/pub/puzzle';

/** Longest FEN accepted; a real one is under 90 characters. */
const MAX_FEN_LENGTH = 100;

/** Longest PGN searched for a FEN tag when the top-level `fen` is missing. */
const MAX_PGN_LENGTH = 10000;

const FEN_PATTERN = /^([pnbrqkPNBRQK1-8]{1,8}(?:\/[pnbrqkPNBRQK1-8]{1,8}){7}) [wb] (?:-|(?=[KQkq])K?Q?k?q?) (?:-|[a-h][36]) \d{1,3} \d{1,4}$/;

/** A full six-field FEN whose eight ranks each hold exactly eight squares. */
export function isValidFen(fen) {
  if (typeof fen !== 'string' || fen.length > MAX_FEN_LENGTH) return false;
  const match = FEN_PATTERN.exec(fen);
  if (!match) return false;
  return match[1].split('/').every((rank) => {
    let squares = 0;
    let previousDigit = false;
    for (const ch of rank) {
      const digit = ch >= '1' && ch <= '8';
      if (digit && previousDigit) return false;
      squares += digit ? Number(ch) : 1;
      previousDigit = digit;
    }
    return squares === 8;
  });
}

/** The puzzle's FEN: the `fen` field, else the PGN's [FEN "…"] tag; null when neither is usable. */
export function puzzleFen(data) {
  if (!data || typeof data !== 'object') return null;
  if (data.fen !== undefined) return isValidFen(data.fen) ? data.fen : null;
  if (typeof data.pgn !== 'string' || data.pgn.length > MAX_PGN_LENGTH) return null;
  const tag = data.pgn.match(/\[FEN "([^"]{1,100})"\]/);
  return tag && isValidFen(tag[1]) ? tag[1] : null;
}

export default createHandler({
  name: 'puzzle',
  load: async () => {
    const fen = puzzleFen(await fetchJson(API_URL));
    if (!fen) throw new Error('chess.com puzzle has no valid fen');
    return { fen };
  },
});
