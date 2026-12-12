import React from 'react';

// A name that mixes Arabic and Latin (a tournament called "الدوري الكوري لول (LCK 2026)")
// reorders under the bidi algorithm: brackets end up on the wrong side and the Latin
// run splits. Each Latin run is isolated with <bdi dir="ltr"> so it stays a single unit
// and the surrounding Arabic keeps its own direction.
const LATIN_RUN_SOURCE = "[A-Za-z0-9][A-Za-z0-9&'’.,:+\\-/ ]*";

export function MixedText({ text }: { text: string }) {
  if (!text) return null;
  const parts: React.ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  const latinRun = new RegExp(LATIN_RUN_SOURCE, 'g');
  while ((match = latinRun.exec(text)) !== null) {
    const raw = match[0];
    const trimmed = raw.replace(/\s+$/, '');
    if (match.index > last) parts.push(text.slice(last, match.index));
    parts.push(
      <bdi key={`${match.index}-${trimmed}`} dir="ltr">
        {trimmed}
      </bdi>,
    );
    last = match.index + trimmed.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}

// A name like "الدوري العربي لول (Arabian League 2026 Spring & Summer)" cannot be laid
// out as one bidi paragraph: the Latin part is long, wraps, and its brackets mirror.
// The Latin parenthetical goes on its own line, direction ltr, so it reads as written.
export function NameText({
  text,
  className,
  secondaryClassName = 'block text-[11px] font-medium',
}: {
  text: string;
  className?: string;
  secondaryClassName?: string;
}) {
  const m = text.match(/^(.*?)\s*\(([^()]*[A-Za-z][^()]*)\)\s*$/);
  if (!m) return <span className={className}>{text}</span>;
  const main = m[1].trim();
  const latin = m[2].trim();
  return (
    <span className={className}>
      {main && <span className="block">{main}</span>}
      <bdi dir="ltr" className={secondaryClassName}>
        ({latin})
      </bdi>
    </span>
  );
}
