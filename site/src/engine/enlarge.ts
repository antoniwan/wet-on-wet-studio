/** Wet paint, row by row: absorption r, g, b, and thickness. */
interface Paint {
  colour: Float32Array;
  thick: Float32Array;
}

/** The same paint on `times` as many pixels across and down, for paintings from before the canvas had more pixels.
    New pixels lie between the old ones and mix their paint, by how much there is of it.
    @param columns pixels in a row before */
export function enlarge({colour, thick}: Paint, columns: number, times: number): Paint {
  const rows = thick.length / columns,
    wide = columns * times,
    out = {colour: new Float32Array(colour.length * times * times), thick: new Float32Array(thick.length * times * times)};
  // which two old pixels a new one lies between, and how close it is to the second
  const between = (at: number, count: number) => {
    const place = Math.max(0, Math.min(count - 1, (at + 0.5) / times - 0.5)),
      first = Math.min(count - 1, Math.floor(place));
    return [first, Math.min(count - 1, first + 1), place - first] as const;
  };
  for (let y = 0, i = 0; y < rows * times; y++) {
    const [above, below, down] = between(y, rows);
    for (let x = 0; x < wide; x++, i++) {
      const [left, right, along] = between(x, columns);
      const a = above * columns + left,
        b = above * columns + right,
        c = below * columns + left,
        d = below * columns + right;
      // a little is added so that bare canvas still has the colour under it
      const wa = (1 - down) * (1 - along) * (thick[a] + 1e-6),
        wb = (1 - down) * along * (thick[b] + 1e-6),
        wc = down * (1 - along) * (thick[c] + 1e-6),
        wd = down * along * (thick[d] + 1e-6),
        all = wa + wb + wc + wd;
      out.thick[i] = Math.max(0, all - 1e-6);
      for (let k = 0; k < 3; k++)
        out.colour[i * 3 + k] = (colour[a * 3 + k] * wa + colour[b * 3 + k] * wb + colour[c * 3 + k] * wc + colour[d * 3 + k] * wd) / all;
    }
  }
  return out;
}
