import { describe, expect, test } from 'bun:test'
import { parse, partOne, partTwo } from './12'

describe('Day 2015/12', () => {
  describe('Part Two', () => {
    test('test input 2015/12b', () => {
      expect(partTwo(parse('[1,{"c":"red","b":2},3]'))).toBe(4)
    })
  })
})