import { describe, expect, test } from 'bun:test'
import { parse, partOne, partTwo } from './09'

const { default: example } = await import('./example.txt')
const { default: example2 } = await import('./example2.txt')



describe('Day 2026/9', () => {
  describe('Part One', () => {
    test('test input 2026/9a', () => {
      expect(partOne(parse(example))).toBe(290521)
    })
  })
  
  describe('Part Two', () => {
    test('test input 2026/9b', () => {
      expect(partTwo(parse(example))).toBe(662985)
    })

    test('test input 2026/9b2', () => {
      expect(partTwo(parse(example2))).toBe(2663193)
    })
  })
})