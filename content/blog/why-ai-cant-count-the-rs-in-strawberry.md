---
title: "Why AI can’t count the r’s in “strawberry”"
date: "2026-10-21"
summary: "A model that can pass the bar exam once insisted strawberry has two r’s. The reason is hiding in the very first step of every LLM: tokenization. A field trip into how models actually read."
tag: "AI engineering"
kicker: "AI · Under the hood"
---

> **TL;DR** Language models don’t read letters. Before your words reach the model, a *tokenizer* chops them into chunks and swaps each chunk for a number. “strawberry” arrives as a few numbered chunks, so asking how many r’s it has is like asking someone how many r’s are in a word they’ve only ever seen as a picture. The fix is surprisingly human: make the model spell it out.

## The bug that went viral

In 2024, the internet found a party trick. Ask a state-of-the-art chatbot *“How many r’s are in strawberry?”* and it would confidently say **two**. People posted screenshots. Then they argued with it. The model would apologise, recount, and say two again.

I laughed, then I got curious, because I had just spent a semester building [a chatbot that streams answers token by token](/projects/student-support-chatbot). I’d been staring at those tokens arriving in my browser for weeks. And I realised I didn’t actually know what a token *was*.

So I went down the rabbit hole. Here’s the map.

## Step zero: the model never sees your letters

Every large language model starts with the same unglamorous step. Your text goes into a **tokenizer**, which splits it into pieces and replaces each piece with an integer ID. The model only ever does maths on those IDs.

<figure class="sketch">
<svg viewBox="0 0 640 250" role="img" aria-labelledby="fig1t">
<title id="fig1t">The word strawberry becomes three chunks, and each chunk becomes a number. The model only sees the numbers.</title>
<defs><filter id="wob1"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="2.6"/></filter></defs>
<g filter="url(#wob1)">
<text x="40" y="60" class="sk-big">strawberry</text>
<text x="300" y="58" class="sk-note">← what you type</text>
<path d="M120 80 C 120 100, 120 105, 120 118 M112 108 L120 120 L128 108" class="sk-line"/>
<rect x="30" y="128" width="78" height="46" rx="8" class="sk-box"/><text x="69" y="158" class="sk-mid" text-anchor="middle">str</text>
<rect x="118" y="128" width="68" height="46" rx="8" class="sk-box"/><text x="152" y="158" class="sk-mid" text-anchor="middle">aw</text>
<rect x="196" y="128" width="104" height="46" rx="8" class="sk-box sk-hi"/><text x="248" y="158" class="sk-mid" text-anchor="middle">berry</text>
<text x="320" y="156" class="sk-note">← tokens (roughly)</text>
<text x="69" y="214" class="sk-num" text-anchor="middle">#1043</text>
<text x="152" y="214" class="sk-num" text-anchor="middle">#672</text>
<text x="248" y="214" class="sk-num" text-anchor="middle">#8921</text>
<text x="320" y="214" class="sk-note">← what the model sees</text>
<text x="400" y="236" class="sk-tiny">(IDs made up for the sketch)</text>
</g>
</svg>
<figcaption>Somewhere in “#8921” there are two r’s. The model has to have <em>memorised</em> that fact; it can’t look.</figcaption>
</figure>

Why not just feed the model letters? Because it would be painfully slow. A paragraph is hundreds of characters but only a few dozen tokens, and models pay for every position they process. Chunking text is how they fit whole books into memory.

## How the chunks get chosen: byte pair encoding

Most modern tokenizers use a trick called **byte pair encoding (BPE)**. It started life in 1994 as a data-compression algorithm by Philip Gage, and in 2016 Sennrich, Haddow and Birch showed it was a great way to split words for neural machine translation. The recipe is delightfully simple:

1. Start with every word split into single characters.
2. Count which *pair* of neighbouring pieces appears most often across a huge pile of text.
3. Merge that pair into a new piece. Add it to the vocabulary.
4. Repeat tens of thousands of times.

<figure class="sketch">
<svg viewBox="0 0 640 230" role="img" aria-labelledby="fig2t">
<title id="fig2t">Byte pair encoding merges the most common neighbouring pair again and again, so frequent words become single tokens.</title>
<defs><filter id="wob2"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="2.6"/></filter></defs>
<g filter="url(#wob2)">
<text x="30" y="44" class="sk-note">merge 0</text><text x="130" y="44" class="sk-mono">b · e · r · r · y</text>
<text x="30" y="94" class="sk-note">merge 1</text><text x="130" y="94" class="sk-mono">b · e · <tspan class="sk-accent">rr</tspan> · y</text><text x="420" y="94" class="sk-tiny">“r r” is everywhere</text>
<text x="30" y="144" class="sk-note">merge 2</text><text x="130" y="144" class="sk-mono"><tspan class="sk-accent">be</tspan> · rr · y</text>
<text x="30" y="194" class="sk-note">merge 3</text><text x="130" y="194" class="sk-mono"><tspan class="sk-accent">berry</tspan></text><text x="300" y="194" class="sk-tiny">one token. the r’s are gone from view.</text>
<path d="M112 52 L112 186" class="sk-line" stroke-dasharray="4 7"/>
</g>
</svg>
<figcaption>Common words get swallowed whole. Rare words get chopped into odd fragments.</figcaption>
</figure>

