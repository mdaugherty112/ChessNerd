import { play, start } from '../chess/session'
import { glossary, glossaryById, type GlossaryTerm } from '../glossary/data'
import type { Annotations } from '../components/board/InstructionalOverlay'
import { studyFen } from '../chess/studyFen'

export const formats = ['Term to definition', 'Definition to term', 'Visual recognition', 'Concept application'] as const
export type Format = typeof formats[number]
export type Question = {
  id: string
  term: GlossaryTerm
  format: Format
  prompt: string
  answer: string
  options: string[]
  fen?: string
  acceptedMoves?: string[]
  annotations?: Annotations
}
export function shuffle<T>(items: readonly T[], random = Math.random): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

// Distractors intentionally avoid overlapping concepts in each visual question.
const visual: Record<string, string[]> = {
  fork: ['pawn-chain','fianchetto','opposition'],
  pin: ['connected-rooks','pawn-majority','opposition'],
  skewer: ['doubled-pawns','center-control','bishop-pair'],
  'discovered-check': ['pin','pawn-break','fianchetto'],
  'double-check': ['opposition','pawn-chain','fianchetto'],
  battery: ['passed-pawn','opposition','fianchetto'],
  'connected-rooks': ['fork','isolated-pawn','fianchetto'],
  'bishop-pair': ['pin','pawn-majority','opposition'],
  fianchetto: ['fork','opposition','pawn-chain'],
  'outpost': ['double-check','doubled-pawns','battery'],
  'center-control': ['fork','opposition','connected-rooks'],
  'open-file': ['pawn-chain','opposition','bishop-pair'],
  'pawn-majority': ['fork','battery','fianchetto'],
  'opposition': ['fianchetto','doubled-pawns','battery'],
  'passed-pawn': ['fork','battery','bishop-pair'],
  'protected-passed-pawn': ['doubled-pawns','fork','fianchetto'],
  'isolated-pawn': ['pawn-chain','fork','fianchetto'],
  'doubled-pawns': ['connected-rooks','opposition','bishop-pair'],
  'pawn-chain': ['fork','battery','fianchetto'],
  'semi-open-file': ['pawn-chain','opposition','bishop-pair'],
  'back-rank-weakness': ['pawn-majority','fianchetto','bishop-pair'],
}
type Application = { term: string, fen: string, acceptedMoves: string[], prompt: string }
const applications: Application[] = [
  { term: 'fork', fen: studyFen('Ka1 kh8 Ne5 qe7'), acceptedMoves: ['e5g6'], prompt: 'Fork the black king and queen with the knight.' },
  { term: 'pin', fen: studyFen('Ka1 ke8 ne7 Rh1'), acceptedMoves: ['h1e1'], prompt: 'Pin the knight to the king with your rook.' },
  { term: 'battery', fen: studyFen('Kh1 kh8 Qd1 Bf1'), acceptedMoves: ['f1e2'], prompt: 'Align the bishop with the queen on the long diagonal.' },
  { term: 'connected-rooks', fen: studyFen('Kh1 kg8 Ra1 Rf2'), acceptedMoves: ['f2f1','a1a2'], prompt: 'Move either rook one square to connect the rooks along a rank.' },
  { term: 'fianchetto', fen: 'rnbqkbnr/pppppppp/8/8/8/6P1/PPPPPP1P/RNBQKBNR w KQkq - 0 1', acceptedMoves: ['f1g2'], prompt: 'Complete the kingside fianchetto.' },
  { term: 'interference', fen: studyFen('Kh1 kh8 ra8 ra2 Bb3'), acceptedMoves: ['b3a4'], prompt: 'Interpose the bishop on a4 to interrupt the black rooks’ communication.' },
  { term: 'clearance', fen: studyFen('Kh1 kh8 Re1 Be3'), acceptedMoves: ['e3d2','e3d4','e3c1','e3c5','e3b6','e3a7','e3f2','e3f4','e3g1','e3g5','e3h6'], prompt: 'Move the bishop away from the e-file to clear the rook’s line.' },
  { term: 'back-rank-weakness', fen: studyFen('Ka1 kg8 pf7 pg7 ph7 Rd1'), acceptedMoves: ['d1d8'], prompt: 'Exploit Black’s back-rank weakness with mate in one.' },
  { term: 'underpromotion', fen: studyFen('Kh1 kh8 Pa7'), acceptedMoves: ['a7a8r','a7a8b','a7a8n'], prompt: 'Promote to any piece other than a queen.' },
  { term: 'pawn-break', fen: studyFen('Kh1 kh8 Pc3 Pd4 pd5'), acceptedMoves: ['c3c4'], prompt: 'Advance the c-pawn to challenge d5.' },
  { term: 'discovered-check', fen: studyFen('Kh1 ke8 Re1 Ne4'), acceptedMoves: ['e4d6','e4f6','e4c5','e4g5','e4c3','e4g3','e4d2','e4f2'], prompt: 'Move the knight to uncover check from the rook.' },
  { term: 'double-check', fen: studyFen('Kh1 ke8 Re1 Be2'), acceptedMoves: ['e2b5','e2h5'], prompt: 'Move the bishop to give double check.' },
]
const names = (ids: string[]) => ids.map(id => glossaryById.get(id)!.name)
export function createQuestions(category: string, format: Format | 'Mixed', selected?: Set<string>): Question[] {
  const terms = glossary.filter(term => (!category || term.category === category) && (!selected || selected.has(term.id)))
  const questions: Question[] = []
  for (const term of terms) {
    const alternate = shuffle(glossary.filter(other => other.id !== term.id)).slice(0, 3)
    if (format === 'Mixed' || format === 'Term to definition') questions.push({
      id: term.id + '-definition', term, format: 'Term to definition', prompt: term.name,
      answer: term.definition, options: shuffle([term.definition, ...alternate.map(other => other.definition)]),
    })
    if (format === 'Mixed' || format === 'Definition to term') questions.push({
      id: term.id + '-term', term, format: 'Definition to term', prompt: term.definition,
      answer: term.name, options: shuffle([term.name, ...alternate.map(other => other.name)]),
    })
    if ((format === 'Mixed' || format === 'Visual recognition') && visual[term.id]) {
      const demo = term.demos[0]
      const session = demo.moves.reduce(play, start(demo.fen))
      questions.push({ id: term.id + '-visual', term, format: 'Visual recognition',
        prompt: 'Which concept is illustrated by this position?', answer: term.name,
        fen: session.position.fen, annotations: demo.moves.length ? demo.after : demo.before, options: shuffle([term.name, ...names(visual[term.id])]) })
    }
    if (format === 'Mixed' || format === 'Concept application') for (const app of applications.filter(app => app.term === term.id)) {
      questions.push({ id: term.id + '-move', term, format: 'Concept application', prompt: app.prompt,
        fen: app.fen, acceptedMoves: app.acceptedMoves, answer: app.acceptedMoves.join(' or '), options: [] })
    }
  }
  return shuffle(questions)
}
