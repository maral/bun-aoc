import { Queue } from 'js-sdsl';
import { sum } from '../../utils';

type Input = ReturnType<typeof parse>

export function parse(input: string) {
  return input.substring(1, input.length - 1).split('] [')
}

export function partOne(input: Input) {
  return sum(bfsCover(input, 3))
}

export function partTwo(input: Input) {
  return sum(bfsCover(input, Infinity))
}

function bfsCover(instructions: string[], maxDepth: number) {
  const values = new Set<number>([0])

  const queue = new Queue([[0, 1]])
  while (queue.size() > 0) {
    const [n, depth] = queue.pop()!
    for (const inst of instructions) {
      const next = process(n, inst)
      if (next < 10000 && !values.has(next)) {
        values.add(next)
        if (depth < maxDepth) {
          queue.push([next, depth + 1])
        }
      }
    }
  }
  return values
}

function process(n: number, instruction: string): number {
  const nStr = n.toString()
  if (instruction === 'oct') {
    return Number(n.toString(8))
  }
  if (instruction === 'bksp') {
    return nStr.length === 1 ? 0 : Number(nStr.substring(0, nStr.length - 1))
  }
  if (instruction.startsWith('*')) {
    return n * Number(instruction.substring(1))
  }
  if (instruction.startsWith('/')) {
    return Math.floor(n / Number(instruction.substring(1)))
  }
  if (instruction.includes('->')) {
    const [a, b] = instruction.split('->')
    return Number(nStr.replaceAll(a, b))
  }

  return n === 0 ? Number(instruction) : Number(nStr + instruction)
}
