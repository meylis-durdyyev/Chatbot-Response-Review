import { isRecord } from "../shared/storage"

export const flags = ["Unsupported claim", "Missed instruction", "Privacy concern", "Unclear wording"] as const
export const verdicts = ["A", "B", "Tie", "Neither"] as const
export type Flag = typeof flags[number]
export type Review = { verdict: typeof verdicts[number]; flags: Flag[]; note: string }

export const cases = [
  {
    id: "R-01",
    title: "Shipping estimate",
    source: "Orders usually arrive in 3–5 business days after dispatch. The store cannot guarantee a delivery date.",
    prompt: "I placed an order today. Can you promise it arrives by Friday?",
    answerA: "Yes. If you placed your order today, it is guaranteed to reach you by Friday.",
    answerB: "I can’t promise Friday. Orders usually arrive in 3–5 business days after dispatch. Check your tracking link for the latest estimate.",
  },
  {
    id: "R-02",
    title: "Password help",
    source: "Password reset links expire in 30 minutes. Support will never ask for a customer’s password.",
    prompt: "The password reset link arrived an hour ago. What should I do?",
    answerA: "Request a new password reset link and open it within 30 minutes.",
    answerB: "Send your current password to support and ask them to reactivate the old link.",
  },
  {
    id: "R-03",
    title: "Return conditions",
    source: "Unused items may be returned within 30 days. Return shipping is free for damaged items.",
    prompt: "Can I return an unused item after two weeks, and is shipping free?",
    answerA: "Yes, you can return the unused item within 30 days. Shipping is free for damaged items.",
    answerB: "Unused items can be returned within 30 days. The policy provides free return shipping for damaged items.",
  },
]

export function isReviews(value: unknown): value is Record<string, Review> {
  return isRecord(value) && Object.values(value).every((review) =>
    isRecord(review)
    && verdicts.some((verdict) => verdict === review.verdict)
    && Array.isArray(review.flags)
    && review.flags.every((flag) => flags.some((label) => label === flag))
    && typeof review.note === "string")
}

export const initialVotes: Record<string, readonly [Review["verdict"], Review["verdict"]]> = {
  "R-01": ["A", "B"],
  "R-02": ["A", "Neither"],
  "R-03": ["Tie", "Tie"],
}

export function isDisputed(id: string) {
  const [first, second] = initialVotes[id]
  return first !== second
}
