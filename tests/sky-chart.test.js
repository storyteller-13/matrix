import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ascendant, buildChart, localSiderealDegrees, longitudeOf, SIGN_ORDER, spreadPlanets, toPoint, wholeSignHouses } from '../applications/sky/sky-chart.js';

describe('sky chart maths and SVG', () => {
    it('computes the horizon at the equator and San Francisco', () => {
        const date = new Date('2026-12-13T20:00:00Z');
        const base = localSiderealDegrees(date, 0);
        expect(ascendant(date, { lat: 0, lon: -base })).toBeCloseTo(90, 0);
        expect(ascendant(date, { lat: 0, lon: 90 - base })).toBeCloseTo(180, 0);
        expect(localSiderealDegrees(date, -122.4194)).toBeCloseTo(260.10, 2);
        expect(ascendant(date)).toBeCloseTo(343.89, 1);
    });
    it('maps signs, houses and chart coordinates', () => {
        expect(wholeSignHouses(95)[0]).toEqual({ house: 1, sign: 'cancer', startLon: 90 });
        expect(wholeSignHouses(95)[11].sign).toBe('gemini');
        expect(longitudeOf({ sign: 'TaUrUs', degree: 3 })).toBe(33);
        for (const entry of [{ sign: '<img src=x onerror=alert(1)>', degree: 3 }, { sign: 'aries', degree: 30 }, { sign: 'aries', degree: -1 }, { sign: 'aries', degree: NaN }, { sign: 'aries', degree: '7' }]) expect(longitudeOf(entry)).toBeNull();
        expect(toPoint(120, 120, 100, 150)).toEqual({ x: 50, y: 150 });
    });
    it('spreads close planets and builds a safe accessible chart', () => {
        expect(spreadPlanets([{ key: 'a', lon: 10 }, { key: 'b', lon: 13 }, { key: 'c', lon: 16 }, { key: 'd', lon: 30 }]).map((p) => p.level)).toEqual([0, 1, 2, 0]);
        document.body.innerHTML = '';
        const chart = buildChart({ ascLon: 95, label: 'chart', ascLabel: 'ASC', planets: [{ key: 'x" onload="alert(1)', lon: 100, glyph: '☉', name: 'sun', sign: 'cancer', degree: '10°' }] });
        document.body.append(chart);
        expect(chart.querySelectorAll('.sky-chart-sign')).toHaveLength(12);
        expect(chart.querySelectorAll('.sky-chart-house')).toHaveLength(12);
        expect(chart.querySelectorAll('.sky-chart-planet')).toHaveLength(1);
        expect(chart.getAttribute('role')).toBe('img');
        expect(chart.getAttribute('aria-label')).toBe('chart');
        expect(chart.querySelector('.sky-chart-asc-label').textContent).toBe('ASC');
        expect(chart.querySelector('[onload]')).toBeNull();
        const fallbackChart = buildChart({ ascLon: 95, label: 'fallback', planets: [{ lon: 200 }] });
        expect(fallbackChart.querySelector('.sky-chart-planet-glyph').textContent).toContain('✦');
        expect(SIGN_ORDER).toHaveLength(12);
        expect(chart.querySelectorAll('.sky-chart-planet-bubble')).toHaveLength(1);
        expect(chart.querySelector('.sky-chart-asc-pill rect')).not.toBeNull();
        expect(chart.querySelectorAll('.sky-chart-center')).toHaveLength(1);
        expect(chart.querySelector('.sky-chart-center').tagName).toBe('circle');
        expect(chart.querySelector('.sky-chart-heart')).toBeNull();
        expect(chart.querySelectorAll('.sky-chart-sign-chip')).toHaveLength(12);
        expect(chart.querySelector('.sky-chart-sign-chip.sky-element--water')).not.toBeNull();
        expect(chart.querySelector('.sky-chart-sparkle')).toBeNull();
        expect(chart.querySelector('.sky-chart-planet-shine')).toBeNull();
        expect(chart.querySelector('.sky-chart-planet').querySelectorAll('circle')).toHaveLength(1);
    });
    it('keeps the centre clear: cusps only cross the sign and house rings', () => {
        const chart = buildChart({ ascLon: 95, label: 'chart', planets: [] });
        const cusps = [...chart.querySelectorAll('.sky-chart-cusp')];
        expect(cusps).toHaveLength(12);
        for (const line of cusps) {
            const r = Math.hypot(Number(line.getAttribute('x1')) - 150, Number(line.getAttribute('y1')) - 150);
            expect(r).toBeCloseTo(100, 0);
        }
    });
    it('places crowded planets in one sign without their pills touching', () => {
        const lons = [272, 275, 278, 281, 283, 290];
        const chart = buildChart({ ascLon: 95, label: 'chart', planets: lons.map((lon, i) => ({ key: `p${i}`, lon, glyph: '☉', name: 'p', sign: 'capricorn', degree: '1°' })) });
        const pills = [...chart.querySelectorAll('.sky-chart-planet-bubble')].map((c) => ({ x: Number(c.getAttribute('cx')), y: Number(c.getAttribute('cy')), r: Number(c.getAttribute('r')) }));
        expect(pills).toHaveLength(6);
        for (const [i, a] of pills.entries()) for (const b of pills.slice(i + 1)) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(a.r + b.r - 0.01);
        expect(chart.querySelectorAll('.sky-chart-planet-leader')).toHaveLength(6);
    });
    it('styles the wheel plainly: gray signs, a centre dot, no heartbeat or sparkles, a bold asc line', () => {
        const css = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'styles/sky-chart.css'), 'utf8');
        expect(css).not.toMatch(/sparkle|heart|shine/);
        const list = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'styles/tray-boxes-sky-calendar.css'), 'utf8');
        expect(list).toMatch(/\.sky-planet-glyph \{[^}]*background: var\(--bubble\);/);
        expect(list).not.toMatch(/\.sky-planet-glyph \{[^}]*radial-gradient/);
        expect(css).toMatch(/\.sky-chart \.sky-chart-sign\.sky-chart-sign \{ fill:#978089; \}/);
        expect(css).toMatch(/\.sky-chart \.sky-chart-center \{ fill:/);
        expect(css).toMatch(/\.sky-chart-asc \{[^}]*font-weight:800/);
        expect(css).not.toMatch(/\.sky-chart \.sky-element--/);
        expect(css).toMatch(/\.sky-chart-date \{[^}]*font-size:14px; font-weight:800;/);
    });
});
