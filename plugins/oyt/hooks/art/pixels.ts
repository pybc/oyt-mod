// Pack contiguous pixels into a single path per color once, at module load.
// Identical runs on consecutive rows form one rectangle.
export function pixels(x: number, y: number, palette: string, grid: string): string {
  const rows = grid.trim().split('\n')
  const colors = palette.split(' ')
  const paths = colors.map(() => '')
  for (const [j, row] of rows.entries()) {
    for (const m of row.matchAll(/([a-zA-Z])\1*/g)) {
      const run = m[0],
        start = m.index,
        end = start + run.length
      const same = (s?: string) => s && s.slice(start, end) === run && s[start - 1] !== run[0] && s[end] !== run[0]
      if (same(rows[j - 1])) continue
      let h = 1
      while (same(rows[j + h])) h++
      const code = run.charCodeAt(0)
      paths[code < 97 ? code - 65 + 26 : code - 97] += `M${x + start} ${y + j}h${run.length}v${h}h-${run.length}z`
    }
  }
  return paths.map((d, i) => `<path fill="#${colors[i]}" d="${d}"/>`).join('')
}
