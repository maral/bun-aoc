import range from 'lodash/range'
import { parseRegexLines, permutations, sum } from '../../utils'

type Input = ReturnType<typeof parse>

export function parse(input: string) {
  const lines = parseRegexLines(
    /(\w+) would (gain|lose) (\d+) happiness units by sitting next to (\w+)./,
    input
  )
  const seatingMap = new Map<string, Map<string, number>>()
  for (const [first, sign, value, second] of lines) {
    seatingMap.set(
      first,
      (seatingMap.get(first) ?? new Map()).set(
        second,
        Number(value) * (sign === 'lose' ? -1 : 1)
      )
    )
  }
  return seatingMap
}

export function partOne(input: Input) {
  let max = -Infinity
  for (const permutation of permutations(input.keys().toArray())) {
    max = Math.max(
      max,
      sum(
        range(permutation.length).map(
          i =>
            input
              .get(permutation[i])!
              .get(permutation[i > 0 ? i - 1 : permutation.length - 1])! +
            input
              .get(permutation[i])!
              .get(permutation[i < permutation.length - 1 ? i + 1 : 0])!
        )
      )
    )
  }
  return max
}

export function partTwo(input: Input) {
  const keys = input.keys().toArray()
  keys.forEach(key => {
    input.set(key, input.get(key)!.set('me', 0))
  })
  input.set('me', new Map(keys.map(k => [k, 0])))
  return partOne(input)
}