The result is a vocabulary that’s efficient for the model but weird for humans. Common words like “the” are a single token. A rarer word like “strawberry” is a few fragments. The *letters* inside each fragment are invisible to the model unless it happened to learn them during training.

## So why does it say two?

Picture someone who has only ever seen “berry” printed as a single sticker. They know what it *means*, they know it rhymes with “cherry”, but they’ve never looked closely at the spelling. Ask them to count the r’s in “strawberry” in one glance and they’ll guess from vibes. “Berry has a double-r sound… probably two?”

That’s roughly what researchers found. A 2024 paper on [the counting ability of LLMs](https://arxiv.org/abs/2410.19730) shows that how text is tokenized changes how well models count, and points out that if a model misjudges a chunk like “str” at the very start, the count fails before it begins. A [later study](https://arxiv.org/abs/2412.18626) found the errors weren’t explained by how often a word appears in training data, but by how hard the counting operation is for the model. In other words, it’s not that the model never saw “strawberry”. It’s that counting letters inside chunks it can’t open is genuinely awkward.

The research isn’t fully settled: some argue attention itself struggles with exact counting. But tokenization is the part everyone agrees on, and it’s the part that changed how I build things.

## The fix is the same one your teacher used

Ask the model to **spell it out first**:

<figure class="sketch">
<svg viewBox="0 0 640 170" role="img" aria-labelledby="fig3t">
<title id="fig3t">When the word is spelled out letter by letter, each letter becomes its own token and the three r's are easy to count.</title>
<defs><filter id="wob3"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="11"/><feDisplacementMap in="SourceGraphic" scale="2.6"/></filter></defs>
<g filter="url(#wob3)">
<text x="34" y="70" class="sk-mono sk-wide">s t <tspan class="sk-accent">r</tspan> a w b e <tspan class="sk-accent">r</tspan> <tspan class="sk-accent">r</tspan> y</text>
<ellipse cx="116" cy="62" rx="22" ry="26" class="sk-circle"/>
<ellipse cx="362" cy="62" rx="22" ry="26" class="sk-circle"/>
<ellipse cx="413" cy="62" rx="22" ry="26" class="sk-circle"/>
<text x="480" y="72" class="sk-big">= 3</text>
<text x="34" y="132" class="sk-note">one letter per token → nothing hidden → easy</text>
</g>
</svg>
<figcaption>Make the invisible visible. Every “r” becomes its own token.</figcaption>
</figure>

When the model writes the letters one by one, each letter becomes its own token, and the counting is trivial. Newer “reasoning” models do this on their own: they think step by step before answering, which is why the strawberry trick mostly stopped working.

## What this changed in my own work

Once you see tokens, you see them everywhere:

- **Streaming.** When my chatbot’s answer “types itself”, each burst on screen is a token or a few. That’s why words sometimes appear in halves.
- **Cost and limits.** API prices and context windows are counted in tokens, not words. A rough rule of thumb for English is about three-quarters of a word per token, so I now estimate in tokens.
- **Prompts.** For anything character-level (spelling, counting, exact formatting, IDs), I ask the model to lay the characters out explicitly, or I just do it in code.
- **Non-English text.** Languages that are rarer in training data often get split into more, smaller tokens. As someone from Nepal, it was a little humbling to learn that Nepali text usually costs more tokens than the same sentence in English. Researchers have measured this gap across many languages and called it out as a [fairness problem](https://arxiv.org/abs/2305.15425).

## Field notes

- Language models read **chunks with numbers**, not letters.
- **BPE** builds those chunks by repeatedly merging the most common pairs.
- Letter-level questions are hard because the letters are hidden inside chunks.
- **Spell it out** (or use code) for anything character-precise.
- If you want to really get it, build a tiny tokenizer yourself: it takes an afternoon and you’ll never see a prompt the same way again.

## Sources

1. Philip Gage, *A New Algorithm for Data Compression*, The C Users Journal, 1994: the original byte pair encoding.
2. Sennrich, Haddow & Birch, [*Neural Machine Translation of Rare Words with Subword Units*](https://arxiv.org/abs/1508.07909), ACL 2016.
3. [*Counting Ability of Large Language Models and Impact of Tokenization*](https://arxiv.org/abs/2410.19730), arXiv, 2024.
4. [*Why Do Large Language Models (LLMs) Struggle to Count Letters?*](https://arxiv.org/abs/2412.18626), arXiv, 2024.
5. Andrej Karpathy, [*Let’s build the GPT Tokenizer*](https://www.youtube.com/watch?v=zduSFxRajkE), 2024: the best two hours you can spend on this topic.
6. Petrov et al., [*Language Model Tokenizers Introduce Unfairness Between Languages*](https://arxiv.org/abs/2305.15425), NeurIPS 2023.
7. OpenAI, [tiktoken](https://github.com/openai/tiktoken): try tokenizing your own name.
