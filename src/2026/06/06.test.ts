import { describe, expect, test } from 'bun:test'
import { parse, partOne, partTwo } from './06'

const { default: example } = await import('./example.txt')

describe('Day 2026/6', () => {
  describe('Part One', () => {
    test('test input 2026/6a', () => {
      expect(partOne(parse(example))).toBe(6)
    })
  })
  
  describe('Part Two', () => {
    test('test input 2026/6b', () => {
      expect(partTwo(parse(example), '1,11,20;2,10,22;3,12,20', 7)).toBe("12,22")
    })
  })
})