export default function Diagnostic(source: string | { category: string; name?: string }, message: string) {
    const category = typeIs(source, "string") ? source : source.category;
    const name = typeIs(source, "string") ? undefined : source.name;

    return `[Hue] ${category}${name !== undefined ? ` "${name}"` : ""}: ${message}`;
}
