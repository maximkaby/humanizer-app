// Word lists and thresholds for the Detailed Scores (metrics.ts). English only, lowercase.
// Tune these, not the formulas, when the scores look off.

/*
 * Both lists come from blader/humanizer (SKILL.md, the "Watch for" lines), which collects them
 * from Wikipedia's "Signs of AI writing". Entries common in human writing too (actually, key,
 * quietly, valuable, featuring, offers, marks, refers to, associated with, linked to, let me know)
 * and templates that need more than a text search ("not X but Y") are left out.
 * https://github.com/blader/humanizer — MIT License, Copyright (c) 2025 Siqi Chen.
 */

/** Stock phrases, counted per sentence by `writingStyleScore`. Section numbers are SKILL.md's. */
export const AI_STOCK_PHRASES = [
  // §2 One-line closers
  'that is the real win',
  'that distinction matters',
  'read that again',
  'let that sink in',
  'this shows the importance of',
  'the message was clear',
  // §3 Sayings that sound deep
  'the real question is',
  'at its core',
  'in reality',
  'what really matters',
  'fundamentally',
  'the deeper issue',
  'the heart of the matter',
  // §4 Staged run-up before the point
  "let's dive in",
  "let's explore",
  "let's break this down",
  "here's what you need to know",
  "now let's look at",
  'without further ado',
  'heads up',
  'quick note',
  "here's the thing",
  'the thing is',
  "let's be honest",
  'real talk',
  'the hard part is',
  'the part that matters is',
  // §5 Arguing with no one
  "this isn't about",
  "i'm not saying",
  'to be clear',
  "don't get me wrong",
  'this is not to say',
  'a tempting approach would be',
  'one might be tempted to',
  'an obvious approach would be',
  'it would be easy to just',
  // §9 Stacked qualifiers
  'to be fair',
  "it's also possible",
  'could potentially',
  'might arguably',
  'in some cases it may',
  // §12 Overused AI words (multi-word)
  'align with',
  'deep dive',
  // §13 Inflated significance
  'stands as a testament',
  'a pivotal moment',
  'a crucial moment',
  'plays a key role',
  'underscores its importance',
  'reflects a broader',
  'enduring legacy',
  'lasting legacy',
  'setting the stage for',
  'evolving landscape',
  'indelible mark',
  'despite these challenges',
  'continues to thrive',
  'the future looks bright',
  'exciting times ahead',
  'a step in the right direction',
  // §16 Sales language
  'commitment to',
  'natural beauty',
  'in the heart of',
  'diverse array',
  // §17 Borrowed authority
  'experts argue',
  'observers have cited',
  'industry reports',
  'some critics',
  // §18 Avoiding is, are, and has
  'serves as',
  'stands as',
  'functions as',
  'operates as',
  // §22 Chatbot residue
  'i hope this helps',
  'great question',
  "you're absolutely right",
  'would you like',
  'want me to',
  'should i continue',
  // §23 Knowledge-limit disclaimers
  'up to my last training update',
  'while specific details are limited',
  'based on available information',
  'not publicly available',
  'not widely documented',
  'maintains a low profile',
  'keeps personal details private',
  'it is believed that',
];

/** Single words whose share of all words drives `vocabularyScore`. Inflected forms are listed. */
export const AI_CLICHE_WORDS = new Set([
  // §12 Overused AI words
  'additionally',
  'bolster',
  'bolsters',
  'bolstered',
  'crucial',
  'delve',
  'delves',
  'delved',
  'delving',
  'enduring',
  'enhance',
  'enhances',
  'enhanced',
  'enhancing',
  'garner',
  'garners',
  'garnered',
  'interplay',
  'intricate',
  'intricacies',
  'landscape',
  'meticulous',
  'meticulously',
  'pivotal',
  'robust',
  'showcase',
  'showcases',
  'showcased',
  'tapestry',
  'testament',
  'underscore',
  'underscores',
  'underscored',
  'vibrant',
  // §15 Shallow -ing phrases
  'highlighting',
  'underscoring',
  'emphasizing',
  'ensuring',
  'reflecting',
  'symbolizing',
  'contributing',
  'cultivating',
  'fostering',
  'encompassing',
  'showcasing',
  // §16 Sales language
  'profound',
  'exemplifies',
  'nestled',
  'groundbreaking',
  'renowned',
  'breathtaking',
  'must-visit',
  'stunning',
]);

/** Cliché share of all words at which `vocabularyScore` reaches 100. */
export const VOCABULARY_FULL_SHARE = 0.02;

/** Sentence-length variation (standard deviation / mean) at or below which burstiness is 100. */
export const BURSTINESS_AI_VARIATION = 0.2;
/** Variation at or above which burstiness is 0. */
export const BURSTINESS_HUMAN_VARIATION = 0.6;
/** Below this many sentences variation means nothing: burstiness is neutral. */
export const BURSTINESS_MIN_SENTENCES = 3;
export const BURSTINESS_NEUTRAL = 50;

/** A comma within this many words opens an introductory phrase ("By leveraging X,"). */
export const INTRO_PHRASE_MAX_WORDS = 6;

/** Lines with fewer words are headings, not sentences, for structure and burstiness. */
export const MIN_SENTENCE_WORDS = 4;

/** A metric is at most this many points away from the overall AI score (and inside 0–100). */
export const METRIC_SPREAD = 8;
/** Stable per-metric offset of up to ±this, so equal raw values still give different bars. */
export const METRIC_TIE_BREAK = 2;
