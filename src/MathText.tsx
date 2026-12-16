import katex from 'katex'
import { teileText } from './formeltext'

function formelHtml(tex: string, block: boolean): string {
  return katex.renderToString(tex, { throwOnError: false, displayMode: block })
}

export default function MathText({ text }: { text: string }) {
  return (
    <div className="mathtext">
      {teileText(text).map((s, i) =>
        s.art === 'text' ? (
          <span key={i}>{s.inhalt}</span>
        ) : (
          <span
            key={i}
            className={s.art === 'block' ? 'formel-block' : undefined}
            dangerouslySetInnerHTML={{ __html: formelHtml(s.inhalt, s.art === 'block') }}
          />
        ),
      )}
    </div>
  )
}
