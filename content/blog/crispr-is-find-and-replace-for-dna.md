---
title: "CRISPR is find-and-replace for DNA (a software engineer reads biology)"
date: "2026-11-12"
summary: "I fix bugs in code for a living. In 2025, doctors fixed a one-letter typo in a baby’s DNA with a drug written just for him. Here’s how CRISPR works, explained with the only tools I know: Ctrl+F, diffs and pull requests."
tag: "Biotech"
kicker: "Biotech · Outside my lane, on purpose"
---

> **TL;DR** CRISPR started as a bacterial immune system. Scientists turned it into a programmable search tool for DNA: you give it a ~20-letter “query”, and it finds that spot among billions of letters. Version 1 cuts there. Newer versions edit a single letter without cutting, or do a small search-and-replace. In 2023 the first CRISPR medicine was approved, and in 2025 a baby named KJ became the first person treated with an editor custom-built for his own mutation.

*A quick note before we start: I’m a software engineer, not a biologist. Biotech is the field I read about for fun, the way some people read about space. I’ve linked every claim to its source so you can check my homework. Nothing here is medical advice.*

## Your genome is a very old codebase

Here’s the analogy that made biology click for me. Your DNA is source code written in a four-letter alphabet: **A, C, G, T**. The human genome is about **3 billion letters** long. At two bits per letter, that’s roughly 750 MB, smaller than most video games.

Genes are like functions: stretches of code that get compiled (well, *transcribed and translated*) into proteins that do the work. And just like code, a single wrong character can break everything. Sickle cell disease comes down to one changed letter in one gene. So does the condition baby KJ was born with.

For most of history, a typo in your DNA was a bug with no patch. CRISPR is the first tool that comes close to a code editor.

## It started in yogurt

The plot twist I love most: CRISPR wasn’t invented. It was *found*, in bacteria.

Bacteria get attacked by viruses constantly. Some of them keep a memory of past attackers by saving snippets of viral DNA in their own genome, in a pattern of repeats that scientists named **CRISPR**. When the same virus shows up again, the bacterium makes an RNA copy of the saved snippet, hands it to a protein called **Cas9**, and Cas9 hunts for a match and cuts it.

