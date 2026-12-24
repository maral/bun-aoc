import { PriorityQueue, Queue } from 'js-sdsl'
import range from 'lodash/range'
import {
  at,
  Coord,
  coordsEqual,
  DirectionName,
  get2DKey,
  get4Directions,
  getDirectionNames,
  parseCharGrid,
  step
} from '../../utils'

type Input = ReturnType<typeof parse>

const doors = getDirectionNames()

type DoorToDoor = `${DirectionName}${DirectionName}`

type BasicRoom = {
  name: string
  recursive: string[][]
  mundane: string[][]
}

type Room = BasicRoom & {
  distances: Map<DoorToDoor, number>
}

export function parse(input: string) {
  return input.split('\n\n\n').map(room => {
    const [name, recursive, mundane] = room.split('\n\n')
    return {
      name: name.substring(6, 7),
      recursive: parseCharGrid(recursive),
      mundane: parseCharGrid(mundane)
    } satisfies BasicRoom
  })
}

export function partOne(input: Input) {
  let roomMap = new Map<string, Room>()
  for (const room of input) {
    roomMap.set(room.name, { ...room, distances: getMundaneDistances(room) })
  }

  for (const i of range(9)) {
    const nextRoomMap = new Map<string, Room>()
    for (const room of roomMap.values()) {
      const distances = getRecursiveDistances(roomMap, room)
      nextRoomMap.set(room.name, { ...room, distances })
    }
    roomMap = nextRoomMap
  }
  return roomMap.get('T')!.distances.get('<>')
}

export function partTwo(input: Input) {}

function getMundaneDistances(room: BasicRoom) {
  const size = room.mundane.length
  const distances = new Map<DoorToDoor, number>()
  for (const door1 of doors) {
    for (const door2 of doors) {
      if (door1 < door2) {
        const distance = getMundaneDistance(
          room.mundane,
          getDoorCoord(size, door1),
          getDoorCoord(size, door2)
        )
        distances.set(`${door1}${door2}`, distance)
        distances.set(`${door2}${door1}`, distance)
      }
    }
  }
  return distances
}

function getMundaneDistance(map: string[][], start: Coord, end: Coord) {
  // BFS
  const queue = new Queue<[Coord, number]>([[start, 0] as [Coord, number]])
  const visited = new Set<number>([get2DKey(start)])

  while (!queue.empty()) {
    const current = queue.pop()!

    for (const d of get4Directions()) {
      const next = step(current[0], d)
      if (visited.has(get2DKey(next))) {
        continue
      }
      if (coordsEqual(end, next)) {
        return current[1] + 1
      }
      if (at(map, next) === '.') {
        queue.push([next, current[1] + 1])
        visited.add(get2DKey(next))
      }
    }
  }
  return Infinity
}

function getRecursiveDistances(roomMap: Map<string, Room>, room: Room) {
  const side = room.recursive.length
  const edges = new Map<string, Map<string, number>>()
  function connect(a: string, b: string, weight: number) {
    edges.set(a, (edges.get(a) ?? new Map<string, number>()).set(b, weight))
    edges.set(b, (edges.get(b) ?? new Map<string, number>()).set(a, weight))
  }
  buildEdges(roomMap, room, connect)

  const distances = new Map<DoorToDoor, number>()
  for (const door1 of doors) {
    for (const door2 of doors) {
      if (door1 < door2) {
        const distance = dijkstraDistance(
          edges,
          getDoorVertex(side, door1),
          getDoorVertex(side, door2)
        )
        distances.set(`${door1}${door2}`, distance)
        distances.set(`${door2}${door1}`, distance)
      }
    }
  }
  return distances
}

function dijkstraDistance(
  edges: Map<string, Map<string, number>>,
  from: string,
  to: string
) {
  const heap = new PriorityQueue(
    [{ vertex: from, distance: 0 }],
    (a, b) => a.distance - b.distance
  )
  const visited = new Set<string>()

  while (!heap.empty()) {
    const current = heap.pop()!
    for (const [neighbor, weight] of edges.get(current.vertex)?.entries() ??
      []) {
      if (neighbor === to) {
        return current.distance + weight
      }
      if (!visited.has(neighbor)) {
        heap.push({ vertex: neighbor, distance: current.distance + weight })
        visited.add(neighbor)
      }
    }
  }
  return Infinity
}

