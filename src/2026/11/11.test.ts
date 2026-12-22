import { describe, expect, test } from 'bun:test'
import { mergeIntervalArrays, parse, partOne, partTwo } from './11'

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

    test('mergeIntervalArrays identical', () => {
      expect(
        mergeIntervalArrays(
          [
            [0, 10],
            [20, 30]
          ],
          [
            [0, 10],
            [20, 30]
          ]
        )
      ).toStrictEqual([
        [0, 10],
        [20, 30]
      ])
    })

    test('mergeIntervalArrays non-overlapping', () => {
      expect(
        mergeIntervalArrays(
          [
            [0, 10],
            [20, 30]
          ],
          [
            [40, 50],
            [60, 70]
          ]
        )
      ).toStrictEqual([
        [0, 10],
        [20, 30],
        [40, 50],
        [60, 70]
      ])
    })

    test('mergeIntervalArrays overlapping', () => {
      expect(
        mergeIntervalArrays(
          [
            [0, 10],
            [20, 30]
          ],
          [
            [5, 15],
            [25, 35]
          ]
        )
      ).toStrictEqual([
        [0, 15],
        [20, 35]
      ])
    })

    test('mergeIntervalArrays overlapping train', () => {
      expect(
        mergeIntervalArrays(
          [
            [0, 10],
            [20, 30]
          ],
          [
            [5, 21],
            [25, 35]
          ]
        )
      ).toStrictEqual([[0, 35]])
    })

    test('mergeIntervalArrays neighboring train', () => {
      expect(
        mergeIntervalArrays(
          [
            [0, 10],
            [20, 30]
          ],
          [
            [11, 19],
            [31, 40]
          ]
        )
      ).toStrictEqual([[0, 40]])
    })
  })
})
