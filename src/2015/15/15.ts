import range from 'lodash/range';
import { product, sum } from '../../utils';

type Input = ReturnType<typeof parse>

export function parse(input: string) {
  return input.split('\n').map(line => {
    return line.split(',').map(ing => {
      const parts = ing.split(' ')
      return Number(parts[parts.length - 1])
    })
  })
}

export function partOne(input: Input) {
  return getBestCookieScore(input)
}

export function partTwo(input: Input) {
  return getBestCookieScore(input, 500)
}

function getBestCookieScore(input: Input, caloriesRequired = 0) {
  let maxScore = 0
  for (const i1 of range(0, 101)) {
    for (const i2 of range(0, 101 - i1)) {
      for (const i3 of range(0, 101 - i1 - i2)) {
        const i4 = 100 - i1 - i2 - i3
        maxScore = Math.max(
          maxScore,
          getScore(input, [i1, i2, i3, i4], caloriesRequired)
        )
      }
    }
  }
  return maxScore
}

function getScore(input: Input, quantities: number[], caloriesRequired = 0) {
  return caloriesRequired === 0 ||
    sum(quantities.map((q, j) => q * input[j][4])) === caloriesRequired
    ? product(
        range(4).map(i =>
          Math.max(0, sum(quantities.map((q, j) => q * input[j][i])))
        )
      )
    : 0
}
