// Helper daftar bernomor / poin untuk cell teks laprak.
// Dipakai editor (penomoran otomatis) dan halaman laprak (render <ol>/<ul>).

export const NUMBERED_RE = /^(\s*)(\d+)[.)]\s+(.*)$/;
export const BULLET_RE = /^(\s*)[-*•]\s+(.*)$/;

export type TextBlock =
  | { kind: 'paragraph'; text: string }
  | { kind: 'ol'; items: { number: number; text: string }[] }
  | { kind: 'ul'; items: string[] };

/** Pecah teks menjadi paragraf dan daftar. Baris yang diawali spasi tepat
 *  setelah item daftar dianggap lanjutan item tersebut. */
export function parseTextBlocks(content: string): TextBlock[] {
  const blocks: TextBlock[] = [];
  const lines = (content || '').replace(/\r\n/g, '\n').split('\n');

  for (const line of lines) {
    const last = blocks[blocks.length - 1];
    const num = line.match(NUMBERED_RE);
    const bul = line.match(BULLET_RE);

    if (num) {
      const item = { number: parseInt(num[2], 10), text: num[3] };
      if (last?.kind === 'ol') last.items.push(item);
      else blocks.push({ kind: 'ol', items: [item] });
    } else if (bul) {
      if (last?.kind === 'ul') last.items.push(bul[2]);
      else blocks.push({ kind: 'ul', items: [bul[2]] });
    } else if (/^\s+\S/.test(line) && (last?.kind === 'ol' || last?.kind === 'ul')) {
      // Lanjutan item (baris menjorok)
      if (last.kind === 'ol') last.items[last.items.length - 1].text += '\n' + line.trim();
      else last.items[last.items.length - 1] += '\n' + line.trim();
    } else if (last?.kind === 'paragraph') {
      last.text += '\n' + line;
    } else {
      blocks.push({ kind: 'paragraph', text: line });
    }
  }

  // Buang paragraf yang isinya hanya baris kosong
  return blocks.filter((b) => b.kind !== 'paragraph' || b.text.trim() !== '');
}

/** Nomori ulang satu rangkaian daftar bernomor yang berisi baris `idx`. */
export function renumberRun(lines: string[], idx: number): string[] {
  const m = lines[idx]?.match(NUMBERED_RE);
  if (!m) return lines;
  const indent = m[1];
  const isPart = (l: string) => {
    const x = l.match(NUMBERED_RE);
    return x && x[1] === indent;
  };
  const isCont = (l: string) => /^\s+\S/.test(l) && !NUMBERED_RE.test(l) && !BULLET_RE.test(l);

  let start = idx;
  for (let i = idx - 1; i >= 0; i--) {
    if (isPart(lines[i])) start = i;
    else if (!isCont(lines[i])) break;
  }
  const out = [...lines];
  let n = parseInt(lines[start].match(NUMBERED_RE)![2], 10);
  for (let i = start; i < out.length; i++) {
    const x = out[i].match(NUMBERED_RE);
    if (x && x[1] === indent) {
      out[i] = `${indent}${n}. ${x[3]}`;
      n++;
    } else if (!isCont(out[i])) break;
  }
  return out;
}

/** Ubah baris-baris yang dipilih menjadi daftar bernomor / poin (atau
 *  kembalikan jadi teks biasa jika semuanya sudah berupa daftar itu). */
export function toggleList(
  value: string,
  selStart: number,
  selEnd: number,
  kind: 'ol' | 'ul',
): { value: string; selStart: number; selEnd: number } {
  const lineStart = value.lastIndexOf('\n', selStart - 1) + 1;
  let lineEnd = value.indexOf('\n', Math.max(selEnd - (selEnd > selStart ? 1 : 0), selStart));
  if (lineEnd === -1) lineEnd = value.length;

  const lines = value.slice(lineStart, lineEnd).split('\n');
  const re = kind === 'ol' ? NUMBERED_RE : BULLET_RE;
  const allAlready = lines.every((l) => l.trim() === '' || re.test(l));

  let n = 1;
  const next = lines.map((l) => {
    if (allAlready) {
      const x = l.match(re);
      return x ? x[1] + (kind === 'ol' ? x[3] : x[2]) : l;
    }
    if (l.trim() === '' && lines.length > 1) return l;
    const plain = l.replace(NUMBERED_RE, '$1$3').replace(BULLET_RE, '$1$2');
    const indent = plain.match(/^\s*/)![0];
    return kind === 'ol' ? `${indent}${n++}. ${plain.trimStart()}` : `${indent}- ${plain.trimStart()}`;
  });

  const replaced = next.join('\n');
  const newValue = value.slice(0, lineStart) + replaced + value.slice(lineEnd);
  return { value: newValue, selStart: lineStart, selEnd: lineStart + replaced.length };
}

/** Tangani Enter di dalam daftar: lanjutkan nomor/poin berikutnya, atau
 *  akhiri daftar jika item saat ini kosong. Mengembalikan null jika baris
 *  saat ini bukan item daftar (biarkan Enter berjalan normal). */
export function handleListEnter(
  value: string,
  caret: number,
): { value: string; caret: number } | null {
  const lineStart = value.lastIndexOf('\n', caret - 1) + 1;
  let lineEnd = value.indexOf('\n', caret);
  if (lineEnd === -1) lineEnd = value.length;
  const line = value.slice(lineStart, lineEnd);

  const num = line.match(NUMBERED_RE) || line.match(/^(\s*)(\d+)[.)]\s*$/);
  const bul = line.match(BULLET_RE) || line.match(/^(\s*)[-*•]\s*$/);
  if (!num && !bul) return null;

  const itemText = num ? (num[3] ?? '') : (bul![2] ?? '');
  if (itemText.trim() === '') {
    // Item kosong -> keluar dari daftar
    const newValue = value.slice(0, lineStart) + value.slice(lineEnd);
    return { value: newValue, caret: lineStart };
  }

  const indent = (num || bul)![1];
  const marker = num ? `${indent}${parseInt(num[2], 10) + 1}. ` : `${indent}- `;
  let newValue = value.slice(0, caret) + '\n' + marker + value.slice(caret);
  let newCaret = caret + 1 + marker.length;

  if (num) {
    // Nomori ulang item di bawahnya (misal menyisipkan item di tengah daftar)
    const idx = newValue.slice(0, newCaret).split('\n').length - 1;
    const renum = renumberRun(newValue.split('\n'), idx);
    newValue = renum.join('\n');
    const lineOffset = renum.slice(0, idx).reduce((sum, l) => sum + l.length + 1, 0);
    const m = renum[idx].match(NUMBERED_RE);
    newCaret = lineOffset + (m ? renum[idx].length - m[3].length : marker.length);
  }
  return { value: newValue, caret: newCaret };
}

/** Rapikan semua daftar bernomor di teks: tiap rangkaian dinomori berurutan
 *  mulai dari nomor item pertamanya. */
export function renumberAll(value: string): string {
  let lines = value.split('\n');
  let prevWasList = false;
  for (let i = 0; i < lines.length; i++) {
    const isNum = NUMBERED_RE.test(lines[i]);
    if (isNum && !prevWasList) lines = renumberRun(lines, i);
    prevWasList = isNum || (prevWasList && /^\s+\S/.test(lines[i]));
  }
  return lines.join('\n');
}

/** Ubah teks tempelan dari Excel / Google Sheets / Word (dipisah tab) jadi baris tabel. */
export function parsePastedTable(text: string): string[][] {
  const rows = text.replace(/\r\n/g, '\n').replace(/\n$/, '').split('\n');
  return rows.map((r) => r.split('\t').map((c) => c.trim()));
}
