import { describe, expect, test } from 'bun:test'
import { parse, partOne, partTwo } from './02'


describe('Day 2026/2', () => {
  describe('Part One', () => {
    test('test input 2026/2a1', () => {
      expect(partOne(parse('obbvb'))).toBe(16)
    })

    test('test input 2026/2a2', () => {
      expect(partOne(parse('roygbv'))).toBe(11)
    })

    test('test input 2026/2a3', () => {
      expect(partOne(parse('vbgyor'))).toBe(30)
    })

    test('test input 2026/2a4', () => {
      expect(partOne(parse('vvvvvv'))).toBe(35)
    })
  })
  //roygbv
  describe('Part Two', () => {
    test('test input 2026/2b1', () => {
      expect(partTwo(parse('rybryb'))).toBe(32)
    })

    test('test input 2026/2b2', () => {
      expect(partTwo(parse('rvvvbg'))).toBe(33)
    })

    test('test input 2026/2b3', () => {
      expect(partTwo(parse('groovyyoyo'))).toBe(55)
    })

    test('test input 2026/2b4', () => {
      expect(partTwo(parse('roygbvroygbvroygbv'))).toBe(103)
    })
  })
})