import range from 'lodash/range'
import {
  parseNumbersGrid,
  parseRegexLines,
  parseRegexNumberLines
} from '../../utils'

type Input = ReturnType<typeof parse>

export function parse(input: string) {
  return parseRegexNumberLines(
    /(\d+) km\/s for (\d+) seconds, but then must rest for (\d+)/,
    input
  )
}

export function partOne(input: Input) {
  return Math.max(...input.map(([s, r, b]) => distanceAfter(2503, s, r, b)))
}

function distanceAfter(
  seconds: number,
  speed: number,
  runLength: number,
  breakLength: number
) {
  const fullIntervals = Math.floor(seconds / (runLength + breakLength))
  const baseRuns = fullIntervals * runLength
  const rest = Math.min(
    seconds - fullIntervals * (runLength + breakLength),
    runLength
  )
  return (baseRuns + rest) * speed
}

export function partTwo(input: Input) {
  const points = input.map(_ => 0)
  for (const i of range(1, 2504)) {
    const distances = input.map(([s, r, b]) => distanceAfter(i, s, r, b))
    const max = Math.max(...distances)
    points.forEach((_, index) => {
      if (distances[index] === max) {
        points[index]++
      }
    })
  }
  return Math.max(...points)
}
