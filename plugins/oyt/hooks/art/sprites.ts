// Yok sprite layers. One character per pixel, dots are transparent.
import { pixels } from './pixels.ts'

export const dogs = {
  corgi: {
    name: 'Corgi',
    skill: 'Stamp of Approval',
    color: '#db792d',
    period: 1100,
    fur: '#fba349',
    shade: '#bd5d32',
    paw: '#fff4da',
    tag: '#22ce95',
    face: pixels(
      -12,
      -13,
      '392439 fba349 ffcc72 f89686 bd5d32 fff4da fffcef 9a5c42 ff9492 ff637c',
      `
.aaa................aaa.
abcca..............accba
adbbca............acbbda
addbbca..........acbbdda
adddbbca........acbbddda
aedddbaaaaaaaaaaaabdddea
aedddbccccccccccccbbddea
abeaabbbbbbfffbbbbbbaaba
.aeaabbbbbbfffbbbbbbaaa.
...bbbbbbbbffffbbbbbbb..
..abbbbbbbbffffbbbbbbba.
..abbbbbbbbbfffbbbbbbba.
..abbbbgaabbfffbgaabbba.
..abbbbaaabbfffbaaabbba.
..afffbaaaffaaafaaafffa.
..affffaahffaaafaahfffa.
..afffiiifaffafiaiffffa.
..abfffffffaaaaafffffba.
...affffffffajjffffffa..
...aabffffffajjfffffaa..
...aaaeeffffffffffeaaa..
......aaaaaaaaaaaaa.....
`,
    ),
    smile: pixels(
      -12,
      -13,
      '392439 fba349 ffcc72 f89686 bd5d32 fff4da ff9492',
      `
.aaa................aaa.
abcca..............accba
adbbca............acbbda
addbbca..........acbbdda
adddbbca........acbbddda
aedddbaaaaaaaaaaaabdddea
aedddbccccccccccccbbddea
abeaabbbbbbfffbbbbbbaaba
.aeaabbbbbbfffbbbbbbaaa.
...bbbbbbbbffffbbbbbbb..
..abbbbbbbbffffbbbbbbba.
..abbbbbbbbbfffbbbbbbba.
..abbbbbaabbfffbbaabbba.
..abbbbaaaabfffbaaaabba.
..afffbbbfffaaafffbfffa.
..afffffffffaaafffffffa.
..afffgggfaffafgagffffa.
..abfffffffaaaaafffffba.
...afffffffffffffffffa..
...aabffffffffffffffaa..
...aaaeeffffffffffeaaa..
......aaaaaaaaaaaaa.....
`,
    ),
    coat: pixels(
      -14,
      -2,
      '392439 ffcc72 fba349 bd5d32 22ce95 fff4da ffd466',
      `
...aaaaaaaaaaaaaaaa...
.abbbbbbbbbbbbbbbbbca.
.abbbbbbbbbbbbbbbbbca.
adcceeeeeeeeeeeeeeccda
adcceceeeeeeeeeeeeeffa
adccccceeeeeeeeeeefffa
adcccceecccceggefffffa
adcccccccccceggefffffa
adccffffffffffffffffff
.aadffffffffffffffffff
.aaddddddddddddddddaa.
...aaaaaaaaaaaaaaaa...
`,
    ),
    tail: pixels(
      -22,
      -3,
      '392439 fff4da bd5d32',
      `
..aaa.........
.abbba........
abbbbba.......
abbbbbaa......
.abbbacaaa....
.aaaaccccaaa..
.aaccccccccaaa
..aaacccccccca
....aaacccccca
......aaacccca
........aaaaaa
`,
    ),
    shot: pixels(
      -7,
      -7,
      '156760 22ce95 fffcef',
      `
...aaaaaaaaa...
.aabbbbbbbbbaa.
.aabbbbbbbbbaa.
abbbbbbbbbbccba
abbbbbbbbbcccba
abbbbbbbbcccbba
abbbbbbbcccbbba
abbccbbcccbbbba
abbccccccbbbbba
abbbccccbbbbbba
abbbbccbbbbbbba
abbbbbbbbbbbbba
.aabbbbbbbbbaa.
.aabbbbbbbbbaa.
...aaaaaaaaa...
`,
    ),
  },
  shiba: {
    name: 'Shiba',
    skill: 'Scope Guard',
    color: '#e26930',
    period: 980,
    fur: '#ed7937',
    shade: '#b23e2d',
    paw: '#ffedc7',
    tag: '#ff654b',
    face: pixels(
      -10,
      -11,
      '392439 ed7937 ffb250 f89686 ffedc7 fffcef 9a5c42 ff9492 b23e2d',
      `
.aa..............aa..
abca............acba.
adbca..........acbda.
addbaaaaaaaaaaaabdda.
addbccccccccccccbbda.
aaabbbbbbbbbbbbbbbaa.
aaabbbbbbbbbbbbbbbaa.
abbbbbbbbbbbbbbbbbbb.
abbbbeeebbbbbbbeeebba
abbbbbbbbbbbbbbbbbbba
abbbbfaabbbbbbfaabbba
abbbbaaabbbbbbaaabbba
aeeebaaaeeaaaeaaaeeea
aeeeeaageeaaaeaageeea
aeeehhheaeeaehaheeeea
abeeeeeeeaaaaaeeeeeba
.aeeeeeeeeeeeeeeeeea.
.aabeeeeeeeeeeeeeeaa.
.aaaiieeeeeeeeeeiaaa.
....aaaaaaaaaaaaa....
`,
    ),
    smile: pixels(
      -10,
      -11,
      '392439 ed7937 ffb250 f89686 ffedc7 ff9492 b23e2d',
      `
.aa..............aa..
abca............acba.
adbca..........acbda.
addbaaaaaaaaaaaabdda.
addbccccccccccccbbda.
aaabbbbbbbbbbbbbbbaa.
aaabbbbbbbbbbbbbbbaa.
abbbbbbbbbbbbbbbbbbb.
abbbbeeebbbbbbbeeebba
abbbbbbbbbbbbbbbbbbba
abbbbbaabbbbbbbaabbba
abbbbaaaabbbbbaaaabba
aeeebbbeeeaaaeeebeeea
aeeeeeeeeeaaaeeeeeeea
aeeefffeaeeaefafeeeea
abeeeeeeeaaaaaeeeeeba
.aeeeeeeeeeeeeeeeeea.
.aabeeeeeeeeeeeeeeaa.
.aaaggeeeeeeeeeegaaa.
....aaaaaaaaaaaaa....
`,
    ),
    coat: pixels(
      -14,
      -4,
      '392439 ffb250 ed7937 b23e2d ff654b ffedc7 ffd466',
      `
...aaaaaaaaaaaaaaaa...
.abbbbbbbbbbbbbbbbbca.
.abbbbbbbbbbbbbbbbbca.
adcceeeeeeeeeeeeeeccda
adcceceeeeeeeeeeeeeffa
adccccceeeeeeeeeeefffa
adcccceecccceggefffffa
adcccccccccceggefffffa
adccffffffffffffffffff
.aadffffffffffffffffff
.aaddddddddddddddddaa.
...aaaaaaaaaaaaaaaa...
`,
    ),
    tail: pixels(
      -20,
      -7,
      '392439 ffedc7 ed7937 b23e2d',
      `
...aaaaa...
.aabbbbbaa.
.aabbbbbaa.
acccccccbba
accddddcbba
accddddcbba
acccccccbba
.cccccccaa.
.cccccccaa.
...aaaaa...
`,
    ),
    shot: pixels(
      -6,
      -7,
      'fffcef ff654b',
      `
.....aa.....
...aabbaa...
.aabbbbbbaa.
abbabbbbabba
abbbaaaabbba
ababbbbbbaba
abbbaaaabbba
.abaaaaaaba.
.abaaaaaaba.
..abbbbbba..
...abbbba...
....abba....
.....aa.....
`,
    ),
  },
  husky: {
    name: 'Husky',
    skill: 'Freeze Scope',
    color: '#6595ca',
    period: 1420,
    fur: '#69779b',
    shade: '#394059',
    paw: '#fcf9ee',
    tag: '#58ceff',
    face: pixels(
      -10,
      -11,
      '392439 69779b a4bbd0 f89686 394059 fcf9ee fffcef 50d5ff ff9492 ff637c',
      `
.aa..............aa..
abca............acba.
adbca..........acbda.
addbaaaaaaaaaaaabdda.
addbccccccccccccbbda.
aaabbbbbbbbbbbbbbbaa.
aaeebbbbeebbbbbeebaa.
abbeebbbeebbbbeebbbb.
abbbeeebeebbeeebbbbba
abbbfffbbbbffffbbbbba
abbffgaabfffffgaabbba
abfffaaaffffffaaaffba
affffaaaffaaafaaafffa
affffaahffaaafaahfffa
afffiiifaffafiaiffffa
abfffffffaaaaafffffba
.affffffffajjffffffa.
.aabffffffajjfffffaa.
.aaaeeffffffffffeaaa.
....aaaaaaaaaaaaa....
`,
    ),
    smile: pixels(
      -10,
      -11,
      '392439 69779b a4bbd0 f89686 394059 fcf9ee ff9492',
      `
.aa..............aa..
abca............acba.
adbca..........acbda.
addbaaaaaaaaaaaabdda.
addbccccccccccccbbda.
aaabbbbbbbbbbbbbbbaa.
aaeebbbbeebbbbbeebaa.
abbeebbbeebbbbeebbbb.
abbbeeebeebbeeebbbbba
abbbfffbbbbffffbbbbba
abbfffaabffffffaabbba
abfffaaaafffffaaaafba
afffffffffaaafffffffa
afffffffffaaafffffffa
afffgggfaffafgagffffa
abfffffffaaaaafffffba
.afffffffffffffffffa.
.aabffffffffffffffaa.
.aaaeeffffffffffeaaa.
....aaaaaaaaaaaaa....
`,
    ),
    coat: pixels(
      -14,
      -3,
      '392439 394059 a4bbd0 69779b 58ceff fcf9ee ffd466',
      `
...aaaaaaaaaaaaaaaa...
.abbbbbbbbbccccccccda.
.abbbbbbbbbccccccccda.
abbbeeeeeeeeeeeeeeddba
abbbebeeeeeeeeeeeeeffa
abbbbbbeeeeeeeeeeefffa
abbbbbeebbbdeggefffffa
abddddddddddeggefffffa
abddffffffffffffffffff
.aabffffffffffffffffff
.aabbbbbbbbbbbbbbbbaa.
...aaaaaaaaaaaaaaaa...
`,
    ),
    tail: pixels(
      -22,
      -2,
      '392439 fcf9ee 394059',
      `
..aaa.........
.abbba........
abbbbba.......
abbbbbaaaaa...
.abbbaccccaaaa
.aaaacccccccca
.aaaccccccccca
...aaaaaccccca
.......aaaaaaa
`,
    ),
    shot: pixels(
      -9,
      -9,
      'fffcef 58ceff',
      `
.........a.........
.........a.........
.........a.........
.........a.........
....bb...a....bb...
....bbb..a...bbb...
.....bbb.a..bbb....
......bbba.bbb.....
.......bbabbb......
aaaaaaaaaaaaaaaaaaa
........babb.......
.......bbabbb......
......bbba.bbb.....
.....bbb.a..bbb....
....bbb..a...bbb...
....bb...a....bb...
.........a.........
.........a.........
.........a.........
`,
    ),
  },
  golden: {
    name: 'Golden',
    skill: 'Fetch Docs',
    color: '#d18b17',
    period: 1050,
    fur: '#ffba4e',
    shade: '#b76428',
    paw: '#ffe4a3',
    tag: '#ffb433',
    face: pixels(
      -13,
      -8,
      '392439 ffba4e ffe089 b76428 fffcef ffe4a3 9a5c42 ff9492 ff637c',
      `
.......aaaaaaaaaaaa........
......bccccccccccccbb......
..aaaabbbbbbbbbbbbbbbaaaa..
.accaabbbbbbbbbbbbbbbaacca.
abbddabbbbbbbbbbbbbbbabbdda
abbddabbbbbbbbbbbbbbbabbdda
abbddabbbbbbbbbbbbbbbabbdda
abbddabbeaabbbbbbeaababbdda
abbddabbaaabbbbbbaaababbdda
abbddabbaaaffaaafaaababbdda
abbddabbaagffaaafaagbabbdda
addddabhhhfaffafhahffadddda
addddabbffffaaaaaffffadddda
.addaabbfffffaiifffffaadda.
..aaaabbfffffaiifffffaaaa..
....aaadddddddddddddaaa....
.......aaaaaaaaaaaaa.......
`,
    ),
    smile: pixels(
      -13,
      -8,
      '392439 ffba4e ffe089 b76428 ffe4a3 ff9492',
      `
.......aaaaaaaaaaaa........
......bccccccccccccbb......
..aaaabbbbbbbbbbbbbbbaaaa..
.accaabbbbbbbbbbbbbbbaacca.
abbddabbbbbbbbbbbbbbbabbdda
abbddabbbbbbbbbbbbbbbabbdda
abbddabbbbbbbbbbbbbbbabbdda
abbddabbbaabbbbbbbaababbdda
abbddabbaaaabbbbbaaaaabbdda
abbddabbbbeeeaaaeeebbabbdda
abbddabbbbeeeaaaeeebbabbdda
addddabfffeaeeaefafeeadddda
addddabbeeeeaaaaaeeeeadddda
.addaabbeeeeeeeeeeeeeaadda.
..aaaabbeeeeeeeeeeeeeaaaa..
....aaadddddddddddddaaa....
.......aaaaaaaaaaaaa.......
`,
    ),
    coat: pixels(
      -14,
      -4,
      '392439 ffe089 ffba4e b76428 ffb433 ffe4a3 ffd466',
      `
...aaaaaaaaaaaaaaaa...
.abbbbbbbbbbbbbbbbbca.
.abbbbbbbbbbbbbbbbbca.
adcceeeeeeeeeeeeeeccda
adcceceeeeeeeeeeeeeffa
adccccceeeeeeeeeeefffa
adcccceecccceggefffffa
adcccccccccceggefffffa
adccffffffffffffffffff
.aadffffffffffffffffff
.aaddddddddddddddddaa.
...aaaaaaaaaaaaaaaa...
`,
    ),
    tail: pixels(
      -22,
      -7,
      '392439 ffe4a3 b76428',
      `
..aaa.........
.abbba........
abbbbba.......
abbbbba.......
.abbbaaaa.....
.aaaacccaa....
.aaccccccaa...
..aaccccccaaa.
...aaaccccccaa
.....aacccccca
......aaccccca
.......aaaccca
.........aaaaa
`,
    ),
    shot: pixels(
      -7,
      -6,
      'fc994b a25136 ffd466 fffcef',
      `
.aaaaaa.........
.aaaaaabbbbbbbb.
baaaaaaccccccccb
bccccccccccccccb
bccccccccccccccb
bcdddddddddccccb
bcdddddddddccccb
bccccccccccccccb
bccccccccccccccb
bccccccccccccccb
bccccccccccccccb
bccccccccccccccb
.bbbbbbbbbbbbbb.
`,
    ),
  },
  poodle: {
    name: 'Poodle',
    skill: 'Team Boost',
    color: '#e26291',
    period: 1500,
    fur: '#c48863',
    shade: '#87483d',
    paw: '#ffdfba',
    tag: '#ff6295',
    face: pixels(
      -14,
      -10,
      '392439 ff467c f2b98a ff99af c48863 87483d fffcef ffdfba 9a5c42 ff9492 ff637c',
      `
.............aa.aa...........
.....bb..bb.ccccccc..........
.....bdbbdbaccaccccaa.aa.....
.....bbbbbbeeeeeeeeeecccc....
...aabbcabbeeeeeeeeeecccaa...
..accaeeeeeeeeeeeeeeeeeacca..
.aeeffaeeeeeeeeeeeeeeeaeeffa.
.aeeffaeeeeeeeeeeeeeeeaeeffa.
.aeeffaeeeeeeeeeeeeeeeaeeffa.
.aeeffaeegaaeeeeeegaaeaeeffa.
.aaaaaahhaaaeeeeeeaaahaaaaaa.
.aeeeeahhaaahhaaahaaahaeeeea.
afeeeefahaaihhaaahaaiafeeeefa
afeeeefajjjhahhahjajcafeeeefa
affffffahhchhaaaaahhcaffffffa
affffffahhccccakkccccaffffffa
.affffaeeeeeeeakkeeeeeaffffa.
..aaaaaafffffffffffffaaaaaa..
........aaaaaaaaaaaaa........
`,
    ),
    smile: pixels(
      -14,
      -10,
      '392439 ff467c f2b98a ff99af c48863 87483d ffdfba ff9492',
      `
.............aa.aa...........
.....bb..bb.ccccccc..........
.....bdbbdbaccaccccaa.aa.....
.....bbbbbbeeeeeeeeeecccc....
...aabbcabbeeeeeeeeeecccaa...
..accaeeeeeeeeeeeeeeeeeacca..
.aeeffaeeeeeeeeeeeeeeeaeeffa.
.aeeffaeeeeeeeeeeeeeeeaeeffa.
.aeeffaeeeeeeeeeeeeeeeaeeffa.
.aeeffaeeeaaeeeeeeeaaeaeeffa.
.aaaaaaggaaaaeeeeeaaaaaaaaaa.
.aeeeeagggegggaaagggggaeeeea.
afeeeefaggcgggaaagggcafeeeefa
afeeeefahhhgaggaghahcafeeeefa
affffffaggcggaaaaaggcaffffffa
affffffaggcccccccccccaffffffa
.affffaeeeeeeeeeeeeeeeaffffa.
..aaaaaafffffffffffffaaaaaa..
........aaaaaaaaaaaaa........
`,
    ),
    coat: pixels(
      -14,
      -4,
      '392439 f2b98a c48863 87483d ff6295 ffdfba ffd466',
      `
...aaaaaaaaaaaaaaaa...
.abbbbbbbbbbbbbbbbbca.
.abbbbbbbbbbbbbbbbbca.
adcceeeeeeeeeeeeeeccda
adcceceeeeeeeeeeeeeffa
adccccceeeeeeeeeeefffa
adcccceecccceggefffffa
adcccccccccceggefffffa
adccffffffffffffffffff
.aadffffffffffffffffff
.aaddddddddddddddddaa.
...aaaaaaaaaaaaaaaa...
`,
    ),
    tail: pixels(
      -22,
      -4,
      '392439 ffdfba 87483d',
      `
..aaa.........
.abbba........
abbbbba.......
abbbbbaaa.....
.abbbaccaaaa..
.aaaaccccccaaa
.aaaccccccccca
...aaaccccccca
.....aaaacccca
........aaaaaa
`,
    ),
    shot: pixels(
      -8,
      -8,
      'ff6295 fffcef',
      `
..aaaa....aaaa..
..aaaa....aaaa..
aabbbbaaaaaaaaaa
aabbbbaaaaaaaaaa
aabbaaaaaaaaaaaa
aabbaaaaaaaaaaaa
aaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaa
..aaaaaaaaaaaa..
..aaaaaaaaaaaa..
....aaaaaaaa....
....aaaaaaaa....
......aaaa......
......aaaa......
`,
    ),
  },
  beagle: {
    name: 'Beagle',
    skill: 'Bug Hunt',
    color: '#a077d8',
    period: 1210,
    fur: '#d88440',
    shade: '#633b37',
    paw: '#fffae6',
    tag: '#b69aff',
    face: pixels(
      -13,
      -8,
      '392439 d88440 f4b158 fffae6 773933 fffcef 9a5c42 ff9492 ff637c 633b37',
      `
.......aaaaaaaaaaaa........
......bccccccccccccbb......
..aaaabbbbbbdddbbbbbbaaaa..
.accaabbbbbbdddbbbbbbaacca.
abbeeabbbbbbddddbbbbbabbeea
abbeeabbbbbbddddbbbbbabbeea
abbeeabbbbbbbdddbbbbbabbeea
abbeeabbfaabbdddbfaababbeea
abbeeabbaaabbdddbaaababbeea
abbedddbaaaddaaadaaadddbeea
abbeddddaagddaaadaagdddbeea
aeeedddhhhdaddadhahddddeeea
aeeeedddddddaaaaadddddeeeea
.aeeaddddddddaiiddddddaeea.
..aaaabddddddaiidddddaaaa..
....aaajjddddddddddjaaa....
.......aaaaaaaaaaaaa.......
`,
    ),
    smile: pixels(
      -13,
      -8,
      '392439 d88440 f4b158 fffae6 773933 ff9492 633b37',
      `
.......aaaaaaaaaaaa........
......bccccccccccccbb......
..aaaabbbbbbdddbbbbbbaaaa..
.accaabbbbbbdddbbbbbbaacca.
abbeeabbbbbbddddbbbbbabbeea
abbeeabbbbbbddddbbbbbabbeea
abbeeabbbbbbbdddbbbbbabbeea
abbeeabbbaabbdddbbaababbeea
abbeeabbaaaabdddbaaaaabbeea
abbedddbbbdddaaadddbdddbeea
abbedddddddddaaadddddddbeea
aeeedddfffdaddadfafddddeeea
aeeeedddddddaaaaadddddeeeea
.aeeadddddddddddddddddaeea.
..aaaabddddddddddddddaaaa..
....aaaggddddddddddgaaa....
.......aaaaaaaaaaaaa.......
`,
    ),
    coat: pixels(
      -14,
      -5,
      '392439 402835 f4b158 d88440 633b37 b69aff fffae6 ffd466',
      `
...aaaaaaaaaaaaaaaa...
.abbbbbbbbbccccccccda.
.abbbbbbbbbccccccccda.
aebbffffffffffffffddea
aebbfbfffffffffffffgga
aebbbbbfffffffffffggga
aebbbbffbbbdfhhfggggga
aeddddddddddfhhfggggga
aeddgggggggggggggggggg
.aaegggggggggggggggggg
.aaeeeeeeeeeeeeeeeeaa.
...aaaaaaaaaaaaaaaa...
`,
    ),
    tail: pixels(
      -22,
      -6,
      '392439 fffae6 633b37',
      `
..aaa.........
.abbba........
abbbbba.......
abbbbbaa......
.abbbacaaa....
.aaaaccccaaa..
.aaccccccccaaa
..aaacccccccca
....aaacccccca
......aaacccca
........aaaaaa
`,
    ),
    shot: pixels(
      -7,
      -7,
      '392439 cfffea b69aff',
      `
...aaaaa........
.aabbbbbaa......
.aabbbbbaa......
abbbaabbbba.....
abbbaabbbba.....
abbbaabbbba.....
abbbaabbbba.....
abbbbbbbbba.....
.aabbbbbaa......
.aabbbbbaccc....
...aaaaa.cccc...
.........ccccc..
..........ccccc.
...........ccccc
............cccc
.............ccc
`,
    ),
  },
  doxie: {
    name: 'Doxie',
    skill: 'Stretch Time',
    color: '#bb724a',
    period: 1320,
    fur: '#754031',
    shade: '#402839',
    paw: '#ffa852',
    tag: '#ff9464',
    face: pixels(
      -13,
      -8,
      '392439 754031 ad6140 965237 402839 ffa852 fffcef 9a5c42 ff9492 ff637c',
      `
.......aaaaaaaaaaaa........
......bccccccccccccbb......
..aaaabbbbbbbbbbbbbbbaaaa..
.accaabbbbbbbbbbbbbbbaacca.
addeeabbbbbbbbbbbbbbbaddeea
addeeabbfffbbbbbbbfffaddeea
addeeabbbbbbbbbbbbbbbaddeea
addeeabbgaabbbbbbgaabaddeea
addeeabbaaabbbbbbaaabaddeea
addeeabbaaaffaaafaaabaddeea
addeeabbaahffaaafaahbaddeea
aeeeeabiiifaffafiaiffaeeeea
aeeeeabbffffaaaaaffffaeeeea
aeeeeabbfffffajjfffffaeeeea
aeeeeabbfffffajjfffffaeeeea
.aeeaaaeeeeeeeeeeeeeaaaeea.
..aa...aaaaaaaaaaaaa...aa..
`,
    ),
    smile: pixels(
      -13,
      -8,
      '392439 754031 ad6140 965237 402839 ffa852 ff9492',
      `
.......aaaaaaaaaaaa........
......bccccccccccccbb......
..aaaabbbbbbbbbbbbbbbaaaa..
.accaabbbbbbbbbbbbbbbaacca.
addeeabbbbbbbbbbbbbbbaddeea
addeeabbfffbbbbbbbfffaddeea
addeeabbbbbbbbbbbbbbbaddeea
addeeabbbaabbbbbbbaabaddeea
addeeabbaaaabbbbbaaaaaddeea
addeeabbbbfffaaafffbbaddeea
addeeabbbbfffaaafffbbaddeea
aeeeeabgggfaffafgagffaeeeea
aeeeeabbffffaaaaaffffaeeeea
aeeeeabbfffffffffffffaeeeea
aeeeeabbfffffffffffffaeeeea
.aeeaaaeeeeeeeeeeeeeaaaeea.
..aa...aaaaaaaaaaaaa...aa..
`,
    ),
    coat: pixels(
      -20,
      -3,
      '392439 ad6140 754031 402839 ff9464 ffa852 ffd466',
      `
...aaaaaaaaaaaaaaaaaaaaaa...
.abbbbbbbbbbbbbbbbbbbbbbbca.
.abbbbbbbbbbbbbbbbbbbbbbbca.
adcccccccceeeeeeeeeeeeeeccda
adcccccccceceeeeeeeeeeeeeffa
adccccccccccceeeeeeeeeeefffa
adcccccccccceecccceggefffffa
adcccccccccccccccceggefffffa
adccffffffffffffffffffffffff
.aadffffffffffffffffffffffff
.aaddddddddddddddddddddddaa.
...aaaaaaaaaaaaaaaaaaaaaa...
`,
    ),
    tail: pixels(
      -28,
      -5,
      '392439 ad6140 402839',
      `
..aaa.........
.abbba........
abbbbba.......
abbbbbaa......
.abbbacaa.....
.aaaacccaaa...
.aacccccccaaa.
..aaacccccccaa
....aaccccccca
.....aaaccccca
.......aaaccca
.........aaaaa
`,
    ),
    shot: pixels(
      -10,
      -4,
      '392439 ffd466',
      `
.aaaaaaaaaaaaaaaaaaa.
ababbbabbbabbbabbbaba
ababbbabbbabbbabbbaba
ababbbabbbabbbabbbaba
ababbbabbbabbbabbbaba
abbbbbbbbbbbbbbbbbbba
abbbbbbbbbbbbbbbbbbba
abbbbbbbbbbbbbbbbbbba
.aaaaaaaaaaaaaaaaaaa.
`,
    ),
  },
  samoyed: {
    name: 'Samoyed',
    skill: 'Smile Sync',
    color: '#319f9c',
    period: 1150,
    fur: '#fffaf1',
    shade: '#bcbed5',
    paw: '#fffef5',
    tag: '#42ddcf',
    face: pixels(
      -11,
      -11,
      '392439 fffaf1 ffffff f89686 fffcef fffef5 9a5c42 ff9492 ff637c bcbed5',
      `
..aa..............aa....
.abca.....aa.aa..acba...
.adbca...cccccccacbda...
.addaaaaaccaccccaadaa...
.adcccbbbbbbbbbbbbcccc..
.aaccabbbbbbbbbbbbcccca.
.aabbbbbbbbbbbbbbbbbbba.
.aabbbbbbbbbbbbbbbbbbba.
.abbbbbbbbbbbbbbbbbbba..
.abbbbbbbbbbbbbbbbbbba..
.abbbbeaabbbbbbeaabbba..
.affffaaabbbbbbaaaffff..
.affffaaaffaaafaaaffffa.
afffffaagffaaafaagfffffa
affffhhhfaffafhahffffffa
afffffffffaaaaaffffffffa
.afffffffffaiiffffffffa.
..aabffffffaiifffffaaa..
..aaajjffffffffffjaaa...
.....aaaaaaaaaaaaa......
`,
    ),
    smile: pixels(
      -11,
      -11,
      '392439 fffaf1 ffffff f89686 fffef5 ff9492 bcbed5',
      `
..aa..............aa....
.abca.....aa.aa..acba...
.adbca...cccccccacbda...
.addaaaaaccaccccaadaa...
.adcccbbbbbbbbbbbbcccc..
.aaccabbbbbbbbbbbbcccca.
.aabbbbbbbbbbbbbbbbbbba.
.aabbbbbbbbbbbbbbbbbbba.
.abbbbbbbbbbbbbbbbbbba..
.abbbbbbbbbbbbbbbbbbba..
.abbbbbaabbbbbbbaabbba..
.aeeeeaaaabbbbbaaaaeee..
.aeeeeebeeeaaaeeeeeeeea.
aeeeeeeeeeeaaaeeeeeeeeea
aeeeefffeaeeaefafeeeeeea
aeeeeeeeeeaaaaaeeeeeeeea
.aeeeeeeeeeeeeeeeeeeeea.
..aabeeeeeeeeeeeeeeaaa..
..aaaggeeeeeeeeeegaaa...
.....aaaaaaaaaaaaa......
`,
    ),
    coat: pixels(
      -14,
      -4,
      '392439 ffffff fffaf1 bcbed5 42ddcf fffef5 ffd466',
      `
...aaaaaaaaaaaaaaaa...
.abbbbbbbbbbbbbbbbbca.
.abbbbbbbbbbbbbbbbbca.
adcceeeeeeeeeeeeeeccda
adcceceeeeeeeeeeeeeffa
adccccceeeeeeeeeeefffa
adcccceecccceggefffffa
adcccccccccceggefffffa
adccffffffffffffffffff
.aadffffffffffffffffff
.aaddddddddddddddddaa.
...aaaaaaaaaaaaaaaa...
`,
    ),
    tail: pixels(
      -20,
      -4,
      '392439 fffef5 fffaf1 bcbed5',
      `
...aaaaa...
.aabbbbbaa.
.aabbbbbaa.
acccccccbba
accddddcbba
accddddcbba
acccccccbba
.cccccccaa.
.cccccccaa.
...aaaaa...
`,
    ),
    shot: pixels(
      -6,
      -6,
      '42ddcf fffcef 392439 fe788f',
      `
...aaaaaaa...
.aabbbbbbbaa.
.aabbbbbbbaa.
abbbbbbbbbbba
abbccbbbccbba
abbccbbbccbba
abbbbbbbbbbba
abbbbbbbbbbba
abbbdddddbbba
abbbbbbbbbbba
.aabbbbbbbaa.
.aabbbbbbbaa.
...aaaaaaa...
`,
    ),
  },
  cookie: {
    name: 'Cookie',
    skill: 'Cookie High Five',
    color: '#d57850',
    period: 1260,
    fur: '#fffaf2',
    shade: '#c5c1c9',
    paw: '#fffcf4',
    tag: '#ff8265',
    face: pixels(
      -15,
      -13,
      '1d1924 292832 42414b 111019 fffdf5 473b39 ffffff a19b99 a77e66 afa5ab e3dfdb 756f72',
      `
aa.............................
abaa...........................
acbbaa.........................
accbbbaa.......................
.acbbbdaa.aaaaaaaaaaa..........
.abbdddaaabcceeeeebbba.........
..abdddabbcbbeeeeebbbaaa.......
..abbdabbcbbbeeeeeebbbbbaaa....
...ababbbbbbeeeeeeebbbbbbabaa..
....aabbbbbbeeeeeeeebbbbbabbaa.
....abbbfffbeeeeeeeebfffbbabcba
....abbfggdfeeeeeeeefggdfbabbba
....abbfggdfbeeeeeebfggdfbabbba
....abbfdddfbeeheeebfdddfbaabba
....abbfddifbeeeeehbfddifbaabda
.....abbjjjbkeeeeeekbjjjba..aa.
.....abbbbbkleeheeeekbbbba.....
......abbbkkehdddddelkbba......
.......akkleedccddddeeka.......
........akeeledddddehla........
.........akeeehdddelea.........
..........akeeeeaeeeka.........
...........akeeaeaeka..........
............akkkkkka...........
.............aaaaaa............
`,
    ),
    smile: pixels(
      -15,
      -13,
      '1d1924 292832 42414b 111019 fffdf5 bcb3ac a19b99 e3dfdb 756f72 ed818a',
      `
aa.............................
abaa...........................
acbbaa.........................
accbbbaa.......................
.acbbbdaa.aaaaaaaaaaa..........
.abbdddaaabcceeeeebbba.........
..abdddabbcbbeeeeebbbaaa.......
..abbdabbcbbbeeeeeebbbbbaaa....
...ababbbbbbeeeeeeebbbbbbabaa..
....aabbbbbbeeeeeeeebbbbbabbaa.
....abbbbbbbeeeeeeeebbbbbbabcba
....abbbbbbbeeeeeeeebbbbbbabbba
....abbbeeebbeeeeeebbeeebbabbba
....abbfffffbeegeeebfffffbaabba
....abbbbbbbbeeeeegbbbbbbbaabda
.....abbbbbbheeeeeehbbbbba..aa.
.....abbbbbhieegeeeehbbbba.....
......abbbhhegdddddeihbba......
.......ahhieedccddddeeha.......
........aheeiedddddegia........
.........aheeegdddeiea.........
..........aheeeeaeeeha.........
...........aheejjjeha..........
............ahhjjjha...........
.............aaaaaa............
`,
    ),
    coat: pixels(
      -17,
      -4,
      '392439 393942 292832 ffffff fffaf2 c5c1c9 fffcf4',
      `
...aaaaaaaaaaaaaaaaaaa...
.abbbbccccccddddddddddea.
.bbccccccccdddddddddddea.
accccccccceeeeeeeeeeeeefa
accccccceeeeeeeeeggggggga
acccccceeeeeeeeeeggggggga
acccceeeeeeeeeeeeggggggga
acceeeeeeeeeeeeeeggggggga
afeeggggggggggggggggggggg
.aafggggggggggggggggggggg
.aafffffffffffffffffffaa.
...aaaaaaaaaaaaaaaaaaa...
`,
    ),
    tail: pixels(
      -25,
      -7,
      '392439 fffcf4 c5c1c9',
      `
..aaa.........
.abbba........
abbbbba.......
abbbbba.......
.abbbaaaa.....
.aaaacccaa....
.aaccccccaa...
..aaccccccaaa.
...aaaccccccaa
.....aacccccca
......aaccccca
.......aaaccca
.........aaaaa
`,
    ),
    shot: pixels(
      -8,
      -8,
      'fffcef 713648 ffac4c ffcf73 69373a c26c39',
      `
...abbbbbbbbb....
.bbacccccccccbbb.
.aaaaadddddddccb.
.bcaddeedeeddccb.
bcdaddeedeeddddcb
bcdeedddddddeedcb
bcdeeddeeeddeedcb
bcddddeeeeeddddcb
bcdddeeeeeeedddcb
bcddeeeeeeeeeddcb
bcddeeeeeeeeeddcb
bcdddeedddeedddcb
bfccdddddddddccfb
.bccdddddddddccb.
.bbbcccccccccbbb.
.bbbfffffffffbbb.
....bbbbbbbbb....
`,
    ),
  },
} as const

