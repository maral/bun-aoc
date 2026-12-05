import { parseCharGrid, sum } from '../../utils'

type Input = ReturnType<typeof parse>

export function parse(input: string) {
  return input
}

export function partOne(input: Input) {
  return sum(parseCharGrid(input).map(patternLength))
}

export function partTwo(input: Input) {
  return patternLength(input.replaceAll('\n', '').split(''))
}

function patternLength(line: string[]) {
  for (let i = 1; i <= line.length; i++) {
    if (satisfies(line, i)) {
      return i
    }
  }
  return line.length
}

function satisfies(line: string[], length: number) {
  const pattern = line.slice(0, length)
  for (let i = 1; i * length < line.length; i++) {
    for (let j = 0; j < pattern.length && i * length + j < line.length; j++) {
      const char = line[i * length + j]
      const patternChar = pattern[j]
      if (char === patternChar) {
        continue
      }
      if (char === '?') {
        continue
      }
      if (patternChar === '?') {
        pattern[j] = char
      } else {
        return false
      }
    }
  }
  return true
}
