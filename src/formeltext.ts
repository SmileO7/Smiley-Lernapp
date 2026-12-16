export type Stueck = { art: 'text' | 'formel' | 'block'; inhalt: string }

// $$...$$ = Block, $...$ = Formel im Text. Ein einzelnes $ ohne Gegenstück bleibt Text.
const MUSTER = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g

export function teileText(text: string): Stueck[] {
  const stuecke: Stueck[] = []
  let ende = 0
  for (const treffer of text.matchAll(MUSTER)) {
    if (treffer.index > ende) {
      stuecke.push({ art: 'text', inhalt: text.slice(ende, treffer.index) })
    }
    if (treffer[1] !== undefined) {
      stuecke.push({ art: 'block', inhalt: treffer[1] })
    } else {
      stuecke.push({ art: 'formel', inhalt: treffer[2] })
    }
    ende = treffer.index + treffer[0].length
  }
  if (ende < text.length) {
    stuecke.push({ art: 'text', inhalt: text.slice(ende) })
  }
  return stuecke
}
