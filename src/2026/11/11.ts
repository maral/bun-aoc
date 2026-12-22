import { parseNumbersGrid, parseRegexLines, sum } from '../../utils'

type Input = ReturnType<typeof parse>

type Instruction = {
  operation: '-' | '+'
  value: number
  condition?: Condition
}
type Condition = {
  sign: '<' | '>'
  value: number
}

export function parse(input: string) {
  return input.split('\n').map(line => {
    const terms = line.split(' ')
    return {
      operation: terms[3] as Instruction['operation'],
      value: Number(terms[3] === '+' ? terms[4] : terms[2]),
      ...(terms.length > 5
        ? {
            condition: {
              sign: terms[7] as Condition['sign'],
              value: Number(terms[8])
            }
          }
        : {})
    } satisfies Instruction
  })
}

export function partOne(input: Input) {
  let acc = 2026

  for (const instruction of input) {
    if (satisfiesCondition(acc, instruction.condition)) {
      acc = acc * (instruction.operation === '+' ? 1 : -1) + instruction.value
    }
  }
  return acc
}

export function partTwo(input: Input) {
  let accs = [[2026, 2026]]
  let i = 1
  let lastLength = 1
  for (const instruction of input.toReversed()) {
    if (instruction.condition === undefined) {
      // without condition, just apply the reverse operation
      const newAccs: number[][] = []
      accs.forEach((_, i) => {
        // - operation reverses the interval order (e.g. with 1 - acc, [[0, 1], [3, 4]] would become [[1, 0], [-2, -3]])
        // so we have to flip everything
        const index = instruction.operation === '+' ? i : accs.length - i - 1
        newAccs.push([
          applyReverseOperation(
            accs[index][instruction.operation === '+' ? 0 : 1],
            instruction
          ),
          applyReverseOperation(
            accs[index][instruction.operation === '+' ? 1 : 0],
            instruction
          )
        ])
      })
      accs = newAccs
    } else {
      // with condition
      const newUnchangedAccs: number[][] = []
      const newChangedAccs: number[][] = []
      for (const [from, to] of accs) {
        // unchanged values - those that don't satisfy condition without reverse operation application
        const [satUnchangedFrom, satUnchangedTo] = [
          satisfiesCondition(from, instruction.condition),
          satisfiesCondition(to, instruction.condition)
        ]
        if (!satUnchangedFrom || !satUnchangedTo) {
          if (satUnchangedFrom === satUnchangedTo) {
            newUnchangedAccs.push([from, to])
          } else {
            if (!satUnchangedFrom) {
              newUnchangedAccs.push([from, instruction.condition.value])
            } else {
              newUnchangedAccs.push([instruction.condition.value, to])
            }
          }
        }

        // changed values - those that satisfy condition after reverse operation application
        const [satFrom, satTo] = [
          satisfiesReverseApplication(from, instruction),
          satisfiesReverseApplication(to, instruction)
        ]
        if (satFrom || satTo) {
          if (satFrom === satTo) {
            // both satisfy, just do the operation
            newChangedAccs.push([
              applyReverseOperation(
                instruction.operation === '+' ? from : to,
                instruction
              ),
              applyReverseOperation(
                instruction.operation === '+' ? to : from,
                instruction
              )
            ])
          } else {
            // split the interval
            if (satFrom) {
              newChangedAccs.push([
                applyReverseOperation(from, instruction),
                instruction.condition.value - 1
              ])
            } else {
              newChangedAccs.push([
                instruction.condition.value + 1,
                applyReverseOperation(to, instruction)
              ])
            }
          }
        }
      }

      accs = mergeIntervalArrays(
        newUnchangedAccs,
        instruction.operation === '+'
          ? newChangedAccs
          : newChangedAccs.toReversed()
      )
    }
    lastLength = accs.length
  }

  return sum(accs.map(acc => acc[1] - acc[0] + 1))
}

export function mergeIntervalArrays(first: number[][], second: number[][]) {
  const merged: number[][] = []
  // merge the two ordered arrays
  let i = 0
  let j = 0
  let last = [-Infinity, -Infinity]
  while (i < first.length || j < second.length) {
    const next =
      (i < first.length ? first[i][0] : Infinity) <
      (j < second.length ? second[j][0] : Infinity)
        ? first[i]
        : second[j]

    if (next[0] <= last[1] + 1) {
      last[1] = Math.max(next[1], last[1])
    } else {
      last = next
      merged.push(last)
    }

    if (next === first[i]) {
      i++
    } else {
      j++
    }
  }

  return merged
}

function applyReverseOperation(acc: number, instruction: Instruction) {
  return instruction.operation === '+'
    ? acc - instruction.value
    : instruction.value - acc
}

function satisfiesCondition(acc: number, condition?: Condition) {
  if (condition === undefined) {
    return true
  }
  return satisfies(acc, condition.sign, condition.value)
}

function satisfies(acc: number, sign: Condition['sign'], value: number) {
  return sign === '<' ? acc < value : acc > value
}

function satisfiesReverseApplication(acc: number, instruction: Instruction) {
  if (instruction.condition === undefined) {
    throw new Error('Missing condition.')
  }
  if (instruction.operation === '+') {
    return satisfies(
      acc,
      instruction.condition.sign,
      instruction.value + instruction.condition.value
    )
  }
  return satisfies(
    instruction.value - instruction.condition.value,
    instruction.condition.sign,
    acc
  )
}
