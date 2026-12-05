import { describe, it, expect } from 'vitest';
import { easternDateString } from '../core/date.js';

describe('easternDateString', () => {
    it('uses the Eastern calendar date before UTC midnight and applies day offsets', () => {
        const date = new Date('2026-01-01T02:00:00.000Z');

        expect(easternDateString(0, date)).toBe('2025-12-31');
        expect(easternDateString(-1, date)).toBe('2025-12-30');
    });
});