export const owner = {
  cap: pixels(
    -13,
    -56,
    '302231 b89777 e2c9a3 f8e8c9 fff9e6 976952',
    `
..........aaaaa.................
........aabbbbcaa...............
.....aaacccccccccaaa............
....abccdeeeecdddddca...........
...abcdeeeeedcdddddcca..........
..abcdeeeeedcddddddddca.........
..abcdeeeeedcdddeeeeeca.........
.abcdeeeeedcdddddeeeedca........
.abcdeeeeedcddddddddddca........
.abcddddddccccccccccccccaaa.....
.abcccccdddeeeeeeeeeeeeeeddbaa..
.abbbccdddeeeeeeeeeeeeeeeedddca.
..aaaabccccccccccccccccccccccca.
......aaaaaffffbbbbbbbbbbaaaaa..
...........aaaaaaaaaaaaaa.......
`,
  ),
  face: pixels(
    -13,
    -45,
    '302231 54312d 86503a b1774d f1a080 ffcca3 ffdcb8 ff9387 ba364c ff6170 ffebae',
    `
..aaaaaaaaaaaaaaaaaaaaaa...
.abbbbbbbbeeeeeeeeeeeeeea..
.abccbbbbeeeeeeeeeeeeeeba..
abccbbbbeeefeeeeeeeeeeeba..
abccbbbeeffffffffeefffeea..
abdcbbbeffggggggggggggfea..
abdcbbbefgggggggggggggfea..
abccbbefgggggggggggggggfa..
abccbbefgggggggggggggggfa..
abcbeeeffggggggggggggggfa..
abbefefffggggggggggggggfa..
abbefeffgggggggggggggggfa..
abbeeeafgggggggggegggggfa..
abbbkbahhhhggggggggghhhfa..
abckkbbfhhhggggggggghhhfa..
abccbbbaeffggggiiiiiggfa...
.abccbbbaeeffgggijjggfa....
.abccbbbbaeeeefffffffaa....
..abbbbba.aaaaaaaaaaa......
`,
  ),
  glasses: pixels(
    -8,
    -40,
    '241e2a 79442d fff9ee f4b9a0',
    `
..aaaaaaaaa..aaaaaaaa.
aabac....abaaabac...aa
aabcc.....aaaacc....aa
..a.......a..a.......a
..a.......a..a.......a
..ab.....ba..ab.....ba
...aadddaa....aadddaa.
....aaaaa......aaaaa..
`,
  ),
  eyes: pixels(
    -4,
    -38,
    '291c29 fffdfc 7b4334',
    `
.aaa.......aaa.
.aba.......aba.
.aaa.......aaa.
.aca.......aca.
`,
  ),
  happy: pixels(
    -4,
    -38,
    '291c29',
    `
.aaa.......aaa.
aa.aa.....aa.aa
`,
  ),
  closed: pixels(
    -4,
    -37,
    '291c29',
    `
a...a.....a...a
.aaa.......aaa.
`,
  ),
  hair: pixels(
    -21,
    -44,
    '302231 54312d 794532 a36745 c78b5d',
    `
..........aaaaaaaaaaaaaaaaaaa...
.........abccccbbbbbbbbbbbbbba..
........abcccbbbbbbbbbbbbbbbbba.
........abccbbbbbbbbbbbbbbbbbba.
........abcbbbbbbbbbbbbbbbbbbba.
........abcbbbbbbbbbbbbbbbbbbba.
.......abccbbbbbbbbbbbbbbbbbbba.
.......abdcbbbbbbbbbbbbbbbbbbba.
.......abdcbbbbbbbbbbbbbbbbbbba.
......abddcbbbbbbbbbbbbbbbbbbba.
......abdccbbbbbbbbbbbbbbbbbbba.
.....abcdccbbbbbbbbbbbbbbbbbbba.
.....abcdccbbbbbbbbbbbbbbbbbbba.
....abcedcbbbbbbbbbbbbbbbbbbbba.
...abcedccbbbbbbbbbbbbbbbbbbbcba
...abedccbbbcbbbbbbbbbbbbbbbbcba
..abddccbbbccbbbbbbbbbbbbbbbbcba
..abdccbbbcccbbbbbbbbbbbbbbbbcba
.abccbbbbbcdcbbbbbbbbbbbbbbbbcba
.abccbbbbbcdcbbbbbbbbbbbbbbbccba
.abccbbbbcddcbbbbbbbbbbbbbbbccba
.abccbbbcedccbbbbbbbbbbbbbbbcba.
.abccbbcddccbbbbbbbbbbbbbbbbba..
.aabcbbcdccbbbbbbbbbbbbbbbbba...
..abcbbcdbbbbbbaaaaaaaaaaaaa....
..abbbcccbbbbba.................
.abbcccccbbbaa..................
aabccccbbbaa....................
..abbaabba......................
..aa...aa.......................
`,
  ),
  knit: pixels(
    -9,
    -30,
    '241e2a 25252e 42424e 50505b 17161d e1c39b fff3d7',
    `
...aaaaaaaaaaaa...
..acccccccccccca..
.abbbceeeeeeeecba.
adccbccbcbcbcgfcba
accbbbbbbbbbgfbbba
acbbbbbbbbbgfcbbba
acbbbbbbbbgfcbbbba
acbbbbbbbgfcbbbbba
acbbbbbbgfcbbbbbea
acbbbbbgfcbbbbbbea
acbbbbgfcbbbbbbbea
acbbbgfcbbbbbbbeea
acbbgfcbbbbbbbbeea
acccccccccccccccca
acbcbcbcbcbcbcbcea
aeeeeeeeeeeeeeeeea
.abbbbbbbbbbbbbba.
.abbbbbbbbbbbbbba.
..aaaaaaaaaaaaaa..
`,
  ),
  bag: pixels(
    -10,
    -21,
    '352938 ba936d e3c8a0 fff2d0 fffbec a5afbe',
    `
..aa....aa..
.afbaaaabfa.
acddddddddca
adeeeeeeeeda
adddddddddda
acdddffdddca
acccbfbbccca
acdddffdddda
acddddddddda
.abccccccba.
..aaaaaaaa..
`,
  ),
  board: pixels(
    5,
    -29,
    'ffd466 302231 32323c 79eece fffcef 198477 665171 ffc19b',
    `
......aaaaa...
bbbbbbaaaaabb.
bccbddaaaaaddb
bccbdddddddddb
bccbeeeeeeeeeb
bccbeffeggggeb
bbcbeffeeeeeeb
.bbbeeeeeeeeeb
..bbbffeggggeb
..bhhbfeeeeeeb
.bhhhhbeeeeeeb
.bhhhhbeggggeb
..bhhbfeeeeeeb
...bbddddddddb
....bbbbbbbbb.
`,
  ),
  rear: pixels(
    -15,
    -29,
    '241e2a 2c2b36 525260 ffcca3 ff8393',
    `
.......aaaaaa
......acbbbba
.....acbbbbba
....acbbbbbba
...acbbbbbbaa
..acbbbbbbba.
..acbbbbbba..
.acbbbbbba...
.acbbbbbaa...
acbcbcbaa....
acbcbcba.....
aaaaaaa......
adddda.......
adddda.......
aeddda.......
.aaaa........
`,
  ),
  shot: pixels(
    -9,
    -9,
    'ffd466 392439 0da58d 72f0c5 135a59',
    `
.................a...
.................a...
.................a...
..bbbbbbbbbbbbaaaaaaa
.bccccccccccccccca...
bcdddddddddddddddab..
bcdddddddddddeeddab..
bcddddddddddeeeddcb..
bcdddddddddeeedddcb..
bcddeeddddeeeddddcb..
bcddeeeddeeedddddcb..
bcdddeeeeeeddddddcb..
bcddddeeeedddddddcb..
bcdddddeeddddddddcb..
bcdddddddddddddddcb..
.bcccccccccccccccb...
..bbbbbbbbbbbbbbb....
`,
  ),
}
export const belly = pixels(
  -21,
  -23,
  '1d1924 392439 292832 fffdf6 42414b 56505c 111019 fffdf5 d8d2db fffcef fefaf1 bcb3ac a19b99 e3dfdb d4b8aa 756f72 d9d2d7 ed818a',
  `
.................aa.............................
........bbbb.....acaa...........................
.......bddddb....aeccaa.........................
......bdfddddb...aeecccaa.......................
......bdfddfdb....aecccgaa.aaaaaaaaaaa..........
......bdddffdb...baccgggaaaceehhhhhccca.........
.......bddddb...bdfacgggaccecchhhhhcccaaa.......
.......bbiib....bdfaccgacceccchhhhhhcccccaaa....
.......bjjjb....bdddacacccccchhhhhhhccccccacaa..
.......bjjjb.....bdddaacccccchhhhhhhhcccccaccaa.
......bjjjjbbbbbbbbiiaccccccchhhhhhhhccccccaceca
......bjjjjbkkkkbjjjjaccccccchhhhhhhhccccccaccca
......bjjjbbkkkkbjjjjaccchhhcchhhhhhcchhhccaccca
......bjjjbbkkkkbjjjbacclllllchhmhhhclllllcaacca
.....bbjjjbkkkkkbjjjbacccccccchhhhhmcccccccaacga
bbbbbbbjjjbkkkkkbjjjbkaccccccnhhhhhhnccccca..aa.
bjjjbbbbbbbkkookbbbbbkacccccnphhmhhhhncccca.....
bjjjjbbbbbbkkkkkbbbbbkkacccnnhmggggghpncca......
bbbjjbkkkkkkkkkkkkkkkkkkannphhgeegggghhna.......
...bbbbbbkkkkkkkkkkkkkkkkanhhphggggghmpa........
......bbqqqqqqqqqqqqqqqqkkanhhhmggghpha.........
......bbqqqqqqqqqqqqqqqqkkbanhhhhahhhna.........
.........bbbbbbbbbbbbbbbbb..anhhrrrhna..........
.............................annrrrna...........
..............................aaaaaa............
`,
)
export const spotPaw = pixels(
  -3,
  -4,
  '392439 fffdf6 56505c d8d2db',
  `
..aaaa..
.abbbba.
abcbbbba
abcbbcba
abbbccba
.abbbba.
..adda..
`,
)
export const plant = pixels(
  -10,
  -26,
  'b1d898 79b991 406770 5fa08a 426366 ffb277 704052 dc7561 ff986c',
  `
..........aab...........
..........aabc..........
..........bbbc..........
..........bbbc..........
.....aad..bbbc.aad......
.....aadd.bbbc.aadc.....
.....ddddcbbbcddddc.....
.....cddddbbbcddddc.....
aab..cddddbbbddddcc.aab.
aabb..cdddcccddddc.baabc
bbbbb.cdddecddddccbbbbbc
cbbbbb.cddecddddcbbbbbcc
ccbbbbbcddecdddcbbbbbccc
.ccbbbbbcceccccbbbbbccc.
..ccbbbbece.e.bbbbbccc..
...ccbbbece.e.bbbbccc...
.....cbbbeee..bbbcc.....
....ffffffffffffff......
....ffffffffffffff......
....ffffffffffffff......
.....ghiiihhhhhhg.......
.....ghiiihhhhhhg.......
.....ghiiihhhhhhg.......
.....ghiiihhhhhhg.......
.....ghiiihhhhhhg.......
.....ghhhhhhhhhhg.......
......gggggggggg........
`,
)
export const ticket = pixels(
  -5,
  -6,
  '784461 f96572 fffcef c29993',
  `
.aaaaaaaaa.
abbbbbbbbba
abbbbbbbbba
abbbbbbbbba
accccccccca
accccccccca
acddddddcca
accccccccca
acddddcccca
accccccccca
accccccccca
accccccccca
.aaaaaaaaa.
`,
)

