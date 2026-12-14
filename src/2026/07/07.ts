import { Queue } from 'js-sdsl'
import {
  addCoords,
  Coord,
  coordsEqual,
  divideCoords,
  multiplyCoords,
  parseRegexLine,
  subtractCoords
} from '../../utils'

const DEBUG = false

function log(line: string) {
  if (DEBUG) {
    console.log(line)
  }
}

type Input = ReturnType<typeof parse>

type Line = { subject: string } & (
  | {
      type: 'at'
      position: Coord
    }
  | {
      type: 'from'
      reference: string
      offset: Coord
    }
  | {
      type: 'between'
      sides: [string, string]
    }
)

const atRegex = /(\w+) is at +?(\d+),+?(\d+)/
const fromRegex = /(\w+) is \+?(-?\d+),\+?(-?\d+) from (\w+)/
const betweenRegex = /(\w+) is between (\w+) and (\w+)/

export function parse(input: string) {
  const graph = new Map<string, Map<string, Line>>()
  const lines: Line[] = []
  input.split('\n').forEach(l => {
    if (atRegex.test(l)) {
      const [subject, x, y] = parseRegexLine(atRegex, l)
      const line: Line = {
        type: 'at',
        subject,
        position: [Number(x), Number(y)]
      }
      addLine(graph, subject, `XX${subject}`, line)
      lines.push(line)
    } else if (fromRegex.test(l)) {
      const [subject, x, y, reference] = parseRegexLine(fromRegex, l)
      const line: Line = {
        type: 'from',
        subject,
        offset: [Number(x), Number(y)],
        reference
      }
      addLine(graph, subject, reference, line)
      addLine(graph, reference, subject, line)
      lines.push(line)
    } else if (betweenRegex.test(l)) {
      const [subject, first, second] = parseRegexLine(betweenRegex, l)
      const line: Line = {
        type: 'between',
        subject,
        sides: [first, second].sort() as [string, string]
      }
      addLine(graph, subject, first, line)
      addLine(graph, subject, second, line)
      addLine(graph, first, second, line)
      lines.push(line)
    } else {
      throw new Error(`Unknown line: '${l}'`)
    }
  })
  const extraLines: Line[] = []
  for (const line1 of lines) {
    for (const line2 of lines) {
      if (
        line1 !== line2 &&
        line1.type === 'between' &&
        line2.type === 'between'
      ) {
        if (
          line2.sides.includes(line1.sides[0]) &&
          line2.sides.includes(line1.sides[1])
        ) {
          const line: Line = {
            type: 'from',
            subject: line1.subject,
            offset: [0, 0],
            reference: line2.subject
          }
          extraLines.push(line)
          addLine(graph, line.subject, line.reference, line)
        }

        if (
          line1.subject === line2.subject &&
          line1.sides.some(point => line2.sides.includes(point))
        ) {
          const line: Line = {
            type: 'from',
            subject: line1.sides.find(point => !line2.sides.includes(point))!,
            offset: [0, 0],
            reference: line2.sides.find(point => !line1.sides.includes(point))!
          }
          extraLines.push(line)
          addLine(graph, line.subject, line.reference, line)
        }
      }
      if (line1 !== line2 && line1.type === 'from' && line2.type === 'from') {
        if (coordsEqual(line1.offset, line2.offset) || coordsEqual(line1.offset, multiplyCoords(line2.offset, -1))) {
          const betweens = lines.filter(l => l.type === 'between').filter(l  => ((l.sides.includes(line1.subject) || l.sides.includes(line1.reference)) && (l.sides.includes(line2.subject) || l.sides.includes(line2.reference))))
          if (betweens.length >= 2) {
            const line: Line = {
              type: 'from',
              subject: betweens.find(b => b.sides.includes(line1.subject))!.subject,
              offset: line1.offset,
              reference: betweens.find(b => b.sides.includes(line1.reference))!.subject,
            }
            extraLines.push(line)
            addLine(graph, line.subject, line.reference, line)
          } 
        }
      }
    }

  }

  lines.push(...extraLines)

  return { graph, lines }
}

function addLine(
  graph: Map<string, Map<string, Line>>,
  from: string,
  to: string,
  line: Line
) {
  graph.set(from, (graph.get(from) ?? new Map()).set(to, line))
  graph.set(to, (graph.get(to) ?? new Map()).set(from, line))
}

export function partOne(input: Input) {
  return traversal(input, 'SHOVEL')
}

export function partTwo(input: Input) {
  return traversal(input, 'X')
}

function traversal({ graph, lines }: Input, needle: string) {
  const positions = findPositions(lines)
  const queue = new Queue([needle])
  const visited = new Set<string>([needle])

  log('strict graph G {')

  while (!queue.empty()) {
    const current = queue.pop()!

    const neighbors = graph.get(current)!.entries()
    for (const [n, line] of neighbors) {
      const label =
        line.type === 'between'
          ? `mid ${line.subject}`
          : line.type === 'from' && line.subject === n
            ? line.offset.toString()
            : undefined
      log(`${current} -- ${n}${label ? ` [label="${label}"]` : ''}`)
      if (!visited.has(n)) {
        visited.add(n)
        queue.push(n)
      }
    }
  }
  for (const n of visited.values()) {
    if (n.startsWith('XX') || positions.has(n)) {
      log(`${n} [style=filled fillcolor=red]`)
    }
  }

  log('}')
  
  return positions.has(needle) ? positions.get(needle)!.join(',') : 'unknown'
}

function findPositions(lines: Line[]) {
  const ats = lines.filter(line => line.type === 'at')
  const froms = lines.filter(line => line.type === 'from')
  const betweens = lines.filter(line => line.type === 'between')

  const positions = new Map<string, Coord>()

  for (const at of ats) {
    positions.set(at.subject, at.position)
  }

  const equations = new Set([...froms, ...betweens])

  let lastSize = positions.size
  while (true) {
    for (const line of equations) {
      if (line.type === 'from') {
        if (positions.has(line.subject) || positions.has(line.reference)) {
          if (!positions.has(line.subject)) {
            positions.set(
              line.subject,
              addCoords(positions.get(line.reference)!, line.offset)
            )
          } else {
            positions.set(
              line.reference,
              addCoords(
                positions.get(line.subject)!,
                multiplyCoords(line.offset, -1)
              )
            )
          }
          equations.delete(line)
        }
      }

      if (line.type === 'between') {
        const unknown = line.sides.filter(side => !positions.has(side))
        if (positions.has(line.subject)) {
          if (unknown.length === 1) {
            const known = positions.get(
              line.sides.find(side => positions.has(side))!
            )!
            positions.set(
              unknown[0],
              subtractCoords(
                multiplyCoords(positions.get(line.subject)!, 2),
                known
              )
            )
          }
        } else if (unknown.length === 0) {
          positions.set(
            line.subject,
            divideCoords(
              addCoords(
                positions.get(line.sides[0])!,
                positions.get(line.sides[1])!
              ),
              2
            )
          )
        }
      }
    }

    if (positions.size === lastSize) {
      break
    }
    lastSize = positions.size
  }

  const unknown = new Set<string>()
  for (const eq of equations) {
    ;[eq.subject, ...(eq.type === 'between' ? eq.sides : [eq.reference])]
      .filter(point => !positions.has(point))
      .forEach(x => unknown.add(x))
  }

  return positions
}
