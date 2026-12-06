import { parseNumbersGrid, sum } from '../../utils'

type Input = ReturnType<typeof parse>

export function parse(input: string) {
  return JSON.parse(input)
}

export function partOne(input: Input) {
  return sumJson(input)
}

export function partTwo(input: Input) {
  return sumJson(input, true)
}

function sumJson(json: object, ignoreRed = false): number {
  if (typeof json === 'number') {
    return json
  }
  if (typeof json === 'string') {
    return 0
  }
  if (Array.isArray(json)) {
    return sum(json.map(x => sumJson(x, ignoreRed)))
  }
  if (ignoreRed && Object.values(json).includes('red')) {
    return 0
  }
  return sum(Object.values(json).map(x => sumJson(x, ignoreRed)))
}