export const clients = [
  {
    name: 'DEV BOSS',
    lines: ['โค้ดผมมันตีลังกา', 'เครื่องผมรันได้นะ'],
    heal: ['ขออีกห้านาทีครับ'],
    art: pixels(
      -18,
      -43,
      '2b2037 4d3144 b399ff 93605d 614591 ffdab0 9775ff ffc098 fffcef ff9492 6f66c7 483679 8295bd bfd8eb d09a93 614658',
      `
...........aaaaaaaaaaaaaa.......
..........bbbbbbbbbbbcccbbb.....
.......aaabddddddddddcccbbbaa...
.......aaabbbbbbbbbbbcccbbbaa...
.......bbbbbbbbbbbbbbcccbbbbb...
......abbbbbbbbbbbbbbcccbbbbba..
......abbbbbabbbbabbbcccbddbba..
......abbbbbabbbbaaaaaabbddaaa..
......abbbbbaaaaaabbbbbbbdaeea..
......abaaaaafffffffffffbaeccca.
......gghfffffffffffffffbaeccca.
......gghfiaaffffffiaaffbaeccca.
......gghfaaaffffffaaafffaeccca.
......gghfaaaffffffaaafffaeccca.
......gghfaaaffffffaaafffaeeeea.
......gghffffffffffffffffaeeeea.
.......ajjjfffffffffffjjjfaeea..
.......ahfffffaaaaffffffffhaa...
.......aaaahhhhhhhhhhhhhhaaaa...
........aaahhhhhhhhhhhhhhaa.....
........aaahhhhhhhhhhhhhaaa.....
.........aaaaaaaaaaaaaaakaa.....
.......aaakkkiiillliiiikkkkaaa..
....aaaaaaaaaaaaaaaaaaikkkallla.
...ammmmmmmmmmmmmmmmmmakkallllla
..amnnnnnnnnnnnnnnnnnmmakallllla
..ammmmmmmmmiimmmmmmmmmakallllla
..ammmmmmmmiiiimmmmmmmmakalaalla
..ammmmmmmmiiiimmmmmmmmakaahhala
..ammmmmmmmiiiimmmmmmmmakahhhhaa
..ammmmmmmmmiimmmmmmmmmakahhhhaa
..ammmmmmmmmmmmmmmmmmmmakkahhaa.
..ammmmmmmmmmmmmmmmmmmmakaaaaa..
...ammmmmmmmmmmmmmmmmmakkaa.....
aaaaaaaaaaaaaaaaaaaaaaaaaa......
aaaaaaaaaaaaaaaaaaaaaaaaaa......
...........alllllaaoooppppa.....
...........alllllaapppppppa.....
...........aaaaaaaapppppppa.....
..........aoooppppaaaaaaaa......
..........apppppppa.aaaaaa......
..........apppppppa.............
...........aaaaaaa..............
............aaaaaa..............
`,
    ),
  },
  {
    name: 'BA BOSS',
    lines: [
      'พี่ Yok คะ อันไหนด่วนกว่ากัน?',
      'เคสนี้อยู่ในสโคปไหมคะ?',
      'ถ้าเพิ่มอันนี้ ตัดตัวไหนออกคะ?',
      'ลูกค้าคอนเฟิร์มเวอร์ชันไหนคะ?',
    ],
    heal: ['ขอถามอีกข้อได้ไหมคะ?', 'แล้วเดดไลน์ยังวันเดิมเหรอคะ?'],
    art: pixels(
      -15,
      -47,
      '2b2037 69353c b96348 ffc098 ffdab0 fffcef fff0d4 ff9492 a75a43 6a677d 267884 5bbba9 b08e84 5bbbb4 d09a93 614658',
      `
.....................aaaaa...
...................aabbbbbaa.
...................aabbbbbaa.
..................abbbbbbbbba
..................abbbbbbbbba
.......aaaaaaaaaaaaaaaabbbbba
....aaabbbbbbbbbbbbbbbbaaabba
....aaabccccccccbbbbbbbaaabba
....bbbbbbbbbbbbbbbbbbbbbbaba
...abbbbbbbbbbbbbbbbbbbbbbaa.
...abbbbbbbbbaabbbbbbbbbbbaa.
...abbbbbbbbdddbbbbbbbbbbbaa.
...abbbbbbbeeeeebbbbbbbbbbaa.
...abbbbbbeeeeeeebbbbbbbbbaa.
...abaaaaaaaeeeaaaaaaabbbbaa.
...aafffggggaaafffggggabbbaa.
...aagggaaggaaagggaaggabbbaa.
...aagggaaggaeagggaaggabbbaa.
...aagggggggaeagggggggabbdda.
...aaaaaaaaaeeeaaaaaaabbbdda.
....ahhheeeeeeeeeeehhhbbbdaa.
....adeeeeeaaaaeeeeeeeeddaca.
....aaaaddddddddddddddaaaaca.
.....aaaddddddddddddddaabcca.
.....aaadddddddddddddaaabcca.
..aaaabbaaaaaaaaaaaaabbbbbba.
.aiiijaaabbbbbbbbbbbbbbbaaa..
aifffjaaabbbbbbbbbbbbbbbaaaa.
aiffffaaabbbbbbbbbbbbbbbaaaka
aifffffffaaaaaaaaaaaaaaakkkka
aifllfmmmmmmfiakffnnnnakkkkka
aifllffffffffiakkfnnnnakaakka
aifffffffffffiakkfnnnnaaddaka
aifllfmmmmmmfiakknnnnnaddddaa
aifllffffffffiannnnnnnaddddaa
aifffffffffffiannnnnnnnaddaa.
aifllfmmmmmmfiannnnnnnaaaaa..
aifllffffffffiannnnnnnaa.....
aifffffffffffiaaaaaaaaa......
.aiiiiiiiiiiiaa.aaaaaaa......
..aaaaaaaaaaakaaoooppppa.....
........akkkkkaapppppppa.....
........aaaaaaaapppppppa.....
.......aoooppppaaaaaaaa......
.......apppppppa.aaaaaa......
.......apppppppa.............
........aaaaaaa..............
.........aaaaaa..............
`,
    ),
  },
  {
    name: 'CLIENT BOSS',
    lines: ['ขอเพิ่มอีกนิดเดียวเอง'],
    heal: ['ขอกลับไปแบบแรกค่ะ'],
    art: pixels(
      -17,
      -42,
      '2b2037 915347 c47d5d ffc098 ffdab0 fffcef ff9492 464268 9ff4ea a54d57 e68568 d09a93 614658',
      `
.........aaaaaaaaaaaaaaaa......
......aaabbbbbbbbbbbbbbbbaaa...
......aaabccccccccbbbbbbbaaa...
......bbbbbbbbbbbbbbbbbbbbbba..
.....abbbbbbbbbbbbbbbbbbbbbba..
.....abbbbbbbbbaabbbbbbbbbbba..
.....abbbbbbbbdddbbbbbbbbbbbaa.
.....abbbbbbbeeeeebbbbbbbbbbaa.
.....abbbbbbeeeeeeebbbbbbbbbaa.
.....abbbbbeeeeeeeeebbbbbbbbaa.
.....abbbfaaeeeeeefaabbbbbbbaa.
.....aadeaaaeeeeeeaaaebbbbbbaa.
.....aadeaaaeeeeeeaaaeebbbbbaa.
.....aadeaaaeeeeeeaaaeeebbbdda.
.....aadeeeeeeeeeeeeeeeebbbdda.
......agggeeeeeeeeeeegggbbbdaa.
......adeeeeeaaaaeeeeeeeeddaca.
..aaaaaaaaddddddddddddddaaaaca.
.ahhhhaaaaddddddddddddddaabcca.
ahiiiihaaadddddddddddddaaabcca.
ahiiiihabbaaaaaaaaaaaaabbbbbba.
ahiiiihaaaabbbbbbbbbbbbbbbaaa..
ahiiiihaaaabbbbbbbbbbbbbbbaaaa.
ahiiiihaaaabbbbbbbbbbbbbbbaaaja
ahiiiahajjaaaaaaaaaaaaaaaajjjja
ahiiadaajjakkkfjjjffkkkkajjjjja
ahiadddajjakkkjjjjjfkkkkajaajja
ahhadddajjakkkjjjjjfkkkkaaddaja
ahhfadaajjakkkjjjjjkkkkkaddddaa
.ahhhaadajakkkkkkkkkkkkkaddddaa
..aaaaddaakkkkkkkkkkkkkkkaddaa.
....addaaakkkkkkkkkkkkkkaaaaa..
.....aa.aakkkkkkkkkkkkkkaa.....
..........aaaaaaaaaaaaaaa......
..........ajjjjja.aaaaaaa......
..........ajjjjjaalllmmmma.....
..........ajjjjjaammmmmmma.....
..........aaaaaaaammmmmmma.....
.........alllmmmmaaaaaaaa......
.........ammmmmmma.aaaaaa......
.........ammmmmmma.............
..........aaaaaaa..............
...........aaaaaa..............
`,
    ),
  },
  {
    name: 'BIG BOSS',
    lines: ['ทันวันนี้ใช่ไหม'],
    heal: ['ขอเดโมก่อนเที่ยงนะ'],
    art: pixels(
      -17,
      -55,
      '392439 ffd466 fffcef ff9645 f34f6d 2b2037 352138 65445c ffdab0 41304c ac99cb ffc098 ac3d54 742f50 ff9492 ee655b 464268 9ff4ea 584272 38274e ffaa67 fff5dc cf9b89 fb7495 824365 d09a93 614658 71617a',
      `
................aa....................
...........aa..abba..aa...............
...........aba.abba.aba...............
...........abbabccbabba...............
............abbbbbbbba................
............addebbddda................
..........fffaaaaaaaafff..............
.........ggggggggggggggggg............
......fffghhhhhhhhhhggggggff..........
......fffgggggggggggggggggff..........
......gggggggggggggggggggggg..........
.....fggggggggggggggggggggggf.........
.....fgggggfggggfggggfgghhggf.........
.....fgggggfggggffffffgghhggf.........
.....fgggggffffffggggggghhggf.........
.....fgfffffiiiiiiiiiiighhggf.........
.....fffffffffiiifffffffggggf.........
.....ffcccjjjjfffcccjjjjfgggf.........
.....ffjjjkkjjfffjjjkkjjfllff.........
.....ffjjjkkjjfifjjjkkjjflllffff......
.....ffjjjjjjjfifjjjjjjjfllllfmmfff...
.....fffffffffiiifffffffillllfnmfff...
.....ffoooiiiiiiiiiiioooilllfppnnff...
....fmfliiiiiffffiiiiiiiillfpppnnmmf..
....fmffffllllffllllllllffffpppppnmf..
..ffffnfffllllllllllllllffpppppppnmf..
.fqqqqfffflllllllllllllfffffpppppnmf..
fqrrrrqfssfffffffffffffsssssffpppnmf..
fqrrrrqfsssscccbbbccccssssssffpppnmf..
fqrrrrqffssscccbbbccccfffffffffffffff.
fqrrrrqftfsscccbbbcccfuuuuvvvvvvvvvvvf
fqrrrrqfttfscccbbbcccfuuuuvvvvvvvvvvvf
fqrrrfqfttfssscbbbccsfvvwwwwwwwwwwwwwf
fqrrflffttfssscbbbccsfvvvvvvvvvvvvvvvf
fqrflllfttfsssbbbbbcfxfffffffffffffff.
fqqflllfttfsssbbbbbcfxxxxvvvvvvvvvvvf.
fqqcflffttfsssbbbbbsfvvwwwwwwwwwwwwwf.
.fqqqfflftfsssssssssfvvvvvvvvvvvvvvvf.
..ffffllffsssssssssssfffffffffffffffvf
....fllffssssssssssssfuuuuvvvvvvvvvvvf
...ffffssssssssssssssfvvwwwwwwwwwwwwwf
..fyyyyfffffffffffffffvvvvvvvvvvvvvvvf
.fyyyyyyyyffffffyyfffxfffffffffffffff.
.fyyyyyyyyfttttfyyftfxxxxvvvvvvvvvvvf.
.fyyyyyyyftttttfyyftfvvwwwwwwwwwwwwwf.
.fyyyyyyyftttttfyyftfvvvvvvvvvvvvvvvf.
.fyyyyyyfttttttfyyfttfffffffffffffff..
..fyyyyyftttttffyfftttttfyyyyyyyyfmf..
...fffffffffftfffffffffffffffffffff...
.....fzzzAAAAffmmfzzzAAAAfmmmmmmfff...
.....fAAAAAAAffmmfAAAAAAAfmmmffmfff...
.....fAAAAAAAfffffAAAAAAAffffBBf......
......ffffffffffffffffffffffBBBBf.....
.......ffffff......ffffff..fBBBBf.....
........fBBf................fBBf......
.........ff..................ff.......
`,
    ),
  },
] as const

