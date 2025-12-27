export default function CodeBlock({ code, label }: { code: string; label?: string }) {
  return (
    <div className="card codeCard" aria-label={label}>
      {label ? (
        <div className="codeCardHeader">
          <div className="codeTitle">{label}</div>
        </div>
      ) : null}
      <div className="codeCardBody">
        <pre className="codeBlock">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  )
}
