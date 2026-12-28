/** Buttons in a line of the row of tools, unless there are more than two lines of them. */
const COLUMNS = 8;
const LINES = 2;
const NARROWER = 2; // this many more buttons in a line are better than a group that is split over two lines

/** Some tools of a group, side by side. */
export interface Part {
  group: number;
  from: number;
  to: number;
}

/** Puts each group on the line where it fits as a whole. Null if that takes too many lines. */
function whole(counts: number[], extra: number, columns: number) {
  const lines: Part[][] = [[]];
  let used = 0;
  counts.forEach((count, group) => {
    if (!count) return;
    if (used + count > columns) {
      lines.push([]);
      used = 0;
    }
    if (count > columns) used = Infinity;
    used += count;
    lines.at(-1)!.push({group, from: 0, to: count});
  });
  return lines.length <= LINES && used + extra <= columns ? lines.filter(line => line.length) : null;
}

/** Fills each line to its end, also in the middle of a group. */
function filled(counts: number[], columns: number) {
  const lines: Part[][] = [[]];
  let room = columns;
  counts.forEach((count, group) => {
    for (let from = 0; from < count;) {
      if (!room) {
        lines.push([]);
        room = columns;
      }
      const to = Math.min(count, from + room);
      lines.at(-1)!.push({group, from, to});
      room -= to - from;
      from = to;
    }
  });
  return lines;
}

/** Which tools stand on which line, and how many buttons a line has room for. All buttons are equally wide.
    @param counts how many tools each group has   @param extra buttons after the last tool */
export function linesOf(counts: number[], extra = 0) {
  const total = counts.reduce((sum, count) => sum + count, extra),
    least = Math.max(COLUMNS, Math.ceil(total / LINES));
  for (let columns = least; columns <= least + NARROWER; columns++) {
    const lines = whole(counts, extra, columns);
    if (lines) return {lines, columns};
  }
  return {lines: filled(counts, least), columns: least};
}
