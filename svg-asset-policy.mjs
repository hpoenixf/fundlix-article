// Keep the four architecture overview diagrams directly addressable as static
// files in both languages, including the smaller SVGs. Leave the default Vite
// inlining policy unchanged for every unrelated asset.
export function architectureDiagramInlining(file) {
  const normalized = file.replaceAll('\\', '/')
  return /(?:^|\/)visuals\/(?:en\/)?agent-architecture-uncertainty-and-complexity\/(?:interference|feedback-window|delivery-cutoff|case-mix)\.svg$/.test(normalized)
    ? false
    : undefined
}
