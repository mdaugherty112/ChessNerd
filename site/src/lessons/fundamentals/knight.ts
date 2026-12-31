import type { SectionLesson } from '../lesson'

export const knight: SectionLesson = {
  title: 'Knight',
  sections: [
    {
      title: 'L-shaped movement',
      startingFen: '7k/8/8/8/3N4/8/8/K7 w - - 0 1',
      steps: [{
        uci: 'd4f5',
        explanations: [
          {
            title: 'Two squares and one square',
            text: 'A knight moves two squares along a rank or file, then one square at a right angle. The eight green destinations are possible from d4. The L-shaped arrows show the shape of a jump directly to each landing square.',
            annotations: {
              squares: { b3: 'green', b5: 'green', c2: 'green', c6: 'green', e2: 'green', e6: 'green', f3: 'green', f5: 'green' },
              arrows: [
                { from: 'd4', to: 'b5', color: 'green', shape: 'knight' },
                { from: 'd4', to: 'e6', color: 'green', shape: 'knight' },
              ],
            },
          },
          {
            title: 'Try the L shape',
            text: 'A straight or diagonal step to a nearby square is illegal. Watch the knight move two files right and one rank up to f5.',
            annotations: { squares: { f5: 'green' }, arrows: [{ from: 'd4', to: 'f5', color: 'green', shape: 'knight' }] },
          },
        ],
      }],
      conclusion: 'The knight has landed on f5, a square of the opposite color.',
    },
    {
      title: 'Jumping over pieces',
      startingFen: '7k/8/8/8/8/8/PPP5/1N5K w - - 0 1',
      steps: [{
        uci: 'b1c3',
        explanations: [
          {
            title: 'No open path needed',
            text: 'The knight can jump over friendly or opposing pieces. The pawns on the second rank do not block the knight on b1.',
            annotations: { squares: { a3: 'green', c3: 'green' }, arrows: [{ from: 'b1', to: 'a3', color: 'green', shape: 'knight' }, { from: 'b1', to: 'c3', color: 'green', shape: 'knight' }] },
          },
        ],
      }],
      conclusion: 'The knight jumped to c3. Only its destination needs to be empty or occupied by an opponent.',
    },
    {
      title: 'Capturing',
      startingFen: '7k/8/5p2/2P5/4N3/8/8/K7 w - - 0 1',
      steps: [{
        uci: 'e4f6',
        explanations: [
          {
            title: 'Capture on the landing square',
            text: 'The knight attacks the opposing pawn on f6 in an L shape. The friendly pawn on c5 is also an L-shaped destination, but a knight cannot capture its own piece.',
            annotations: { squares: { f6: 'red' }, arrows: [{ from: 'e4', to: 'f6', color: 'red', shape: 'knight' }] },
          },
        ],
      }],
      conclusion: 'The black pawn has been removed and the knight occupies f6.',
    },
    {
      title: 'Edges and corners',
      startingFen: '7k/8/8/8/8/N7/8/7K w - - 0 1',
      steps: [{
        uci: 'a3c4',
        explanations: [
          {
            title: 'Fewer choices at the edge',
            text: 'The board edge limits the knight on a3 to four squares. A knight in a corner has only two destinations. Every knight move changes square color.',
            annotations: {
              squares: { b1: 'green', b5: 'green', c2: 'green', c4: 'green' },
              arrows: [
                { from: 'a3', to: 'b1', color: 'green', shape: 'knight' },
                { from: 'a3', to: 'b5', color: 'green', shape: 'knight' },
                { from: 'a3', to: 'c2', color: 'green', shape: 'knight' },
                { from: 'a3', to: 'c4', color: 'green', shape: 'knight' },
              ],
            },
          },
        ],
      }],
      conclusion: 'Moving toward the center gives the knight more possible destinations.',
    },
  ],
  exercises: [
    {
      startingFen: '7k/8/8/4N3/8/8/8/K7 w - - 0 1',
      objective: 'Move the knight from e5 two files sideways and one rank upward.',
      acceptedMoves: ['e5c6', 'e5g6'],
      hint: 'Both c6 and g6 form the requested L shape.',
      annotations: { squares: { c6: 'green', g6: 'green' }, arrows: [{ from: 'e5', to: 'c6', color: 'green', shape: 'knight' }, { from: 'e5', to: 'g6', color: 'green', shape: 'knight' }] },
      success: 'Both destinations are two files away and one rank higher.',
    },
    {
      startingFen: '7k/8/8/8/8/8/5PPP/6NK w - - 0 1',
      objective: 'Jump over the pawn row with the knight on g1 to rank 3.',
      acceptedMoves: ['g1f3', 'g1h3'],
      hint: 'Try f3 or h3. Both jumps land on rank 3.',
      annotations: { squares: { f3: 'green', h3: 'green' }, arrows: [{ from: 'g1', to: 'f3', color: 'green', shape: 'knight' }, { from: 'g1', to: 'h3', color: 'green', shape: 'knight' }] },
      success: 'A knight can jump to an empty landing square even when nearby squares are occupied.',
    },
    {
      startingFen: '7k/8/1p3p2/3N4/8/8/8/K7 w - - 0 1',
      objective: 'Capture either opposing pawn with the knight on d5.',
      acceptedMoves: ['d5b6', 'd5f6'],
      hint: 'Both pawns are an L shape away.',
      annotations: { squares: { b6: 'red', f6: 'red' }, arrows: [{ from: 'd5', to: 'b6', color: 'red', shape: 'knight' }, { from: 'd5', to: 'f6', color: 'red', shape: 'knight' }] },
      success: 'The knight captures only the piece on its destination.',
    },
    {
      startingFen: 'kn6/3p4/8/8/8/8/8/7K b - - 0 1',
      objective: 'Move Black’s knight from b8 to any square on the sixth rank.',
      acceptedMoves: ['b8a6', 'b8c6'],
      hint: 'The legal sixth-rank landings are a6 and c6.',
      annotations: { squares: { a6: 'green', c6: 'green' }, arrows: [{ from: 'b8', to: 'a6', color: 'green', shape: 'knight' }, { from: 'b8', to: 'c6', color: 'green', shape: 'knight' }] },
      success: 'The knight moves in the same L shape for either color and cannot land on a friendly piece.',
    },
    {
      startingFen: '7k/8/8/8/8/8/8/N6K w - - 0 1',
      objective: 'Move the corner knight to either legal destination.',
      acceptedMoves: ['a1b3', 'a1c2'],
      hint: 'A corner knight can reach b3 or c2.',
      annotations: { squares: { b3: 'green', c2: 'green' }, arrows: [{ from: 'a1', to: 'b3', color: 'green', shape: 'knight' }, { from: 'a1', to: 'c2', color: 'green', shape: 'knight' }] },
      success: 'From a corner, only two L-shaped destinations stay on the board.',
    },
  ],
}
