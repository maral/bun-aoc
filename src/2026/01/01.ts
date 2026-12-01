import { parseNumbersGrid } from '../../utils'

type Input = ReturnType<typeof parse>

export function parse(input: string) {
  return parseNumbersGrid(input)
}

export function partOne(input: Input) {
  const frequencies = new Map<number, number>()
  for (const line of input) {
    frequencies.set(line[0], (frequencies.get(line[0]) ?? 0) + 1)
  }
  const x = Array.from(frequencies.entries())
    .sort((a, b) => a[1] - b[1])
    .reverse()
  return x[0][0] * x[1][0] * x[2][0]
}

export function partTwo(input: Input) {
  const frequencies = new Map<number, number>()
  for (const line of input) {
    frequencies.set(line[0], (frequencies.get(line[0]) ?? 0) + 1)
  }
  const x = Array.from(frequencies.entries()).sort((a, b) => a[1] - b[1])
  return x[0][0] * x[1][0] * x[2][0]
}