// Unused now, but it was important to find out that each recursive room only has doors at the centers as well, same
// like the mundane rooms. I also used it for visualization in GraphViz.
function getRecursiveDistancesFloydWarshall(
  roomMap: Map<string, Room>,
  room: Room
) {
  // Floyd–Warshall algorithm
  const side = room.recursive.length
  log('strict graph G {')
  const vertices = getVertices(room.recursive)

  vertices.forEach(v => log(`"${v}" [style=filled fillcolor=red]`))

  const vertexIndexMap = new Map<string, number>()
  vertices.forEach((v, i) => vertexIndexMap.set(v, i))

  const dist = vertices.map(v1 =>
    vertices.map(v2 => (v1 === v2 ? 0 : Infinity))
  )

  function connect(a: string, b: string, weight: number) {
    dist[vertexIndexMap.get(a)!][vertexIndexMap.get(b)!] = weight
    dist[vertexIndexMap.get(b)!][vertexIndexMap.get(a)!] = weight
    log(
      `"${a}" -- "${b}" [label="${weight === Infinity ? 'X' : weight}"${weight === Infinity ? ' style="dotted"' : ''}]`
    )
  }

  function vIndex(x: number, y: number, door: DirectionName) {
    return vertexIndexMap.get(vKey(x, y, door))!
  }

  buildEdges(roomMap, room, connect)

  log('}')

  for (const k of range(vertices.length)) {
    for (const i of range(vertices.length)) {
      for (const j of range(vertices.length)) {
        if (dist[i][j] > dist[i][k] + dist[k][j]) {
          dist[i][j] = dist[i][k] + dist[k][j]
        }
      }
    }
  }

  function reportDistance(
    x1: number,
    y1: number,
    d1: DirectionName,
    x2: number,
    y2: number,
    d2: DirectionName
  ) {
    const distance = dist[vIndex(x1, y1, d1)][vIndex(x2, y2, d2)]
    if (distance < Infinity) {
      console.log(`${x1},${y1} to ${x2},${y2}: ${distance}`)
    }
  }

  for (const [i, _] of room.recursive.entries()) {
    for (const [j, _] of room.recursive.entries()) {
      reportDistance(0, i, '<', side - 1, j, '>')
      reportDistance(0, i, '<', j, 0, '^')
      reportDistance(0, i, '<', j, side - 1, 'v')
      reportDistance(side - 1, i, '>', j, 0, '^')
      reportDistance(side - 1, i, '>', j, side - 1, 'v')
      reportDistance(i, 0, '^', j, side - 1, 'v')
    }
  }
}

const DEBUG = false

function log(line: string) {
  if (DEBUG) {
    console.log(line)
  }
}

function getVertices(map: string[][]) {
  return map.flatMap((line, y) =>
    line.flatMap((_, x) =>
      doors
        .map(door =>
          door === '<' ||
          door === '^' ||
          (y === map.length - 1 && door === 'v') ||
          (x === line.length - 1 && door === '>')
            ? vKey(x, y, door)
            : undefined
        )
        .filter(key => key !== undefined)
    )
  )
}

function buildEdges(
  roomMap: Map<string, Room>,
  room: Room,
  connect: (a: string, b: string, weight: number) => void
) {
  for (const [y, line] of room.recursive.entries()) {
    for (const [x, char] of line.entries()) {
      const roomDistances = roomMap.get(char)!.distances
      const lastX = x === line.length - 1
      const lastY = y === room.recursive.length - 1
      const right = lastX ? vKey(x, y, '>') : vKey(x + 1, y, '<')
      const rExtra = lastX ? 0 : 1
      const bottom = lastY ? vKey(x, y, 'v') : vKey(x, y + 1, '^')
      const bExtra = lastY ? 0 : 1
      connect(vKey(x, y, '<'), vKey(x, y, '^'), roomDistances.get('<^')!)
      connect(vKey(x, y, '<'), right, roomDistances.get('<>')! + rExtra)
      connect(vKey(x, y, '<'), bottom, roomDistances.get('<v')! + bExtra)
      connect(vKey(x, y, '^'), right, roomDistances.get('^>')! + rExtra)
      connect(vKey(x, y, '^'), bottom, roomDistances.get('^v')! + bExtra)
      connect(right, bottom, roomDistances.get('>v')! + rExtra + bExtra)
    }
  }
}

function getDoorCoord(size: number, door: DirectionName): Coord {
  return [
    door === '<' ? 0 : door === '>' ? size - 1 : (size - 1) / 2,
    door === '^' ? 0 : door === 'v' ? size - 1 : (size - 1) / 2
  ]
}

function getDoorVertex(side: number, door: DirectionName) {
  const half = (side - 1) / 2
  switch (door) {
    case '<':
      return vKey(0, half, door)
    case '>':
      return vKey(side - 1, half, door)
    case '^':
      return vKey(half, 0, door)
    case 'v':
    default:
      return vKey(half, side - 1, door)
  }
}

function vKey(x: number, y: number, door: DirectionName) {
  return `${x},${y}|${door}`
}