In 2007, researchers working with bacteria used in **yogurt and cheese cultures** showed this really works as an immune system [(Barrangou et al.)](https://www.science.org/doi/10.1126/science.1138140). Five years later, Jennifer Doudna and Emmanuelle Charpentier showed you could *program* Cas9 with any RNA you like, and it would cut DNA wherever that RNA matched [(Jinek et al., 2012)](https://www.science.org/doi/10.1126/science.1225829). That paper earned them the [2020 Nobel Prize in Chemistry](https://www.nobelprize.org/prizes/chemistry/2020/summary/).

## How it works: Ctrl+F, then Ctrl+X

<figure class="sketch">
<svg viewBox="0 0 660 270" role="img" aria-labelledby="c1t">
<title id="c1t">A guide RNA acts as a search query. Cas9 scans the DNA, stops where the query matches next to a short NGG signal, and cuts.</title>
<defs><filter id="cw1"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="5"/><feDisplacementMap in="SourceGraphic" scale="2.6"/></filter></defs>
<g filter="url(#cw1)">
<text x="24" y="40" class="sk-note">the search query (guide RNA, ~20 letters)</text>
<rect x="190" y="54" width="250" height="36" rx="8" class="sk-box sk-hi"/>
<text x="315" y="79" class="sk-mono" text-anchor="middle">G A C T T C A G G A</text>
<path d="M315 94 L315 128 M306 118 L315 130 L324 118" class="sk-line"/>
<path d="M20 150 C 120 142, 220 158, 330 150 S 540 142, 640 150" class="sk-line"/>
<path d="M20 196 C 120 188, 220 204, 330 196 S 540 188, 640 196" class="sk-line"/>
<text x="30" y="180" class="sk-mono sk-dim">…T T A C</text>
<text x="190" y="180" class="sk-mono"><tspan class="sk-accent">G A C T T C A G G A</tspan></text>
<text x="470" y="180" class="sk-mono"><tspan class="sk-warn">T G G</tspan></text>
<text x="556" y="180" class="sk-mono sk-dim">C A…</text>
<text x="470" y="226" class="sk-tiny">“NGG” = the PAM:</text>
<text x="470" y="244" class="sk-tiny">Cas9 only checks next to it</text>
<path d="M458 140 L458 206" class="sk-cut"/>
<text x="420" y="128" class="sk-big">✂</text>
<text x="24" y="246" class="sk-note">Cas9: scan → match → cut</text>
</g>
</svg>
<figcaption>Guide RNA = the query. DNA = the haystack. Cas9 = the search engine with scissors.</figcaption>
</figure>

As an engineer, I think of it like this:

1. **The query.** You write a ~20-letter guide RNA that matches the spot you want. Twenty letters is specific enough that, in a 3-billion-letter genome, it usually matches only once.
2. **The index.** Cas9 doesn’t read every letter. It only checks spots sitting next to a short signal, **NGG** (any letter, then two G’s), called the PAM. It’s like a search engine that only looks at lines starting with a certain prefix: fast, but it limits where you can edit.
3. **The cut.** On a match, Cas9 cuts both strands of the DNA.
4. **The repair.** The cell panics and repairs the break. Often the repair is sloppy, which conveniently *breaks* the gene, like commenting out a function. If you also supply a template, the cell can sometimes paste in your corrected text instead.

That fourth step is the catch. Cutting both strands is a blunt instrument. It’s great for switching a gene off; it’s unreliable for precise fixes.

## The toolbox got better (fast)

The CRISPR story since 2012 reads like a changelog.

<figure class="sketch">
<svg viewBox="0 0 660 230" role="img" aria-labelledby="c2t">
<title id="c2t">Three generations of gene editors: Cas9 scissors cut the DNA, base editors change one letter like a pencil, and prime editors search and replace short stretches like a word processor.</title>
<defs><filter id="cw2"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="9"/><feDisplacementMap in="SourceGraphic" scale="2.6"/></filter></defs>
<g filter="url(#cw2)">
<rect x="16" y="20" width="196" height="190" rx="16" class="sk-box"/>
<text x="114" y="80" class="sk-huge" text-anchor="middle">✂</text>
<text x="114" y="122" class="sk-mid" text-anchor="middle">Cas9 · 2012</text>
<text x="114" y="150" class="sk-tiny" text-anchor="middle">cut both strands,</text>
<text x="114" y="168" class="sk-tiny" text-anchor="middle">let the cell repair</text>
<text x="114" y="194" class="sk-tiny sk-warn" text-anchor="middle">blunt · great for “off”</text>
<rect x="232" y="20" width="196" height="190" rx="16" class="sk-box"/>
<text x="330" y="80" class="sk-huge" text-anchor="middle">✎</text>
<text x="330" y="122" class="sk-mid" text-anchor="middle">Base editor · 2016</text>
<text x="330" y="150" class="sk-tiny" text-anchor="middle">change ONE letter</text>
<text x="330" y="168" class="sk-tiny" text-anchor="middle">(C→T or A→G), no break</text>
<text x="330" y="194" class="sk-tiny sk-accent" text-anchor="middle">a typo fixer</text>
<rect x="448" y="20" width="196" height="190" rx="16" class="sk-box sk-hi"/>
<text x="546" y="80" class="sk-huge" text-anchor="middle">⌘F</text>
<text x="546" y="122" class="sk-mid" text-anchor="middle">Prime editor · 2019</text>
<text x="546" y="150" class="sk-tiny" text-anchor="middle">search &amp; replace a</text>
<text x="546" y="168" class="sk-tiny" text-anchor="middle">short stretch of text</text>
<text x="546" y="194" class="sk-tiny sk-accent" text-anchor="middle">a tiny pull request</text>
<path d="M214 115 L230 115 M222 108 L231 115 L222 122" class="sk-line"/>
<path d="M430 115 L446 115 M438 108 L447 115 L438 122" class="sk-line"/>
</g>
</svg>
<figcaption>From scissors to a pencil to find-and-replace.</figcaption>
</figure>

- **Base editing (2016).** David Liu’s lab fused a “blunted” Cas9 to an enzyme that chemically changes one letter into another, so you can fix a single-letter typo *without* cutting through both strands [(Komor et al., 2016)](https://www.nature.com/articles/nature17946). Version 2 handled A→G changes [(Gaudelli et al., 2017)](https://www.nature.com/articles/nature24644).
- **Prime editing (2019).** The same lab built an editor that carries its own little template, so it can search for a spot and write in a short replacement, closer to a true find-and-replace [(Anzalone et al., 2019)](https://www.nature.com/articles/s41586-019-1711-4).

Every engineer knows this arc: first you ship something that works, then you make it precise.

## Shipping to production: the first CRISPR medicines

In **November 2023** the UK approved **Casgevy**, and on **December 8, 2023** the US FDA followed, making it the first approved therapy that uses CRISPR [(FDA)](https://www.fda.gov/news-events/press-announcements/fda-approves-first-gene-therapies-treat-patients-sickle-cell-disease). It treats sickle cell disease in patients 12 and older.

The clever part is that it doesn’t fix the sickle-cell typo directly. Doctors take a patient’s own blood stem cells out, use CRISPR to switch off a gene that normally silences **fetal hemoglobin** (the kind we all make before birth), and put the cells back. The fetal version works fine, so the body has healthy hemoglobin again. In engineering terms: rather than patching the buggy function, they re-enabled a perfectly good legacy one behind a feature flag.

## The patch written for one person

Then, in May 2025, came the story that made me want to write this post.

A baby named **KJ** was born with a severe form of **CPS1 deficiency**, a rare liver condition where the body can’t clear ammonia. It’s caused by a tiny spelling error in one gene, and about half of infants with the severe form don’t survive early infancy. The usual treatment is a liver transplant, which a newborn is too small and too fragile for.

So a team at the Children’s Hospital of Philadelphia and Penn Medicine did something new: they designed a **base editor for KJ’s exact mutation**, packaged it in lipid nanoparticles that travel to the liver, and gave it to him by IV infusion when he was six to seven months old. By April 2025 he’d had three doses with no serious side effects, could eat more protein, and needed less medication [(CHOP)](https://www.chop.edu/news/worlds-first-patient-treated-personalized-crispr-gene-editing-therapy-childrens-hospital). The work was published in the [*New England Journal of Medicine*](https://www.nejm.org/doi/full/10.1056/NEJMoa2504747), and the doctors are careful to say longer follow-up is needed.

<figure class="sketch">
<svg viewBox="0 0 660 160" role="img" aria-labelledby="c3t">
<title id="c3t">Timeline: 2007 CRISPR shown to be a bacterial immune system, 2012 programmable Cas9, 2016 base editing, 2020 Nobel Prize, 2023 first approved CRISPR medicine, 2025 first personalized base editor given to baby KJ.</title>
<defs><filter id="cw3"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="13"/><feDisplacementMap in="SourceGraphic" scale="2.6"/></filter></defs>
<g filter="url(#cw3)">
<path d="M24 70 C 160 64, 330 76, 636 68" class="sk-line"/>
<circle cx="50" cy="69" r="6" class="sk-dot"/><text x="50" y="44" class="sk-mid" text-anchor="middle">2007</text><text x="50" y="98" class="sk-tiny" text-anchor="middle">yogurt bacteria</text><text x="50" y="114" class="sk-tiny" text-anchor="middle">immunity</text>
<circle cx="160" cy="68" r="6" class="sk-dot"/><text x="160" y="44" class="sk-mid" text-anchor="middle">2012</text><text x="160" y="98" class="sk-tiny" text-anchor="middle">programmable</text><text x="160" y="114" class="sk-tiny" text-anchor="middle">Cas9</text>
<circle cx="270" cy="70" r="6" class="sk-dot"/><text x="270" y="44" class="sk-mid" text-anchor="middle">2016</text><text x="270" y="98" class="sk-tiny" text-anchor="middle">base</text><text x="270" y="114" class="sk-tiny" text-anchor="middle">editing</text>
<circle cx="380" cy="71" r="6" class="sk-dot"/><text x="380" y="44" class="sk-mid" text-anchor="middle">2020</text><text x="380" y="98" class="sk-tiny" text-anchor="middle">Nobel</text><text x="380" y="114" class="sk-tiny" text-anchor="middle">Prize</text>
<circle cx="490" cy="70" r="6" class="sk-dot"/><text x="490" y="44" class="sk-mid" text-anchor="middle">2023</text><text x="490" y="98" class="sk-tiny" text-anchor="middle">first CRISPR</text><text x="490" y="114" class="sk-tiny" text-anchor="middle">medicine</text>
<circle cx="600" cy="68" r="9" class="sk-dot sk-star"/><text x="600" y="44" class="sk-mid sk-accent" text-anchor="middle">2025</text><text x="600" y="98" class="sk-tiny" text-anchor="middle">a fix for</text><text x="600" y="114" class="sk-tiny" text-anchor="middle">one baby</text>
<text x="24" y="148" class="sk-note">from “huh, weird bacteria” to “custom patch” in 18 years</text>
</g>
</svg>
<figcaption>Eighteen years from yogurt to a drug designed for one child.</figcaption>
</figure>

As someone who ships software, the part that floored me isn’t only the science. It’s the **turnaround**. Drugs usually take a decade. This one went from a diagnosis to a treatment designed for a single child in months, because the delivery system and the editor were reusable and only the “query” had to change. That’s the dream architecture in software too: a stable platform where shipping a new fix means changing configuration, not rebuilding everything.

## What a software engineer takes away from this

- **Specificity is everything.** A 20-letter query in a 3-billion-letter haystack is the same problem as a search index: false positives (“off-target edits”) are the bugs that matter most.
- **First make it work, then make it precise.** Scissors → pencil → find-and-replace.
- **Platforms beat one-offs.** KJ’s therapy was fast because only the guide changed.
- **The hard part is delivery.** Writing the edit is easy compared to getting it into the right cells. (Every engineer who has fought a deployment pipeline is nodding.)

I’ll keep writing code for a living. But I’ll keep reading biology for fun, because it turns out the most powerful text editor ever built runs on four letters.

## Sources

1. Barrangou et al., [*CRISPR provides acquired resistance against viruses in prokaryotes*](https://www.science.org/doi/10.1126/science.1138140), Science, 2007.
2. Jinek, Chylinski, Fonfara, Hauer, Doudna & Charpentier, [*A programmable dual-RNA–guided DNA endonuclease in adaptive bacterial immunity*](https://www.science.org/doi/10.1126/science.1225829), Science, 2012.
3. [The Nobel Prize in Chemistry 2020](https://www.nobelprize.org/prizes/chemistry/2020/summary/): Emmanuelle Charpentier and Jennifer A. Doudna.
4. Komor et al., [*Programmable editing of a target base in genomic DNA without double-stranded DNA cleavage*](https://www.nature.com/articles/nature17946), Nature, 2016.
5. Gaudelli et al., [*Programmable base editing of A•T to G•C in genomic DNA without DNA cleavage*](https://www.nature.com/articles/nature24644), Nature, 2017.
6. Anzalone et al., [*Search-and-replace genome editing without double-strand breaks or donor DNA*](https://www.nature.com/articles/s41586-019-1711-4), Nature, 2019.
7. US FDA, [*FDA Approves First Gene Therapies to Treat Patients with Sickle Cell Disease*](https://www.fda.gov/news-events/press-announcements/fda-approves-first-gene-therapies-treat-patients-sickle-cell-disease), December 8, 2023.
8. Musunuru, Ahrens-Nicklas et al., [*Patient-Specific In Vivo Gene Editing to Treat a Rare Genetic Disease*](https://www.nejm.org/doi/full/10.1056/NEJMoa2504747), NEJM, May 2025.
9. Children’s Hospital of Philadelphia, [*World’s first patient treated with personalized CRISPR gene editing therapy*](https://www.chop.edu/news/worlds-first-patient-treated-personalized-crispr-gene-editing-therapy-childrens-hospital), May 2025.
