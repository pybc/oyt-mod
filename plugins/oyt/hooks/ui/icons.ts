export const ICON = 26

const MARKS = {
  stop: '<rect class="bad" x="8.5" y="8.5" width="9" height="9" rx="2"/>',
  again: '<path class="line" d="M18 13a5 5 0 1 1-1.6-3.7M17.2 6.4v3.2H14"/>',
  result: '<path class="line" d="M8.5 9.5h9M8.5 13h9M8.5 16.5h5.5"/>',
  close: '<path class="line" d="M9.5 9.5l7 7M16.5 9.5l-7 7"/>',
}

export const iconSvg = (kind: keyof typeof MARKS): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${ICON}" height="${ICON}" viewBox="0 0 ${ICON} ${ICON}">
<style>.disc{fill:#ecebe8}.line{fill:none;stroke:#55555a;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.bad{fill:#d0453f}
@media (prefers-color-scheme: dark){.disc{fill:#232325}.line{stroke:#c9c9ce}.bad{fill:#f0625c}}</style>
<circle class="disc" cx="13" cy="13" r="12"/>${MARKS[kind]}</svg>`
