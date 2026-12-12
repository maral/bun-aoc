import { describe, expect, test } from 'bun:test'
import { parse, partOne, partTwo } from './10'

const { default: example } = await import('./example.txt')

describe('Day 2026/10', () => {
  describe('Part One', () => {
    test('test input 2026/10a', () => {
      expect(partOne(parse(example))).toBe(48385)
    })
  })
  
  describe('Part Two', () => {
    test('test input 2026/10b', () => {
      expect(partTwo(parse(example))).toBe(21*16*34)
    })
  })
})