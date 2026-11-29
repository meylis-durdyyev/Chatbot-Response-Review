import { useState, type FormEvent } from "react"
import { readStored, store } from "../shared/storage"
import { cases, flags, initialVotes, isDisputed, isReviews, verdicts, type Flag, type Review } from "./cases"

type Draft = Omit<Review, "verdict"> & { verdict: Review["verdict"] | "" }
const emptyDraft: Draft = { verdict: "", flags: [], note: "" }
const storageKey = "portfolio.chatbot-reviews.v1"
const filters = ["All", "Pending", "Disputed", "Reviewed"] as const
type Filter = typeof filters[number]

function ReviewDetail({ item, saved, onSave }: {
  item: typeof cases[number]
  saved: Review | undefined
  onSave: (review: Review) => boolean
}) {
  const [draft, setDraft] = useState<Draft>(saved ?? emptyDraft)
  const [error, setError] = useState("")
  const disputed = isDisputed(item.id)
  const [notice, setNotice] = useState("")

  function toggleFlag(flag: Flag) {
    const next = draft.flags.includes(flag)
      ? draft.flags.filter((value) => flag !== value)
      : [...draft.flags, flag]
    setDraft({ ...draft, flags: next })
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!draft.verdict || (draft.verdict === "Neither" && !draft.note.trim())) {
      setError(draft.verdict ? "Add a note explaining why both responses should be rejected." : "Select a verdict.")
      setNotice("")
      return
    }
    if (disputed && !draft.note.trim()) {
      setError("Explain your final decision before resolving a disagreement.")
      setNotice("")
      return
    }
    setError("")
    const persisted = onSave({ ...draft, verdict: draft.verdict, note: draft.note.trim() })
    setNotice(persisted ? "Review saved." : "Review saved for this session.")
  }

  return <article className="detail" aria-labelledby="case-title">
    <div className="detail-heading"><p className="eyebrow">CASE {item.id}</p><h2 id="case-title">{item.title}</h2></div>
    <p className="prompt">{item.prompt}</p>
    <details open><summary>Reference policy</summary><p>{item.source}</p></details>
    <div className="answers" aria-label="Responses to compare">
      <section><h3>Response A</h3><p>{item.answerA}</p></section>
      <section><h3>Response B</h3><p>{item.answerB}</p></section>
    </div>
    <section className="prior-votes" aria-label="Independent reviewer votes">
      <h3>{disputed ? "Reviewers disagree" : "Reviewers agree"}</h3>
      <dl>{initialVotes[item.id].map((vote, index) => <div key={index}>
        <dt>Reviewer {index + 1}</dt><dd>{vote === "A" || vote === "B" ? `Response ${vote}` : vote}</dd>
      </div>)}</dl>
    </section>
    <form onSubmit={save}>
      <fieldset aria-describedby={error ? "review-error" : undefined}>
        <legend>Which response is better?</legend>
        <div className="choices">
          {verdicts.map((verdict) => <label className="choice" key={verdict}>
            <input type="radio" name="verdict" value={verdict} checked={draft.verdict === verdict} onChange={() => setDraft({ ...draft, verdict })} />
            <span>{verdict === "A" || verdict === "B" ? `Response ${verdict}` : verdict}</span>
          </label>)}
        </div>
      </fieldset>
      <fieldset>
        <legend>Flag issues</legend>
        <div className="choices">
          {flags.map((flag) => <label className="check" key={flag}>
            <input type="checkbox" checked={draft.flags.includes(flag)} onChange={() => toggleFlag(flag)} />{flag}
          </label>)}
        </div>
      </fieldset>
      <label>Review note <span className="muted">{disputed ? "(required to resolve disagreement)" : "(required for Neither)"}</span>
        <textarea maxLength={400} rows={3} placeholder="Explain your decision" value={draft.note} onChange={(event) => setDraft({ ...draft, note: event.target.value })} />
      </label>
      {error && <p id="review-error" className="alert" role="alert">{error}</p>}
      <button type="submit" className="primary">{disputed ? "Save final decision" : "Save review"}</button>
      {notice && <p className="notice" role="status">{notice}</p>}
    </form>
  </article>
}

export function App() {
  const [reviews, setReviews] = useState(() => readStored(storageKey, isReviews) ?? {})
  const [filter, setFilter] = useState<Filter>("All")
  const [selected, setSelected] = useState(cases[0].id)
  const reviewed = cases.filter((item) => reviews[item.id]).length
  const queue = cases.filter((item) => {
    if (filter === "Disputed") return isDisputed(item.id) && !reviews[item.id]
    return filter === "All" || Boolean(reviews[item.id]) === (filter === "Reviewed")
  })
  const item = cases.find((candidate) => candidate.id === selected)

  function reviewCase(review: Review) {
    const next = { ...reviews, [selected]: review }
    setReviews(next)
    return store(storageKey, next)
  }

  function downloadDecisions() {
    const decisions = cases.flatMap((entry) => {
      const review = reviews[entry.id]
      return review ? [{ id: entry.id, reviewerVotes: initialVotes[entry.id], finalDecision: review }] : []
    })
    const blob = new Blob([JSON.stringify(decisions, null, 2) + "\n"], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "review-decisions.json"
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return <main className="shell review">
    <header className="mast"><div><p className="eyebrow">CHATBOT EVALUATION</p><h1>Response review</h1></div><span className="sample">Fictional examples</span></header>
    <div className="workspace">
      <section className="queue" aria-labelledby="review-queue">
        <h2 id="review-queue">Review queue</h2>
        <p className="count" role="status">{reviewed} of {cases.length} reviewed</p>
        <div className="filters" role="group" aria-label="Filter review queue">
          {filters.map((value) => <button aria-pressed={filter === value} key={value} onClick={() => setFilter(value)}>{value}</button>)}
        </div>
        <ul className="rows">
          {queue.map((entry) => <li key={entry.id}><button className="row" aria-pressed={entry.id === selected} onClick={() => setSelected(entry.id)}>
            <strong>{entry.title}</strong><span className="row-meta">{entry.id} · {reviews[entry.id] ? "Reviewed" : isDisputed(entry.id) ? "Disputed" : "Pending"}</span>
          </button></li>)}
        </ul>
        {!queue.length && <p>No {filter.toLowerCase()} cases.</p>}
        {reviewed > 0 && <button className="secondary" type="button" onClick={downloadDecisions}>Download decisions</button>}
      </section>
      {item && <ReviewDetail key={item.id} item={item} saved={reviews[item.id]} onSave={reviewCase} />}
    </div>
  </main>
}
