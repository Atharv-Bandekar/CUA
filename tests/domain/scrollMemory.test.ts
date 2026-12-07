import { describe, expect, it } from 'vitest';
import { clampScrollOffset } from '../../src/domain/scrollMemory';

describe('clampScrollOffset', () => {
  it('keeps an offset that fits the scrollable range', () => {
    expect(clampScrollOffset(640, 2_000)).toBe(640);
  });

  it('stops at the furthest the section can scroll', () => {
    expect(clampScrollOffset(3_200, 900)).toBe(900);
  });

  it('never returns a negative offset', () => {
    expect(clampScrollOffset(-120, 900)).toBe(0);
  });

  it('treats a non-finite offset as the top of the section', () => {
    expect(clampScrollOffset(Number.NaN, 900)).toBe(0);
    expect(clampScrollOffset(Number.POSITIVE_INFINITY, 900)).toBe(0);
  });

  it('treats a section with no scroll range as the top', () => {
    expect(clampScrollOffset(400, 0)).toBe(0);
    expect(clampScrollOffset(400, -50)).toBe(0);
    expect(clampScrollOffset(400, Number.NaN)).toBe(0);
  });

  it('rounds fractional offsets to whole pixels', () => {
    expect(clampScrollOffset(320.6, 900)).toBe(321);
    expect(clampScrollOffset(320.4, 900)).toBe(320);
  });
});