export const mobs = [
  {
    name: 'bug',
    art: pixels(
      -13,
      -28,
      '392439 f989ba 7d50bd b57dee ead0ff fffcef 553981 69527f',
      `
.....aa..............aa......
....abba............abba.....
....abba............abba.....
.....aaa............aaa......
......aa............aa.......
......aaa..........aaa.......
......aaaaaaaaaaaaaaa........
...aaacccccccccccccccaaa.....
...aaddeeeeedddddddddaaa.....
...aaddeeeeedddddddddaaa.....
..accddddddddddddddddccca....
..accddddddddddddddddccca....
..accddddddddddddddddccca....
..accdaadddddddddddaaccca....
..accdaaaadddddddaaaaccca....
..accccaaaaacccaaaaacccca....
..accccafaaacccaafacccccaaa..
aaaccccaaaccccccaaacccccaaaaa
aaaccccaaaccccccaaacccccaaaaa
aaacccccccccccccccccccccaaaaa
..accggggggfffffgggggccca....
...aaggggggggggggggggaaa.....
...aaggggggggggggggggaaa.....
...aaacccccccccccccccaaa.....
.....aaaaaaaaaaaaaaaa........
.....ahhhha....ahhhha........
.....ahhhha....ahhhha........
......aaaa......aaaa.........
`,
    ),
  },
  {
    name: 'inbox',
    art: pixels(
      -13,
      -27,
      '392439 f55459 fffcef fff5d8 ee836c 69527f',
      `
.....................aaaaa...
...................aabbbbbaa.
...................aabbccbaa.
..................abbbbccbbba
..................abbbbccbbba
..................abbbbccbbba
..................abbbbbbbbba
...aaaaaaaaaaaaaaaabbbbccbbba
..addddddddddddddddaabbbbbaa.
.adeeddddddddddddddaabbbbbaa.
.adeeeeddddddddddddddaaaaa...
.addeeeeddddddddddddeeeeda...
.addddaaeddddddddddaaeddda...
.addddaaaaeddddddaaaadddda...
.adddddaaaaadddaaaaaddddda...
.adddddacaaaeeeaacaddddddaa..
aadddddaaadeeeeeaaaddddddaaaa
aadddddaaadddeedaaaddddddaaaa
aadddddddddddddddddddddddaaaa
.addddddddddddddddddddddda...
.addddddddddddddddddddddda...
.addddddddddddddddddddddda...
..addddddddddddddddddddda....
...aaaaaaaaaaaaaaaaaaaaa.....
.....affffa....affffa........
.....affffa....affffa........
......aaaa......aaaa.........
`,
    ),
  },
  {
    name: 'deadline',
    art: pixels(
      -13,
      -25,
      '392439 ff635e ffb944 d77f3a fff3b5 df554c fffcef 69527f',
      `
.......aaaaaaaaaaaa..........
.....aabbbbbbbbbbbbaa........
.....aabbbbbbbbbbbbaa........
....abbaaaaaaaaaaaaaba.......
...aaaacccccccccccccaaaa.....
...aaaaccdddddddddccaaaa.....
...aaadddeeeeeeeeedddaaa.....
...aaadddeeeefeeeedddaaa.....
..acccdddeeeefeeeedddccca....
..accdeeeeeeefeeefeeedcca....
..accdaaeeeeefeefeeaadcca....
..accdaaaaeeefefeaaaadcca....
..accdeaaaaaeffaaaaaedcca....
..accdeagaaaefeaagaeedccaaa..
aaaccdeaaaeeeeeeaaaeedccaaaaa
aaaccdeaaaeeeeeeaaaeedccaaaaa
aaaccdeeeeeeeeeeeeeeedccaaaaa
..acccdddeeeeeeeeedddccca....
...aaadddeeeeeeeeedddaaa.....
...aaadddeeeeeeeeedddaaa.....
...aaaaccdddddddddccaaaa.....
...aaaacccccccccccccaaaa.....
.....ahaaaaaaaaaaaaaa........
.....ahhhha....ahhhha........
......aaaa......aaaa.........
`,
    ),
  },
] as const
