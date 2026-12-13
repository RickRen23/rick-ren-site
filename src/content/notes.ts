export type NoteBlock = {
  kind: "heading" | "paragraph" | "statement" | "equation";
  text: string;
  label?: string;
};

export type NotebookNote = {
  id: string;
  title: string;
  description: string;
  course: string;
  date: string;
  tags: string[];
  sourceUrl: string;
  sectionUrl: string;
  blocks: NoteBlock[];
};

export const notebookUrl = "https://rickren23.github.io/Rick-s-Math-Note/";

// Curated excerpts from Rick's published notebook. Keep the notebook as the
// canonical source; these small, local excerpts also work without a live embed.
export const notebookNotes: NotebookNote[] = [
  {
    id: "normed-spaces",
    title: "From the Real Line to Normed Spaces",
    description: "What survives when analysis leaves the real line — and why compactness has to come with us.",
    course: "MAT158",
    date: "2026-11-07",
    tags: ["Advanced Calculus", "analysis", "topology", "compactness", "infinite dimension", "紧致性", "无限维"],
    sourceUrl: `${notebookUrl}mat158/from-the-real-line-to-normed-spaces`,
    sectionUrl: `${notebookUrl}mat158/from-the-real-line-to-normed-spaces#16-the-package-unpacked`,
    blocks: [
      { kind: "heading", text: "The package, unpacked" },
      { kind: "paragraph", text: "On the real line the interval [a,b] is both connected and compact, which is why the split is invisible at first. The intermediate value theorem uses connectedness; the extreme value theorem uses compactness." },
      { kind: "statement", label: "Connectedness", text: "The intermediate value theorem is a theorem about connectedness, not about compactness. The space ℝ is connected but not compact, and IVT holds on ℝ." },
      { kind: "statement", label: "Compactness", text: "If K is compact and f : K → ℝ is continuous, then f is bounded and attains its maximum and minimum on K." },
      { kind: "paragraph", text: "In ℝⁿ, “closed and bounded” is equivalent to compactness. Their equivalence with compactness is a finite-dimensional accident. In infinite dimensions it collapses." },
      { kind: "heading", text: "What fails in infinite dimension?" },
      { kind: "paragraph", text: "The closed unit ball of an infinite-dimensional normed space is not compact. In ℓ², the orthonormal basis has no convergent subsequence: different basis vectors remain a fixed distance apart." },
      { kind: "equation", text: "‖eₙ − eₘ‖ = √2  (n ≠ m)" },
      { kind: "paragraph", text: "The correct response is not to abandon the theorems but to isolate the hypothesis they need and to find other ways of verifying it. That hypothesis is compactness." },
      { kind: "statement", label: "The next question", text: "Weak topologies, equicontinuity, and minimizing sequences recover enough convergence to make existence proofs possible again." },
    ],
  },
  {
    id: "compactness",
    title: "Exploring the definition of Compactness",
    description: "Following Bolzano–Weierstrass back to the finite-subcover property, one proof at a time.",
    course: "MAT158",
    date: "2026-11-11",
    tags: ["Advanced Calculus", "compactness", "Bolzano–Weierstrass", "metric spaces", "proofs", "紧致性", "证明"],
    sourceUrl: `${notebookUrl}mat158/exploring-the-definition-of-compactness`,
    sectionUrl: `${notebookUrl}mat158/exploring-the-definition-of-compactness`,
    blocks: [
      { kind: "heading", text: "Start with the proof" },
      { kind: "paragraph", text: "First, we observe the proof of Bolzano–Weierstrass in ℝⁿ, then try to extract the pattern, then extend it to infinite-dimensional space." },
      { kind: "statement", label: "The finite-subcover property", text: "Let A be a subset of a metric space. If every open cover of A has a finite subcover, then every sequence in A has a subsequence converging to a point of A." },
      { kind: "heading", text: "Step 1 · Find a limit point" },
      { kind: "paragraph", text: "Suppose an infinite subset E of A has no limit point in A. Every point has a neighbourhood containing at most one point of E. These neighbourhoods cover A. A finite subcover would then contain only finitely many points of E — a contradiction." },
      { kind: "heading", text: "Step 2 · Extract a subsequence" },
      { kind: "paragraph", text: "Consider the value set of a sequence in A. If it is finite, some value occurs infinitely often, giving a constant subsequence. If it is infinite, use a limit point and choose successively closer terms, with strictly increasing indices." },
      { kind: "equation", text: "d(xₙₖ, x) < 1/k  ⇒  xₙₖ → x" },
      { kind: "statement", label: "In metric spaces", text: "Compactness and sequential compactness are equivalent. The point is to understand why a finite-cover property can force a convergent subsequence to exist." },
      { kind: "paragraph", text: "The full notebook follows the converse direction as well, and connects the definition to the passage from finite-dimensional analysis to normed spaces." },
    ],
  },
  {
    id: "analysis-problems",
    title: "Midterm 1 revision & practice Questions",
    description: "Limits, Cauchy sequences, and uniform continuity. Change a hypothesis; look for a counterexample.",
    course: "MAT158",
    date: "2026-10-20",
    tags: ["Advanced Calculus", "real analysis", "sequence limits", "Cauchy sequences", "uniform continuity", "习题", "一致连续"],
    sourceUrl: `${notebookUrl}mat158/midterm-1-revision--and--practice-questions`,
    sectionUrl: `${notebookUrl}mat158/midterm-1-revision--and--practice-questions#problem-2`,
    blocks: [
      { kind: "heading", text: "Limits & uniform continuity" },
      { kind: "statement", label: "Problem 2 · Cluster points", text: "Let (aₙ) be a bounded sequence of real numbers. Prove that the following statements are equivalent: the sequence converges; every convergent subsequence has the same limit; the sequence has exactly one cluster point." },
      { kind: "paragraph", text: "Furthermore, give an example to show that if “(aₙ) is bounded” is omitted, having the same limit for all convergent subsequences does not imply convergence of the original sequence." },
      { kind: "statement", label: "Hint", text: "The Bolzano–Weierstrass theorem may be used." },
      { kind: "heading", text: "Watch the quantifiers" },
      { kind: "paragraph", text: "In the Cauchy-sequence problem, the cutoff N must be chosen uniformly for all subsequences and cannot depend on the choice of subsequence. This is a quantitative strengthening of saying that adjacent terms of every subsequence get closer." },
      { kind: "equation", text: "∀ ε > 0, ∃ N, ∀ m,n ≥ N : |aₘ − aₙ| < ε" },
      { kind: "statement", label: "Problem 5 · Uniform continuity", text: "Explore the equivalence, on (0,1), between uniform continuity and mapping every Cauchy sequence to a Cauchy sequence. Then show why the reverse implication need not hold when (0,1) is replaced by ℝ." },
      { kind: "paragraph", text: "The complete problem set contains ten problems, with counterexamples that locate exactly which hypotheses each theorem needs." },
    ],
  },
];

export function findNote(id: string) {
  return notebookNotes.find((note) => note.id === id);
}
