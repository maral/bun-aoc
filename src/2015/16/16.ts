import { parseNumbersGrid } from '../../utils'

type Input = ReturnType<typeof parse>

export function parse(input: string) {
  return input.split('\n').map(line =>
    Object.fromEntries(
      line
        .split(': ')
        .slice(1)
        .join(': ')
        .split(', ')
        .map(item => {
          const [key, value] = item.split(': ')
          return [key, Number(value)]
        })
    )
  )
}

const needle: Record<string, number> = {
  children: 3,
  cats: 7,
  samoyeds: 2,
  pomeranians: 3,
  akitas: 0,
  vizslas: 0,
  goldfish: 5,
  trees: 3,
  cars: 2,
  perfumes: 1
}

export function partOne(input: Input) {
  return (
    input.findIndex(sue =>
      Object.entries(sue).every(
        ([k, v]) => Object.hasOwn(needle, k) && needle[k] === v
      )
    ) + 1
  )
}

export function partTwo(input: Input) {
  return (
    input.findIndex(sue =>
      Object.entries(sue).every(([k, v]) => {
        if (['cats', 'trees'].includes(k)) {
          return needle[k] < v
        }
        if (['pomeranians', 'goldfish'].includes(k)) {
          return needle[k] > v
        }
        return needle[k] === v
      })
    ) + 1
  )
}
