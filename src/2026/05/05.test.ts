import { describe, expect, test } from 'bun:test'
import { parse, partOne, partTwo } from './05'

const { default: example } = await import('./example.txt')

describe('Day 2026/5', () => {
  describe('Part One', () => {
    test('test input 2026/5a', () => {
      expect(partOne(parse(example))).toBe(4268)
    })
  })
  
  describe('Part Two', () => {
    test('test input 2026/5b', () => {
      expect(partTwo(parse(example))).toBe(35332647)
    })
  })
})