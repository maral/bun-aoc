import range from 'lodash/range'
import { parseNumbersGrid } from '../../utils'

type Input = ReturnType<typeof parse>

const A = 'a'.charCodeAt(0)
const Z = 'z'.charCodeAt(0)

export function parse(input: string) {
  return input.split('')
}

export function partOne(input: Input) {
  let password = nextPassword(input)
  while (true) {
    if (satisfies(password)) {
      return password.join('')
    }
    password = nextPassword(password)
  }
}

export function partTwo(input: Input) {
  return partOne(partOne(input).split(''))
}

function nextPassword(password: string[]) {
  const newPassword = [...password]
  for (const i of range(password.length)) {
    const char = password[password.length - i - 1]
    if (char === 'z') {
      newPassword[password.length - i - 1] = 'a'
    } else {
      newPassword[password.length - i - 1] = String.fromCharCode(
        char.charCodeAt(0) + 1
      )
      break
    }
  }
  return newPassword
}

function satisfies(password: string[]) {
  return rule1(password) && rule2(password) && rule3(password)
}

function rule1(password: string[]) {
  for (const i of range(password.length - 2)) {
    if (
      password[i].charCodeAt(0) === password[i + 1].charCodeAt(0) - 1 &&
      password[i].charCodeAt(0) === password[i + 2].charCodeAt(0) - 2
    ) {
      return true
    }
  }
  return false
}

function rule2(password: string[]) {
  return !(
    password.includes('i') ||
    password.includes('o') ||
    password.includes('l')
  )
}

function rule3(password: string[]) {
  let pairs = 0
  for (let i = 0; i < password.length - 1; i++) {
    if (password[i] === password[i + 1]) {
      pairs++
      if (pairs === 2) {
        return true
      }
      i++
    }
  }
  return false
}
