// Guards against LLM replies that are reasoning prose instead of search queries. One such reply once
// became a multi-thousand-character "query" that human-like typing then spent two hours entering.

const META_TEXT =
    /\b(the user|json|array of|i need to|i'll|i will|let me|we need|here (?:are|is)|the output|in the format|as requested|wants? (?:a|an|the))\b/i

/** True when `query` looks like something a person would type into a search box. */
export function isPlausibleSearchQuery(query: unknown): query is string {
    if (typeof query !== 'string') return false
    const q = query.trim()
    if (q.length < 2 || q.length > 90) return false
    if (/[\r\n{}[\]]/.test(q)) return false
    if (q.split(/\s+/).length > 12) return false
    if (q.endsWith(':')) return false
    return !META_TEXT.test(q)
}

/**
 * Keeps only plausible queries (and plausible related terms). Throws when too few survive, so the
 * caller moves on to the next model instead of searching with junk.
 */
export function cleanQueryList<T extends { topic: string; related?: string[] }>(items: T[], desiredCount: number): T[] {
    const kept = items
        .filter(item => isPlausibleSearchQuery(item?.topic))
        .map(item => ({ ...item, topic: item.topic.trim(), related: (item.related ?? []).filter(isPlausibleSearchQuery) }))

    const minimum = Math.min(3, Math.max(1, desiredCount))
    if (kept.length < minimum) {
        throw new Error(`LLM reply had ${kept.length}/${items.length} usable queries (prose or malformed output)`)
    }
    return kept
}
