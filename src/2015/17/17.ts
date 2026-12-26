import { Stack } from 'js-sdsl'
import { parseNumbersGrid, permutations } from '../../utils'

type Input = ReturnType<typeof parse>

export function parse(input: string) {
  return input.split('\n').map(n => Number(n))
}

const eggnogVolume = 150

export function partOne(input: Input) {
  return findWinners(input).length
}

export function partTwo(input: Input) {
  const winners = findWinners(input)
  const min = Math.min(...winners.map(w => w.length))
  return winners.filter(w => w.length === min).length
}

function findWinners(input: Input) {
  const stack = new Stack<{
    index: number
    nextIndex: number
    sum: number
    containers: number[]
  }>([{ index: -1, nextIndex: -1, sum: 0, containers: [] }])
  const winners = []

  while (!stack.empty()) {
    const current = stack.top()!
    if (current.nextIndex >= input.length - 1) {
      stack.pop()
    }
    current.nextIndex++
    const nextSum = current.sum + input[current.nextIndex]
    if (nextSum === eggnogVolume) {
      winners.push(current.containers)
    } else if (nextSum < eggnogVolume) {
      stack.push({
        index: current.nextIndex,
        nextIndex: current.nextIndex,
        sum: nextSum,
        containers: [...current.containers, current.nextIndex]
      })
    }
  }
  return winners
}
