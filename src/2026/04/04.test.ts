import { describe, expect, test } from 'bun:test'
import { parse, partOne, partTwo } from './04'

describe('Day 2026/4', () => {
  describe('Part One', () => {
    test('test input 2026/4a1', () => {
      expect(partOne(parse('o??v???y'))).toBe(5)
    })

    test('test input 2026/4a2', () => {
      expect(partOne(parse('??bg?v??'))).toBe(4)
    })

    test('test input 2026/4a3', () => {
      expect(partOne(parse('??b?????'))).toBe(1)
    })

    test('test input 2026/4a4', () => {
      expect(partOne(parse('???'))).toBe(1)
    })

    test('test input 2026/4a5', () => {
      expect(partOne(parse('yr?o'))).toBe(4)
    })
  })
})