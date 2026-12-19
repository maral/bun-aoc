import { parseNumbersGrid, parseRegexLines } from '../../utils'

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
  let accs = [2026]
  let i = 1
  for (const instruction of input.toReversed()) {
    console.log(instruction)
    const beforeOperation = accs.map(acc =>
      instruction.operation === '+'
        ? acc - instruction.value
        : instruction.value - acc
      )
      if (instruction.condition === undefined) {
        accs = beforeOperation
      } else {
        accs = Array.from(
          new Set([
            ...accs.filter(
            acc => !satisfiesCondition(acc, instruction.condition)
          ),
          ...beforeOperation.filter(acc =>
            satisfiesCondition(acc, instruction.condition)
          )
        ])
      )
    }
    console.log(`${i++}: accs length: ${accs.length}`)
    console.log(accs.sort())
  }

  console.log(accs.sort())

  return accs.length
}

function satisfiesCondition(acc: number, condition?: Condition) {
  if (condition === undefined) {
    return true
  }
  return condition.sign === '<' ? acc < condition.value : acc > condition.value
}
