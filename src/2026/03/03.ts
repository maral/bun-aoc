import { parseCharGrid, parseNumbersGrid } from '../../utils'

type Input = ReturnType<typeof parse>

export function parse(input: string) {
  return parseCharGrid(input)
}

export function partOne(input: Input) {
  let squares = 0
  for (const [y, row] of input.entries()) {
    for (const [x, char] of row.entries()) {
      if (char === '#') {
        for (let i = 1; i + y < input.length; i++) {
          if (
            input[y + i][x] === '#' &&
            input[y][x + i] === '#' &&
            input[y + i][x + i] === '#'
          ) {
            squares++
          }
        }
      }
    }
  }
  return squares
}

export function partTwo(input: Input) {
  let squares = 0
  for (const [y, row] of input.entries()) {
    for (const [x, char] of row.entries()) {
      if (char === '#') {
        for (let i = 1; i + y < input.length; i++) {
          for (let j = 0; x - j >= 0 && y + i + j < input.length; j++) {
            if (
              input[y + i][x - j] === '#' &&
              input[y + j][x + i] === '#' &&
              input[y + i + j][x + i - j] === '#'
            ) {
              squares++
            }
          }
        }
      }
    }
  }
  return squares
}
