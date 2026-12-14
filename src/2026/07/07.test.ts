import { describe, expect, test } from 'bun:test'
import { parse, partOne, partTwo } from './07'

const { default: example } = await import('./example.txt')

describe('Day 2026/7', () => {
  describe('Part One', () => {
    test('test input 2026/7a', () => {
      expect(partOne(parse(example))).toBe('10185,13797')
    })
  })
})