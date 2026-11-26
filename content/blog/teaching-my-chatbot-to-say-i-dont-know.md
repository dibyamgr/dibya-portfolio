---
title: "Teaching my chatbot to say “I don’t know”"
date: "2026-09-18"
summary: "The hardest feature in my RAG student-support bot wasn’t answering questions. It was refusing to answer the ones it couldn’t back up."
tag: "AI engineering"
---

> **TL;DR** A retrieval-augmented chatbot is only as honest as its worst answer. Making mine say “I don’t know, here’s who does” took three changes: a relevance gate before the model ever sees a question, answers built only from quoted sources, and a test set made of questions it *should* refuse.

## The trailhead

For my capstone I built a support assistant for students: ask about deadlines, appeals or fees in plain English, and get an answer grounded in the university’s own policy documents, with the sources shown beside it.

The first demo went beautifully. Someone asked about the add/drop deadline, and the bot answered with the right date and a link to the right page. Then someone asked whether they could get a refund for a parking pass, and the bot confidently described a refund policy that does not exist.

Nothing in the documents mentioned parking. The model filled the gap the way language models do: with something that *sounded* like a policy.

## What I tried first

My first fix was the obvious one: add “only answer from the provided context” to the system prompt.

It helped a little. The worst inventions stopped, but the bot started doing something sneakier. It would retrieve the closest passage it could find (in this case, the tuition refund policy) and stretch it to fit. The answer cited a real document, which made it look *more* trustworthy, while being just as wrong.

That was the moment I stopped thinking of hallucination as a prompt problem and started thinking of it as a **retrieval** problem.

## What broke

Retrieval always returns *something*. A vector search gives you the top five nearest chunks whether or not any of them is actually about your question. If the nearest neighbour is 40% relevant, the model still gets it, and the model still tries to be helpful.

So the failure wasn’t “the model lies”. It was “my pipeline hands the model weak evidence and asks for a confident answer”.

## What worked

**1. A relevance gate.** Before generating anything, I score how well the retrieved passages actually match the question. Below a threshold, the model never runs. The bot replies that it couldn’t find this in the policies, and points to the office that handles it.

**2. Quote, then answer.** Instead of asking for an answer directly, I ask the model to first pull the exact sentences that support its answer, then write the answer using only those. If it can’t quote anything, there is no answer. As a bonus, the quotes become the citations students see.

**3. A test set of questions it should refuse.** I wrote a small set of questions with no answer in the documents (parking, dorm pets, cafeteria hours) next to the ones it should answer. Every change to prompts or chunking runs against both. Answering more questions is easy; answering more questions *without* inventing anything is the real metric.

## What I’d do differently

I’d write the refusal test set on day one, before the first prompt. It’s the cheapest piece of the whole system and it caught more bugs than anything else.

I’d also spend less time picking an embedding model and more time on **chunking**. Splitting policies by heading instead of by character count did more for answer quality than any model swap.

## Field notes

- Retrieval always returns something. Decide what “not good enough” means.
- A citation on a wrong answer is worse than no answer.
- Measure refusals as carefully as answers.
- “I don’t know, but the Registrar’s Office does” is a great answer.

Building this felt a lot like the climb: the progress that matters is the kind you can trust when you look back down.
