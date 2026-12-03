import { parseCharGrid, parseNumbersGrid } from '../../utils'

const waypoints = 'roygbv'
const wpMap = Object.fromEntries(
  waypoints
    .split('')
    .map(c => [
      c,
      Object.fromEntries(
        waypoints
          .split('')
          .map(d => [
            d,
            ((waypoints.indexOf(d) - waypoints.indexOf(c) + 5) % 6) + 1
          ])
      )
    ])
)

type Input = ReturnType<typeof parse>

export function parse(input: string) {
  return parseCharGrid(input)[0]
}

export function partOne(input: Input) {
  let w = 'r'
  let sum = 0
  for (const c of input) {
    sum += wpMap[w][c]
    w = c
  }
  return sum
}

export function partTwo(input: Input) {
  // every input character adds 6, with the exception of character changes
  // roygbv
  // we always order it r>v>b>g>y>o (first r, than all else in reverse)
  // r doesn't contribute character changes, so we can skip it
  // if all other characters are present, the handicap is 5 - each of the 5 first adds 5 and rest 6 -> 5*1 = 5 is our handicap
  // r>v>b>g>y>o
  let handicap = 0
  for (const c of waypoints.split('').slice(1)) {
    if (input.includes(c)) {
      break
    }
    handicap++
  }

  return input.length * 6 - 5 + handicap
}
