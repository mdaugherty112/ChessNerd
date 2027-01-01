import { Chess } from 'chess.js'
import { expect, test } from 'vitest'
import { type Piece, type Square } from '../chess/rules'
import { compareMemory, curatedCounts, curatedMemoryPositions, layoutSignature, memoryPosition, palette, placePiece, randomMemoryLayout, removePiece } from './memory'
import { decodeVision, emptyVision, finishVision, recordMemory, updateVision } from './progress'

test('random layouts respect piece count, material, square uniqueness and pawn rank', () => {
  for (let count = 2; count <= 32; count++) {
    const layout = randomMemoryLayout(count)
    expect(layout.size).toBe(count)
    for (const color of ['w','b']) {
      expect([...layout.values()].filter(piece => piece.color === color && piece.type === 'k')).toHaveLength(1)
      expect([...layout.values()].filter(piece => piece.color === color && piece.type === 'p').length).toBeLessThanOrEqual(8)
    }
    for (const [square,piece] of layout) if (piece.type === 'p') expect(['1','8']).not.toContain(square[1])
    expect(new Set(layout.keys()).size).toBe(count)
  }
  const first = memoryPosition('random', 4, undefined, () => .5)
  expect(layoutSignature(memoryPosition('random', 4, first.layout, () => .5).layout)).not.toBe(layoutSignature(first.layout))
  expect(palette).toHaveLength(12)
  expect(new Set(palette.map(piece => piece.color + piece.type)).size).toBe(12)
})

test('curated layouts are validated positions and a different example is available for each count', () => {
  for (const item of curatedMemoryPositions) {
    const chess = new Chess(item.fen)
    const prior = chess.board().flat().find(piece => piece?.type === 'k' && piece.color !== chess.turn())!
    expect(chess.isAttacked(prior.square, chess.turn()), item.name).toBe(false)
    expect(chess.board().flat().filter(Boolean).length).toBe(item.count)
  }
  for (const count of curatedCounts) {
    const first = memoryPosition('curated', count)
    const next = memoryPosition('curated', count, first.layout)
    expect(first.layout.size).toBe(count)
    expect(next.layout.size).toBe(count)
    expect(layoutSignature(next.layout)).not.toBe(layoutSignature(first.layout))
  }
})

test('editor permits arbitrary arrangements and compares exact piece type and color only after submission', () => {
  const original = new Map<Square, Piece>([['e1',{ color: 'w',type: 'k' }],['d4',{ color: 'w',type: 'p' }],['a8',{color:'b',type:'r'}],['h8',{color:'b',type:'k'}]])
  let placed = placePiece(new Map(), {color:'w',type:'k'},'e1')
  placed = placePiece(placed,{color:'b',type:'p'},'d4')
  placed = placePiece(placed,{color:'w',type:'q'},'a1')
  placed = placePiece(placed,{color:'b',type:'k'},'g8')
  placed = placePiece(placed,placed.get('g8')!,'h8','g8')
  expect(placed.has('g8')).toBe(false)
  const result = compareMemory(original,placed)
  expect(result).toMatchObject({ correct: 2, incorrect: 2, missing: 1, accuracy: .4 })
  expect(result.reconstructed.squares).toEqual({e1:'green',d4:'red',a8:'yellow',h8:'green',a1:'red'})
  expect(result.original.squares).toEqual({e1:'green',d4:'yellow',a8:'yellow',h8:'green',a1:'red'})
  expect(removePiece(placed,'a1').has('a1')).toBe(false)
  expect(compareMemory(original,original).accuracy).toBe(1)
  expect(compareMemory(original,new Map()).accuracy).toBe(0)
})

test('memory statistics migrate older vision records and preserve other activity data', () => {
  const key = 'random/4/30/White/labels'
  let progress = decodeVision({version:1,activities:{}})
  expect(progress.memory).toEqual({})
  progress = recordMemory(progress,key,{accuracy:.5,ms:5000,correct:2,incorrect:1,missing:1})
  progress = updateVision(progress,'vision-coordinates/Select coordinate',{correct:true,first:true,ms:100,missed:[]})
  progress = finishVision(progress,'vision-coordinates/Select coordinate',1,100)
  progress = recordMemory(progress,key,{accuracy:1,ms:6000,correct:4,incorrect:0,missing:0})
  expect(progress.memory[key]).toMatchObject({ attempts:2, bestAccuracy:1, bestMs:6000, perfect:1, totalAccuracy:1.5 })
  expect(progress.activities['vision-coordinates/Select coordinate'].attempts).toBe(1)
  expect(decodeVision(JSON.parse(JSON.stringify(progress)))).toEqual(progress)
  expect(decodeVision({ ...emptyVision(), memory: { [key]: { attempts:-1 } } }).memory).toEqual({})
})
