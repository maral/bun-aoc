import { describe, expect, test } from 'bun:test'
import { parse, partOne, partTwo } from './11'

describe('Day 2015/11', () => {
  describe('Part One', () => {
    test('test input 2015/11a', () => {
      expect(partOne(parse('abcdefgh'))).toBe('abcdffaa')
    })
  })
})
