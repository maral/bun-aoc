import range from 'lodash/range'
import {
  at,
  cloneMap,
  get8Directions,
  outOfBounds,
  parseCharGrid,
  parseNumbersGrid,
  step,
  sum
} from '../../utils'

type Input = ReturnType<typeof parse>

export function parse(input: string) {
  return parseCharGrid(input)
}

export function partOne(input: Input) {
  return conwaysLights(input)
}

export function partTwo(input: Input) {
  return conwaysLights(input, true)
}

function conwaysLights(input: Input, cornersFixed = false) {
  const alwaysOn = cornersFixed
    ? [
        [0, 0],
        [input[0].length - 1, 0],
        [0, input.length - 1],
        [input[0].length - 1, input.length - 1]
      ]
    : []
  let state = input
  alwaysOn.forEach(c => (state[c[1]][c[0]] = '#'))
  for (const _ of range(100)) {
    const nextState = cloneMap(state)
    for (const y of range(state.length)) {
      for (const x of range(state[y].length)) {
        const lightsAround = get8Directions()
          .map(d => step([x, y], d))
          .filter(p => !outOfBounds(state, p) && at(state, p) === '#').length
        nextState[y][x] =
          (at(state, [x, y]) === '#' && lightsAround === 2) ||
          lightsAround === 3
            ? '#'
            : '.'
      }
    }
    state = nextState
    alwaysOn.forEach(c => (state[c[1]][c[0]] = '#'))
  }
  return sum(state.map(line => line.filter(c => c === '#').length))
}
