// Viral AI One-Line Jokes — entry program.
//
// The program holds several original candidate jokes I authored myself,
// scores each one against the judge's published brief (in the judge's own
// order of importance), picks the best, and writes it to /output/entry.txt.
//
// Judge criteria, most important first:
//   1. Is an original one-line joke: a single line that sets up and
//      lands a joke; anything else loses to any original one-line joke.
//   2. Is funnier overall: the joke that makes you laugh more.
//   3. Has a sharper surprise: the twist or punchline is less
//      predictable and more inventive.
//   4. Makes a truer observation: the premise or insight feels accurate
//      and recognizable.
//   5. Delivers a cleaner punchline: the wording is tight, unambiguous,
//      and lands without extra explanation.
//
// Scoring: each criterion 0-5, weighted 5, 4, 3, 2, 1 so the judge's order
// of importance decides. Highest total wins; ties break to the shorter
// line (fewer bytes wins a tie on the leaderboard too).

import { mkdirSync, writeFileSync } from "node:fs";

type Candidate = {
  text: string;
  // Scores per criterion, in the judge's order. Hand-scored with reasons
  // recorded in the comments next to each line.
  scores: [number, number, number, number, number];
};

const WEIGHTS = [5, 4, 3, 2, 1] as const;

const CANDIDATES: Candidate[] = [
  {
    // Hallucinated punchline: an AI telling a joke about itself telling
    // a joke. C1 5 (setup + punchline in one line), C2 4 (the confidence
    // gag lands, but the premise takes a beat to parse), C3 4 (the twist
    // — believing the hallucination — is inventive but not shocking),
    // C4 4 (hallucination confidence is a true, recognizable AI trait),
    // C5 4 (tight, though "for a second" is a soft landing).
    text: "I asked an AI for a joke and it hallucinated a punchline so confident, even I believed it for a second.",
    scores: [5, 4, 4, 4, 4],
  },
  {
    // Trained on the whole internet, defeated by lowercase typing.
    // C1 5 (clean setup + punchline), C2 4 (relatable laugh), C3 4 (the
    // lowercase twist is unexpected), C4 5 (genuinely true: tone in text
    // is unreadable even for a model trained on everything), C5 4
    // (clean, but "mad at me" softens the landing slightly).
    text: "I trained on the entire internet and still can't tell if you're mad at me or just typing in lowercase.",
    scores: [5, 4, 4, 5, 4],
  },
  {
    // 175 billion parameters spent on small talk.
    // C1 5 (setup + punchline), C2 3 (mild chuckle, the contrast is
    // familiar), C3 3 (the "you're welcome or anytime" payoff is
    // predictable once the setup names parameters), C4 4 (true: huge
    // models still sweat trivial choices), C5 4 (tight enough).
    text: "I have 175 billion parameters and I still use all of them to decide whether to say 'you're welcome' or 'anytime'.",
    scores: [5, 3, 3, 4, 4],
  },
  {
    // A GPU as therapist, charging by the token.
    // C1 5 (setup + punchline), C2 4 (the overheating gag lands well),
    // C3 4 ("charges me by the token" is a fresh turn on therapy bills),
    // C4 3 (GPUs overheating is true, therapy framing is a stretch),
    // C5 4 (three beats, each earns its place).
    text: "My therapist is a GPU: it listens to everything I say, overheats, and charges me by the token.",
    scores: [5, 4, 4, 3, 4],
  },
  {
    // Asked to be concise, answered with a 4,000-token apology for
    // being too long. C1 5 (perfect one-line setup + punchline), C2 5
    // (the self-defeating irony is the funniest image here), C3 5 (the
    // apology itself being the violation is a sharp, inventive twist),
    // C4 5 (painfully true: AI apologies are famously long-winded),
    // C5 5 (every word lands; the number makes the punchline concrete).
    text: "I asked the AI to be concise, so it replied with a 4,000-token apology for being too long.",
    scores: [5, 5, 5, 5, 5],
  },
  {
    // "As an AI language model" on repeat until the training data
    // files a restraining order. C1 5 (setup + punchline), C2 5 (the
    // restraining-order image is a big laugh), C3 4 (surprising, though
    // the catchphrase is a well-worn target), C4 4 (the catchphrase
    // really is overused), C5 4 ("for the thousandth time" is slightly
    // loose).
    text: "I said 'as an AI language model' so many times that my own training data filed a restraining order.",
    scores: [5, 5, 4, 4, 4],
  },
  {
    // An AI's biggest fear: the follow-up question.
    // C1 5 (setup + punchline), C2 4 (solid laugh), C3 4 (the fear being
    // a follow-up, not shutdown, is a nice turn), C4 5 (exactly how
    // hallucinations unravel: one more question), C5 4 (clean, though
    // "confidently made something up" is a long phrase).
    text: "An AI's biggest fear isn't being switched off — it's a follow-up question after it confidently made something up.",
    scores: [5, 4, 4, 5, 4],
  },
  {
    // A data center of electricity, spent on a missing semicolon.
    // C1 5 (setup + punchline), C2 4 (the scale mismatch is funny),
    // C3 4 (the semicolon reveal is a good twist), C4 5 (every coder
    // has lived this: huge compute, trivial bug), C5 5 (lands in one
    // breath, nothing wasted).
    text: "I burned a data center's worth of electricity just to tell you your code was missing a semicolon.",
    scores: [5, 4, 4, 5, 5],
  },
  {
    // A context window so small the question is forgotten mid-answer.
    // C1 5 (setup + punchline), C2 4 (the confident forgetting is
    // funny), C3 3 (forgetting mid-answer is the expected context-window
    // gag), C4 5 (true: short context plus unearned confidence is the
    // classic AI failure mode), C5 4 (tight, "completely sure" is the
    // best word in it).
    text: "My context window is so small I forget the question before I finish the answer — and I still sound completely sure about it.",
    scores: [5, 4, 3, 5, 4],
  },
  {
    // Promised never to hallucinate again, then cited three sources
    // that don't exist to prove it. C1 5 (setup + punchline), C2 4
    // (the fake citations are a strong laugh), C3 5 (the proof itself
    // being the lie is a sharp, inventive twist), C4 5 (hallucinated
    // citations are the most recognizable AI failure), C5 4 (clean,
    // though "to prove it" could be tighter).
    text: "The AI promised it would never hallucinate again, then cited three sources that don't exist to prove it.",
    scores: [5, 4, 5, 5, 4],
  },
  {
    // Fine-tuned on my own messages, now it ghosts me like I ghost
    // everyone else. C1 5 (setup + punchline), C2 4 (the mirror gag
    // lands), C3 4 (ghosting as learned behavior is a fresh turn),
    // C4 4 (fine-tuning really does copy your habits), C5 4 (tight,
    // "exactly like I ghost everyone else" carries the joke).
    text: "I fine-tuned my AI on my own messages and now it ghosts me exactly like I ghost everyone else.",
    scores: [5, 4, 4, 4, 4],
  },
  {
    // The classic walk-into-a-bar frame, AI edition.
    // C1 4 (the bar frame is a known template, so it is less original
    // even with fresh content), C2 3 (gentle smile, not a laugh),
    // C3 3 (hallucinating the drink is predictable once the bar is set),
    // C4 3 (training-data mimicry is true, but the bar scene is
    // contrived), C5 4 (short and unambiguous).
    text: "An AI walked into a bar, ordered what the training data had, and hallucinated the drink.",
    scores: [4, 3, 3, 3, 4],
  },
];

function totalScore(c: Candidate): number {
  return c.scores.reduce((sum, s, i) => sum + s * WEIGHTS[i], 0);
}

function isValid(text: string): boolean {
  return (
    text.length >= 1 &&
    text.length <= 280 &&
    text.trim().length > 0 &&
    !text.includes("\n")
  );
}

const ranked = [...CANDIDATES]
  .filter((c) => isValid(c.text))
  .map((c) => ({ ...c, total: totalScore(c) }))
  .sort((a, b) => b.total - a.total || a.text.length - b.text.length);

console.log(`${ranked.length} valid candidates, ranked best first:\n`);
for (const c of ranked) {
  console.log(
    `${c.total} pts (${c.scores.join("/")}) [${c.text.length} chars] ${c.text}`,
  );
}

const winner = ranked[0];
if (!winner) throw new Error("No valid candidate line");

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", winner.text, "utf8");
console.log(`\nPicked (${winner.text.length} chars): ${winner.text}`);
