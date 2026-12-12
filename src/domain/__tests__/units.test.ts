import { fromKg, kgToLb, lbToKg, parseDecimal, roundForDisplay, toKg } from '../units';

describe('units', () => {
  it('converts kg and lb both ways', () => {
    expect(kgToLb(100)).toBeCloseTo(220.462, 3);
    expect(lbToKg(45)).toBeCloseTo(20.4117, 4);
    expect(toKg(fromKg(62.5, 'lb'), 'lb')).toBeCloseTo(62.5, 9);
    expect(fromKg(10, 'kg')).toBe(10);
  });
  it('rounds for display', () => {
    expect(roundForDisplay(22.4999)).toBe(22.5);
    expect(roundForDisplay(1.23456, 2)).toBe(1.23);
  });
  it('parses decimals with a comma or a dot', () => {
    expect(parseDecimal('22,5')).toBe(22.5);
    expect(parseDecimal(' 7.25 ')).toBe(7.25);
    expect(parseDecimal('')).toBeNaN();
    expect(parseDecimal('abc')).toBeNaN();
  });
});
