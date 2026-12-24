import { describe, expect, test } from 'bun:test'
import { parse, partOne, partTwo } from './12'

const { default: example } = await import('./example.txt')

describe('Day 2026/12', () => {
  describe('Part One', () => {
    test('test input 2026/12a', () => {
      expect(partOne(parse(example))).toBe(19472200)
    })
  })
})