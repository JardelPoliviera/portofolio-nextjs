import { parseTextBlocks } from '@/lib/laprak-list';

/** Teks laprak: paragraf biasa + daftar bernomor / poin yang rapi
 *  (baris yang terlipat tetap sejajar dengan teks, bukan dengan nomornya). */
export function LaprakText({ content, className = '' }: { content: string; className?: string }) {
  const blocks = parseTextBlocks(content);
  return (
    <div className={`flex flex-col gap-3 leading-relaxed font-medium ${className}`}>
      {blocks.map((b, i) => {
        if (b.kind === 'ol') {
          return (
            <ol key={i} start={b.items[0]?.number} className="list-decimal pl-7 flex flex-col gap-1.5 marker:font-bold marker:text-[#1ED760]">
              {b.items.map((it, j) => (
                <li key={j} value={it.number} className="pl-1.5 text-justify whitespace-pre-wrap">
                  {it.text}
                </li>
              ))}
            </ol>
          );
        }
        if (b.kind === 'ul') {
          return (
            <ul key={i} className="list-disc pl-7 flex flex-col gap-1.5 marker:text-[#1ED760]">
              {b.items.map((it, j) => (
                <li key={j} className="pl-1.5 text-justify whitespace-pre-wrap">
                  {it}
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="text-justify whitespace-pre-wrap">
            {b.text}
          </p>
        );
      })}
    </div>
  );
}

/** Tabel laprak. Baris pertama jadi header bila `header` true. */
export function LaprakTable({
  rows,
  header = true,
  caption,
}: {
  rows: string[][];
  header?: boolean;
  caption?: string;
}) {
  if (!rows?.length) return null;
  const colCount = Math.max(...rows.map((r) => r.length));
  const pad = (r: string[]) => [...r, ...Array(colCount - r.length).fill('')];
  const head = header ? rows[0] : null;
  const body = header ? rows.slice(1) : rows;
  const border = { borderColor: 'var(--l-border, rgba(255,255,255,0.15))' };

  return (
    <figure className="m-0">
      {caption && <figcaption className="text-center font-bold mb-3">{caption}</figcaption>}
      <div className="overflow-x-auto rounded-2xl border" style={border}>
        <table className="w-full border-collapse text-sm">
          {head && (
            <thead>
              <tr className="bg-[#1ED760]/15">
                {pad(head).map((c, i) => (
                  <th key={i} className="border px-4 py-2.5 text-left font-bold align-top whitespace-pre-wrap" style={border}>
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {body.map((r, i) => (
              <tr key={i} className="even:bg-black/5">
                {pad(r).map((c, j) => (
                  <td key={j} className="border px-4 py-2.5 align-top whitespace-pre-wrap" style={border}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
