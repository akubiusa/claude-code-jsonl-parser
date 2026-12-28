import type { Finding } from './validate'

/** Occurrence counts keyed by type, then by `kind` or `kind field`. */
export type Summary = Map<
  string,
  Map<string, { count: number; sample?: string }>
>

export function addToSummary(summary: Summary, findings: Finding[]): void {
  for (const { type, kind, field, message } of findings) {
    const labels =
      summary.get(type) ?? new Map<string, { count: number; sample?: string }>()
    summary.set(type, labels)
    const label = field === undefined ? kind : `${kind} ${field}`
    const entry = labels.get(label) ?? {
      count: 0,
      // Only this kind's label does not say what is wrong.
      sample: kind === 'schema-mismatch' ? message : undefined,
    }
    entry.count++
    labels.set(label, entry)
  }
}

/** Returns the report as output lines; each type block starts with `''`. */
export function formatSummary(summary: Summary): string[] {
  const byName = <T>([a]: [string, T], [b]: [string, T]) => a.localeCompare(b)
  return [...summary].toSorted(byName).flatMap(([type, labels]) => {
    let total = 0
    for (const { count } of labels.values()) total += count
    return [
      '',
      `[${type}] ${total} finding(s)`,
      ...[...labels]
        .toSorted(byName)
        .map(
          ([label, { count, sample }]) =>
            `  ${label}: ${count}${sample === undefined ? '' : ` (e.g. ${sample})`}`
        ),
    ]
  })
}
