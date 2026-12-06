import { Queue } from 'js-sdsl'
import { Coord, parseNumbersGrid } from '../../utils'
import range from 'lodash/range'

type Input = ReturnType<typeof parse>

type Graph = Map<number, Set<number>>
type Orientation = {
  graph: Graph
  topLeftCorner: number
  topRightCorner: number
  side: number
}

export function parse(input: string) {
  const graph = new Map<number, Set<number>>()
  for (const [from, to] of input.split('\n').map(line => line.split('-'))) {
    const f = Number(from)
    to.split(',')
      .map(n => Number(n))
      .forEach(n => {
        graph.set(f, (graph.get(f) ?? new Set()).add(n))
        graph.set(n, (graph.get(n) ?? new Set()).add(f))
      })
  }
  const corners = graph
    .entries()
    .filter(([_, v]) => v.size === 2)
    .map(([n, _]) => n)
    .toArray()
  return { graph, corners }
}

export function partOne({ graph, corners }: Input) {
  const paths = range(3)
    .map(n => findShortestPath(graph, corners[0], corners[n + 1]))
    .sort((a, b) => a.length - b.length)

  const oppositeSidePath = findShortestPath(graph, paths[1][0], paths[2][0])
  return midpoint(
    findShortestPath(graph, midpoint(paths[0]), midpoint(oppositeSidePath))
  )
}

const givenDefault = '1,47,30;2,29,59;3,56,35'

export function partTwo(input: Input, givenString = givenDefault, goal = 2026) {
  const given: [number, [number, number]][] = givenString.split(';').map(l => {
    const [id, x, y] = l.split(',')
    return [Number(id), [Number(x), Number(y)]]
  })

  for (const orientation of getOrientations(input)) {
    const offsets = given.map(([point, realCoord]) => {
      const coord = getLightCoord(orientation, point)
      return [realCoord[0] - coord[0], realCoord[1] - coord[1]]
    })

    const offset = offsets[0]
    if (offsets.every(o => o[0] === offset[0] && o[1] === offset[1])) {
      const x = getLightCoord(orientation, goal)
      return `${offset[0] + x[0]},${offset[1] + x[1]}`
    }
  }
}

function getOrientations({ graph, corners }: Input): Orientation[] {
  const diagonal = new Map<number, number>()
  const paths = range(3)
    .map(n => findShortestPath(graph, corners[0], corners[n + 1]))
    .sort((a, b) => a.length - b.length)
  diagonal.set(corners[0], paths[2][0])
  diagonal.set(paths[2][0], corners[0])
  diagonal.set(paths[0][0], paths[1][0])
  diagonal.set(paths[1][0], paths[0][0])

  return range(4).flatMap(i =>
    range(4)
      .filter(j => i !== j && corners[j] !== diagonal.get(corners[i]))
      .map(j => ({
        graph,
        topLeftCorner: corners[i],
        topRightCorner: corners[j],
        side: paths[0].length - 1
      }))
  )
}

function getLightCoord(
  { graph, topLeftCorner, topRightCorner, side }: Orientation,
  C: number
): Coord {
  // top left corner = A
  // top right corner = B
  const d_A = distance(graph, topLeftCorner, C)
  const d_B = distance(graph, topRightCorner, C)
  return [(side + d_A - d_B) / 2, (d_A + d_B - side) / 2]
}

function midpoint(path: number[]) {
  return path[(path.length - 1) / 2]
}

function distance(graph: Graph, from: number, to: number) {
  return findShortestPath(graph, from, to).length - 1
}

function findShortestPath(graph: Graph, from: number, to: number) {
  // vertice -> vertice we came from
  const vertices = new Map<number, number>([[from, from]])
  const q = new Queue([from])

  while (!vertices.has(to)) {
    const current = q.pop()!
    for (const v of graph.get(current)!) {
      if (vertices.has(v)) {
        continue
      }
      vertices.set(v, current)
      q.push(v)
    }
  }

  const path = [to]
  let current = to
  while (current !== from) {
    const next = vertices.get(current)!
    path.push(next)
    current = next
  }
  return path
}
