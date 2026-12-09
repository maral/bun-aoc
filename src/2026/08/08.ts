import range from 'lodash/range'
import { parseNumbersGrid, sum } from '../../utils'

type Input = ReturnType<typeof parse>

export function parse(input: string) {
  const [a, b, c] = input.split('\n')
  return {
    seed: a.split(' ')[1],
    start: Number(b.split(' ')[2]),
    length: Number(c.split(' ')[2])
  }
}

export function partOne(input: Input) {
  return findPassword(input)
}

export function partTwo(input: Input) {
  return findPassword({ ...input, start: input.start + 100000000000000 })
}

export function findPassword({ seed, start, length }: Input) {
  return range(length)
    .map(i => seed[hopUnderSeedLength(start + i, seed.length) - 1])
    .join('')
}

export function fn(x: number, seedLength: number) {
  const n = Math.ceil(-1 / 2 + Math.sqrt(1 + 8 * (x - seedLength)) / 2)
  return [n, (n * n + n) / 2 + seedLength - x]
}

export function hopUnderSeedLength(x: number, seedLength: number) {
  let hopped = x
  while (hopped > seedLength) {
    hopped = sum(fn(hopped, seedLength))
  }
  return hopped
}
