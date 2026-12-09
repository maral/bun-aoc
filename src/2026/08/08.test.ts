import { describe, expect, test } from 'bun:test'
import { findPassword, fn, hopUnderSeedLength, parse, partOne, partTwo } from './08'

const { default: example } = await import('./example.txt')

describe('Day 2026/8', () => {
  describe('Part One', () => {
    test('test input 2026/8a', () => {
      expect(partOne(parse(example))).toBe('dceacbed')
    })
  })

  describe('Part Two', () => {
    test('fn(x, k)', () => {
      expect(fn(2, 1)).toMatchObject([1, 0])
      expect(fn(23, 0)).toMatchObject([7, 5])
      expect(fn(29, 5)).toMatchObject([7, 4])
    })

    test('hop', () => {
      expect(hopUnderSeedLength(29, 5)).toBe(3)
    })

    test('first part using second part algo', () => {
      expect(findPassword(parse(example))).toBe('dceacbed')
    })
  })
})
