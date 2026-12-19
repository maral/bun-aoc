import { describe, expect, test } from 'bun:test'
import { parse, partOne, partTwo } from './11'

const { default: example } = await import('./example.txt')

describe('Day 2026/11', () => {
  describe('Part One', () => {
    test('test input 2026/11a', () => {
      expect(partOne(parse(example))).toBe(3545)
    })
  })
  
  describe('Part Two', () => {
    test('test input 2026/11b', () => {
      expect(partTwo(parse(example))).toBe(40)
    })
  })
})