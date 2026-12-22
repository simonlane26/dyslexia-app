// Guide/blog content — informational articles targeting broad
// dyslexia-writing queries that aren't tied to a buying decision
// (unlike /access-to-work, /schools, /enterprise, /compare, which are
// all bottom-funnel). No CMS/markdown here by design, consistent with
// the rest of the marketing site: each guide is a plain data object,
// rendered by a shared component in guides/[slug]/page.tsx.

export interface GuideSection {
  heading?: string;
  paragraphs: string[];
  list?: string[];
  table?: { headers: string[]; rows: string[][] };
}

export interface Guide {
  slug: string;
  title: string;
  // On-page H1 and schema.org headline. Falls back to `title` when omitted —
  // only set this when the SEO <title> and the visible heading should differ.
  h1?: string;
  description: string;
  publishedAt: string; // ISO date
  updatedAt?: string; // ISO date — set when a guide is substantially revised
  readingTime: string;
  author?: { name: string; title: string };
  // Lead-in line above the end-of-guide CTA button — keep it specific to
  // what this guide covers, not a generic "try the tools" line.
  ctaText?: string;
  sections: GuideSection[];
  references?: { label: string; url: string }[];
  // Short FAQ in the exact wording people search — rendered on-page and as
  // FAQPage structured data so answer engines can pick the Q&As up directly.
  faqs?: { q: string; a: string }[];
  // Internal links to bottom-funnel pages, shown as a small block near the
  // end — keeps guides from being a dead end for a reader close to buying.
  relatedLinks?: { label: string; href: string }[];
}

export const GUIDES: Guide[] = [
  {
    slug: 'how-to-write-with-dyslexia',
    title: 'Dyslexia Writing Support: Tips and Tools',
    h1: 'Dyslexia Writing Support: Practical Tips and Tools',
    description:
      'Practical dyslexia writing support: how to plan, draft, proofread and get funding in the UK, plus what to look for in a writing tool.',
    publishedAt: '2026-09-29',
    updatedAt: '2026-11-03',
    readingTime: '9 min read',
    author: { name: 'Simon Lane', title: 'Founder, DyslexiaWrite' },
    ctaText: 'Try dictation and read-back proofreading on your own writing',
    sections: [
      {
        heading: 'What helps most',
        paragraphs: [
          "Dyslexia affects the mechanics of writing, such as spelling, holding a sentence in mind and proofreading, not intelligence or the quality of your ideas. The strategies that help most change the process so those mechanics stop getting in the way:",
        ],
        list: [
          'Get your ideas down first by typing or dictating a rough draft, and edit as a separate step.',
          "Plan before you write, even if it's only a few bullet points.",
          'Proofread by ear: have your writing read aloud to you instead of re-reading it silently.',
          'Use shorter sentences, then join a few together if it reads choppy.',
          'Check for the errors an ordinary spellchecker misses.',
          "Set up your page so it's easier to read.",
        ],
      },
      {
        paragraphs: [
          'The rest of this guide explains each one, then covers where to get support in the UK.',
        ],
      },
      {
        heading: 'Why writing is hard with dyslexia',
        paragraphs: [
          'Writing asks you to choose words, spell them, hold the sentence in mind and form the letters, all at once. The British Dyslexia Association describes dyslexia as a lifelong, genetic, neurological specific learning difficulty that mainly affects accurate and fluent word reading and spelling, and it can also affect how people use working memory. In practice, spelling often takes conscious effort, long sentences take more mental space to hold, and mistakes are easy to miss when you re-read.',
          "None of this reflects effort or ability. It's a bottleneck between the idea and the page, which is why the strategies below change the process instead of asking you to try harder. For the specific errors to watch for, see our guide to common dyslexia spelling mistakes.",
        ],
      },
      {
        heading: 'Six strategies that help',
        paragraphs: [
          'What works varies from person to person. Treat these as things to try and keep what suits you, not as rules.',
        ],
      },
      {
        heading: '1. Get your ideas down before you edit',
        paragraphs: [
          "Trying to spell correctly, structure sentences and come up with ideas all at once is where many writing blocks happen. Write or dictate a rough first pass without stopping to fix anything, then edit as a separate step. Dictation is worth trying even if you type confidently, because speaking removes the spelling barrier while you're still forming the idea.",
        ],
      },
      {
        heading: '2. Plan before you start',
        paragraphs: [
          "A few bullet points, a numbered list of the points in the order you want to make them, or a quick mind map gives you the structure up front, so you aren't inventing it sentence by sentence while also spelling. For an email it can be as short as what you need, what they need to do, and by when.",
        ],
      },
      {
        heading: '3. Proofread by ear, not just by eye',
        paragraphs: [
          "Silently re-reading your own writing is an unreliable way to catch errors, because your brain tends to read what you meant to write. Reading it aloud, or having text-to-speech read it back to you, makes you process the words that are actually on the page. It tends to catch missing words, repeated words and sentences that don't quite make sense.",
        ],
      },
      {
        heading: '4. Use shorter sentences',
        paragraphs: [
          "Holding a long sentence's whole structure in mind takes working memory, which is where dyslexia often adds friction. That can lead to run-on sentences or a dropped word partway through. Writing in shorter sentences, then combining a couple if it reads too choppy, is usually easier to get right the first time than building one long sentence from scratch.",
        ],
      },
      {
        heading: '5. Check for the errors a spellchecker misses',
        paragraphs: [
          'A standard spellchecker looks for words that are visually close to what you typed. Many dyslexic errors don\'t work that way. Some are real words in the wrong place, such as their and there or form and from. Others are phonetic spellings, like "thort" for "thought", that sit far from the correct word. Read the final version aloud, and consider a tool built for these patterns. Our guide to common dyslexia spelling mistakes has examples to watch for.',
        ],
      },
      {
        heading: "6. Set up your page so it's easier to read",
        paragraphs: [
          "Line spacing, text size and background colour often help more than the choice of font. If you're reading back your own work, a layout that suits you makes proofreading less tiring. We cover what the research does and doesn't support in our guide to the best fonts for dyslexia.",
        ],
      },
      {
        heading: 'Getting support in the UK',
        paragraphs: [
          'Disability law and funding differ across the UK, so check the rules for where you live. This section reflects what the official pages said in November 2026.',
        ],
      },
      {
        heading: 'At work',
        paragraphs: [],
        list: [
          "Reasonable adjustments. Under the Equality Act 2010, employers must make reasonable adjustments to reduce the impact of a disability on someone's work, and the British Dyslexia Association notes that dyslexia meets the Act's definition because it's lifelong. In Northern Ireland the Disability Discrimination Act 1995 applies instead (BDA guidance). Adjustments can include extra time on written tasks, written instead of verbal instructions, and permission to use assistive software.",
          "Access to Work. This government grant can help pay for practical support at work, including specialist equipment and assistive software. It won't pay for adjustments your employer is legally required to make, and you or your employer may need to pay some costs up front and claim them back. It doesn't affect other benefits and you don't repay it. See GOV.UK for eligibility and how to apply, and our Access to Work page for how it relates to DyslexiaWrite.",
        ],
      },
      {
        heading: 'At school, college or university',
        paragraphs: [],
        list: [
          "Extra time. Extra time in exams and coursework, arranged through your school, college or university's support service, is a standard, recognised adjustment, not a special favour.",
          'Schools. In England, schools provide SEN support and some children have an EHC plan. Scotland, Wales and Northern Ireland each have their own systems.',
          "Disabled Students' Allowance (DSA). DSA helps with extra study costs caused by a learning difficulty, health problem or disability. It doesn't depend on household income and you don't pay it back. After you get your eligibility letter, a needs assessment is arranged, and you shouldn't buy equipment before it, because you may not be reimbursed (GOV.UK). In England you apply through Student Finance England, and the other nations have their own student finance services.",
          'Check which software DSA will fund. The Department for Education consulted in 2026 on funding assistive software only where free alternatives can\'t meet a student\'s needs. It had not published its response when this guide was written, so ask your needs assessor what they can recommend.',
        ],
      },
      {
        heading: 'For everyday writing',
        paragraphs: [
          'Most phones and computers have free built-in dictation and read-aloud, which are worth trying before you pay for anything. A dedicated tool is worth considering when you want phonetic and homophone-aware correction, or support inside your email and work apps.',
        ],
      },
      {
        heading: 'What to look for in a dyslexia writing tool',
        paragraphs: [
          'A good tool should reduce effort at the points above, not just underline errors. Questions worth asking of any option, including ours:',
        ],
        list: [
          'Does it understand phonetic spelling? Type a word the way it sounds and see whether the right word comes up.',
          'Does it catch real-word errors? Test it with sentences containing their/there and form/from.',
          'Can it read your writing back, highlighting each word as it goes, in a voice you can listen to for a while?',
          'Does it support dictation, so you can draft without typing?',
          'Does it work where you actually write, such as email, chat and documents, or only inside its own editor?',
          'Can you change text size, spacing and background colour?',
          'Can you try it free, and can someone else fund it? Check whether your employer, school or a government scheme can pay.',
          "What happens to your text? Read the privacy policy, particularly where text is processed and whether it's used to train models.",
        ],
      },
      {
        paragraphs: [
          "Try two or three with a paragraph of your own writing before you commit. If you're comparing options, see how DyslexiaWrite compares with TextHelp Read&Write, ClaroRead, Grammarly and Immersive Reader.",
        ],
      },
      {
        heading: 'Where a tool like DyslexiaWrite fits in',
        paragraphs: [
          "DyslexiaWrite is built around several of these strategies directly: voice dictation to get ideas down without typing, text-to-speech read-back with word-level highlighting for proofreading, phonetic and homophone-aware correction instead of generic spellcheck, and sentence rewriting that shortens and clarifies without changing your meaning. Reading modes let you adjust font, size, spacing and colour tint. There's a free tier with no card required, and UK employees and the self-employed may be able to get it funded through Access to Work.",
        ],
      },
    ],
    faqs: [
      {
        q: 'How can someone with dyslexia improve their writing?',
        a: 'Mostly by changing the process, not by trying harder. Separate drafting from editing, plan before you write, proofread by ear, keep sentences short and use tools that catch dyslexic spelling patterns. Practice helps too, but the goal is to stop the mechanics getting in the way of your ideas.',
      },
      {
        q: 'Is dictation good for dyslexia?',
        a: "Many dyslexic writers find it helps, because speaking removes the spelling barrier while you're still forming ideas. It isn't a complete fix. You'll still want to edit the draft, and accuracy depends on your voice, microphone and software, so try it on a first draft before relying on it.",
      },
      {
        q: 'Does spellcheck catch dyslexic spelling mistakes?',
        a: 'Often not. Standard spellcheckers look for words that are visually close to what you typed, but many dyslexic errors are real words in the wrong place or phonetic spellings that look nothing like the target word. Our guide to common dyslexia spelling mistakes gives examples.',
      },
      {
        q: 'What is the best software for dyslexic writing?',
        a: 'It depends on what you struggle with most. Use the checklist above, and try two or three options with a paragraph of your own writing before you commit.',
      },
      {
        q: 'Can I get dyslexia writing software paid for?',
        a: 'In the UK, possibly. Access to Work can help employed and self-employed people with practical support at work, and Disabled Students\' Allowance can help students, but both depend on eligibility and assessment. The rules for assistive software under DSA are under review, so check the current position on GOV.UK.',
      },
    ],
    relatedLinks: [
      { label: 'Best writing tools for dyslexia: an honest comparison', href: '/guides/best-writing-tools-for-dyslexia' },
      { label: 'Dyslexia software for the workplace', href: '/guides/dyslexia-software-for-the-workplace' },
      { label: 'Is DyslexiaWrite funded through Access to Work?', href: '/access-to-work' },
      { label: 'Full feature and pricing comparison', href: '/compare' },
      { label: 'How DyslexiaWrite compares to Grammarly', href: '/vs/grammarly' },
    ],
    references: [
      { label: 'British Dyslexia Association — dyslexia factsheet', url: 'https://www.bdadyslexia.org.uk/dyslexia' },
      { label: 'British Dyslexia Association — legislation guidance for employers', url: 'https://www.bdadyslexia.org.uk/employer/legislation' },
      { label: 'GOV.UK — Access to Work', url: 'https://www.gov.uk/access-to-work' },
      { label: "GOV.UK — Disabled Students' Allowance", url: 'https://www.gov.uk/disabled-students-allowances-dsas' },
      { label: 'Department for Education — assistive software funded through Disabled Students’ Allowance (consultation)', url: 'https://consult.education.gov.uk/disabled-students-allowance-team/assistive-software-funded-through-disabled-student' },
    ],
  },
  {
    slug: 'best-fonts-for-dyslexia',
    title: 'Best Fonts for Dyslexia: What Actually Helps',
    description:
      'What the research says about fonts for dyslexia: why spacing and size matter more than special "dyslexia fonts", and what\'s worth testing yourself.',
    publishedAt: '2026-09-29',
    updatedAt: '2026-11-03',
    readingTime: '6 min read',
    author: { name: 'Simon Lane', title: 'Founder, DyslexiaWrite' },
    ctaText: 'See your own writing in a dyslexia-friendly font and layout',
    sections: [
      {
        paragraphs: [
          "There's a lot of confident-sounding advice online about the single best font for dyslexia. The honest picture is more mixed: formatting choices genuinely help, but the research on dedicated \"dyslexia fonts\" specifically is weaker than most people assume, and what helps varies from person to person. Here's what's actually well-supported, and where the evidence runs out.",
        ],
      },
      {
        heading: 'Fonts commonly recommended for dyslexia',
        paragraphs: [
          "There's no single scientifically-proven \"best\" font, but a short list of plain, evenly-spaced sans-serif fonts comes up consistently in UK accessibility guidance, including from the British Dyslexia Association: Arial, Verdana, Tahoma, Comic Sans, Century Gothic, and Trebuchet MS. None of these were designed specifically for dyslexia — they're just clear, widely-available sans-serif fonts with letters that stay easy to tell apart at a glance. Comic Sans sits on most of these lists for a specific reason: its letters are less uniform than a typeface like Arial, which can make easily-confused pairs like b/d slightly easier to distinguish, even though it isn't to everyone's taste.",
        ],
      },
      {
        heading: 'Sans-serif, and avoid anything too decorative',
        paragraphs: [
          "Sans-serif fonts (no small strokes at the ends of letters) are generally easier to read on screen than serif fonts, and this holds for most readers, not just dyslexic ones. The bigger win is simply avoiding decorative or overly stylised fonts — anything that makes individual letters harder to distinguish at a glance works against you regardless of dyslexia.",
        ],
      },
      {
        heading: 'Increase line spacing and letter spacing',
        paragraphs: [
          "This has some of the strongest evidence behind it. Extra space between lines (1.5x line height or more) and slightly increased letter spacing reduces visual crowding — where nearby letters and lines interfere with each other as the eye tracks across text. This is often a bigger practical improvement than font choice alone — a 2016 study found that a specially-designed dyslexia font's apparent reading-speed benefit came from its spacing, not its letter shapes, and the advantage disappeared once a standard font was given the same spacing (Marinus et al., 2016 — see Sources).",
        ],
      },
      {
        heading: 'Avoid justified text and pure white backgrounds',
        paragraphs: [
          'Justified text (stretched to align both edges) creates uneven gaps between words that can disrupt reading flow — left-aligned (ragged-right) text is easier to track. A very high-contrast pure white background can also cause visual glare for some readers; a soft off-white or light tint background is often more comfortable, though this varies by person and is worth testing rather than assuming.',
        ],
      },
      {
        heading: 'What about OpenDyslexic and other "dyslexia fonts"?',
        paragraphs: [
          "OpenDyslexic and similar fonts weight the bottom of each letter to try to prevent letters being read upside down or flipped. It's a reasonable idea, but the research evidence is genuinely mixed. The most rigorous controlled study to date — a 2016 alternating-treatment study with primary-school children with dyslexia — found no improvement in reading speed or accuracy with OpenDyslexic compared to Arial or Times New Roman (Wery & Diliberto, 2016 — see Sources); a few smaller studies report modest gains, but with too few participants to generalise from. Meanwhile, some readers report a strong personal preference for it anyway, independent of measured performance.",
          "The honest takeaway: it's worth trying since it's low-cost and some people do prefer it, but treat it as a personal preference to test, not a guaranteed fix — spacing, size, and contrast matter more consistently across the research.",
        ],
      },
      {
        heading: 'Font size and line length',
        paragraphs: [
          "Larger text (18px+ for body text) reduces strain generally. Shorter line lengths — roughly 50-75 characters per line — are easier to track than very wide columns of text, since the eye has less distance to travel back to the start of the next line.",
        ],
      },
      {
        heading: 'Where a tool like DyslexiaWrite fits in',
        paragraphs: [
          "DyslexiaWrite's reading modes let you adjust font, size, spacing, and colour tint directly, and switch between a Supported mode (reading ruler, colour tint, extra spacing) and a cleaner mode once you know what works for you — since, as above, the right formatting genuinely is personal rather than one-size-fits-all.",
        ],
      },
    ],
    faqs: [
      {
        q: 'What is the best font for dyslexia?',
        a: "There's no single proven best font. Plain, evenly-spaced sans-serif fonts — Arial, Verdana, Tahoma, Comic Sans, Century Gothic, and Trebuchet MS all come up consistently in UK accessibility guidance — are a safe default. Spacing, size, and avoiding justified text make more measurable difference than which of these you pick.",
      },
      {
        q: 'Does OpenDyslexic actually help with dyslexia?',
        a: "The evidence is mixed and leans negative for reading speed and accuracy specifically. The best-controlled study to date (Wery & Diliberto, 2016) found no benefit over Arial or Times New Roman for primary-school children with dyslexia. Some people do prefer it subjectively, so it's worth testing for yourself, but don't expect it to outperform a standard sans-serif font with good spacing.",
      },
      {
        q: 'Is Comic Sans good for dyslexia?',
        a: "It's one of the fonts commonly recommended in UK dyslexia-friendly style guidance, partly because its irregular letterforms make easily-confused pairs like b/d a little more distinct. It's not backed by the same kind of rigorous reading-speed research as spacing is, but it's a reasonable, low-cost option to try.",
      },
      {
        q: 'What font size is best for dyslexia?',
        a: '18px or larger for body text is a sensible default, paired with line height of 1.5 or more and shorter line lengths (roughly 50-75 characters per line) — these consistently show more benefit in the research than font choice on its own.',
      },
    ],
    relatedLinks: [
      { label: 'Dyslexia writing support: practical tips and tools', href: '/guides/how-to-write-with-dyslexia' },
      { label: 'Best writing tools for dyslexia: an honest comparison', href: '/guides/best-writing-tools-for-dyslexia' },
      { label: 'Dyslexia software for the workplace', href: '/guides/dyslexia-software-for-the-workplace' },
      { label: 'Is DyslexiaWrite funded through Access to Work?', href: '/access-to-work' },
      { label: 'How DyslexiaWrite compares to Microsoft Immersive Reader', href: '/vs/immersive-reader' },
      { label: 'Full feature and pricing comparison', href: '/compare' },
    ],
    references: [
      { label: 'Marinus et al. (2016) — A special font for people with dyslexia: does it work and, if so, why? (Dyslexia journal)', url: 'https://doi.org/10.1002/dys.1527' },
      { label: 'Wery & Diliberto (2016) — The effect of a specialized dyslexia font, OpenDyslexic, on reading rate and accuracy (Annals of Dyslexia)', url: 'https://doi.org/10.1007/s11881-016-0127-1' },
      { label: 'British Dyslexia Association — resources and style guidance', url: 'https://www.bdadyslexia.org.uk/resources' },
    ],
  },
  {
    slug: 'dyslexia-writing-mistakes-spellcheckers-miss',
    title: 'Common Dyslexia Spelling Mistakes (and What Actually Helps)',
    h1: 'Common Dyslexia Spelling Mistakes: Causes and What Helps',
    description:
      'The spelling mistakes dyslexia causes most often, including homophones, reversals and phonetic spellings that spellcheck misses, and what actually helps.',
    publishedAt: '2026-09-29',
    updatedAt: '2026-11-03',
    ctaText: 'Check your own writing for these exact patterns',
    readingTime: '8 min read',
    author: { name: 'Simon Lane', title: 'Founder, DyslexiaWrite' },
    sections: [
      {
        paragraphs: [
          "Dyslexia writing is hard for reasons that have nothing to do with effort or intelligence. The difficulty sits in how the brain processes phonology (the sounds within words), working memory (holding information in mind while using it), and sequencing — not in understanding or forming ideas. The British Dyslexia Association describes dyslexia as primarily affecting accurate and fluent word reading and spelling, with phonological processing, verbal memory and processing speed commonly affected alongside it.",
        ],
      },
      {
        heading: 'Common dyslexia spelling mistakes at a glance',
        paragraphs: [
          "Most dyslexic spelling errors don't look like typos — they're real, correctly-spelled words used in the wrong place, or non-words close enough to several real words that spellcheck guesses wrong. That's why a document can sail through spellcheck with no red underlines and still contain several genuine mistakes:",
        ],
        table: {
          headers: ['Mistake type', 'Example', 'Why spellcheck misses it'],
          rows: [
            ['Homophone', 'their → there', 'Both are real, correctly-spelled words — nothing to flag'],
            ['Letter reversal (real word)', 'was → saw', '"saw" is a different real word, not a misspelling'],
            ['Letter reversal (real word)', 'form → from', '"form" is a different real word, not a misspelling'],
            ['Letter transposition', 'becuase → because', 'Not a real word, so spellcheck flags it — but can suggest the wrong fix if several words are a similar distance away'],
          ],
        },
      },
      {
        heading: 'Homophones',
        paragraphs: [
          "Words that sound identical but mean different things — their/there/they're, your/you're, its/it's, to/too/two, then/than, were/we're — are spelled correctly as words, just the wrong one for the context. Since each is a real, correctly-spelled word, generic spellcheck has nothing to flag. This is one of the single most common dyslexic writing errors and one of the easiest for a human proofreader — or a tool built to check word-in-context, not just word-in-dictionary — to catch.",
        ],
      },
      {
        heading: 'Phonetic spelling',
        paragraphs: [
          "Writing a word the way it sounds rather than how it's conventionally spelled — 'thort' for 'thought', 'nite' for 'night' — is common with dyslexia because English spelling is often inconsistent with pronunciation. Basic spellcheck usually catches these since they're visually distant from the correct spelling, but it can suggest the wrong correction if several real words are a similar edit-distance away, so it's still worth a second look rather than trusting the first suggestion.",
        ],
      },
      {
        heading: 'Letter reversals and transpositions',
        paragraphs: [
          "Reversing similar-looking letters (b/d, p/q) or swapping the order of letters within a word produces two different kinds of mistake. Some swaps land on a different real word — 'form' instead of 'from', 'was' instead of 'saw' — which spellcheck has no reason to flag since the result is correctly spelled. Others produce a non-word, like 'becuase' for 'because' (the 'a' and 'u' swapped) — spellcheck does catch these, but can suggest the wrong fix. 'Recieve' for 'receive' is a similar adjacent-letter swap, and also the classic \"i before e except after c\" rule — it's not a phonetic error (the two spellings sound identical), it's a memorised convention that's easy to get backwards.",
        ],
      },
      {
        heading: 'Missing or duplicated small words',
        paragraphs: [
          "Small function words — a, the, of, to, is — are easy to drop or double up while writing, especially in longer sentences where working memory is doing more of the load-bearing. Because the sentence often still parses without them, or reads slightly awkwardly rather than being obviously wrong, this is one of the errors reading text aloud catches far more reliably than reading it silently.",
        ],
      },
      {
        heading: 'Why writing is hard with dyslexia',
        paragraphs: [
          "Spelling, working memory and letter formation are separate skills, and dyslexia can affect each one differently from person to person. Spelling difficulty often comes from weaker phonological processing — the link between a sound and the letters that represent it is less automatic, so spelling has to be worked out consciously rather than recalled instantly. Working memory difficulty shows up mid-sentence: holding a sentence's planned structure in mind while also spelling each word and tracking what's already been written takes more conscious effort, which is why sentences can run on, lose their thread, or drop a word partway through. None of this reflects how good the underlying idea is — it's a production bottleneck between the idea and the page.",
        ],
      },
      {
        heading: 'Handwriting',
        paragraphs: [
          "Handwriting adds a layer that discussions of dyslexia and writing often skip: physically forming letters is a sequencing and motor-planning task in its own right, on top of spelling and sentence structure. For many dyslexic writers, handwriting is slower and more effortful than typing, because typing removes one layer of that sequencing — selecting a whole letter with one keystroke rather than planning and executing its shape by hand. That's a reasonable, common reason to prefer typing or voice dictation for anything beyond a quick note, and it's a legitimate adjustment to ask for at school or work rather than something to push through unaided.",
        ],
      },
      {
        heading: 'Working memory and writing',
        paragraphs: [
          "Working memory is the mental workspace used to hold a sentence's structure, the word choices made so far, and where the sentence is going, all at once, while also handling spelling and phrasing. For a sentence of any length, that's a lot to hold simultaneously, and dyslexia often means less of that workspace is available for planning because more of it is taken up by decoding spelling as you go. In practice, this is why writing in shorter sentences, or dictating a rough version before editing, tends to work better than trying to build a long, complex sentence correctly in one pass — it reduces how much has to be held in mind at once.",
        ],
      },
      {
        heading: 'Strategies for study',
        paragraphs: [
          "If dyslexia affects studying, a few adjustments consistently help more than trying to write under the same conditions as everyone else:",
        ],
        list: [
          "Extra time in exams and coursework deadlines, arranged through your school, college or university's support services — this is a standard, recognised adjustment, not a special favour.",
          'Reading your own writing aloud, or using text-to-speech, instead of silently re-reading it — your eyes tend to skip errors your ears catch.',
          'Getting ideas down by talking them through or dictating a rough draft first, then editing as a separate pass, rather than trying to get spelling, structure and ideas right in one go.',
          "In UK higher education, the Disabled Students' Allowance (DSA) can fund specialist software, equipment and support — it's worth checking eligibility through your university's disability service even if you've never used formal support before.",
        ],
      },
      {
        heading: 'Strategies for the workplace',
        paragraphs: [
          'The same difficulties show up at work — emails, reports, meeting notes — and employers in England, Scotland and Wales have a legal duty to help: under the Equality Act 2010, they must make reasonable adjustments for employees with a disability, which dyslexia can qualify as. (Northern Ireland has its own, broadly similar disability discrimination law rather than the Equality Act 2010.) In practice that can mean extra time on written tasks, permission to use assistive software, or written instructions instead of verbal-only ones.',
          'Access to Work, a UK government grant, can fund assistive software and equipment directly for employed and self-employed adults — often at little or no cost to you or your employer. Asking HR or your manager directly, rather than working around the problem alone, is usually the more effective route.',
        ],
      },
      {
        heading: 'Where a tool like DyslexiaWrite fits in',
        paragraphs: [
          "DyslexiaWrite is built around each of these specifically: phonetic and homophone-aware spelling correction instead of generic spellcheck, text-to-speech read-back with word-level highlighting for proofreading by ear, voice dictation so typing and spelling aren't blocking you from getting ideas down, and sentence rewriting that shortens and clarifies without changing your meaning. There's a free tier with no card required, and UK employees and the self-employed may be able to get it funded through Access to Work.",
        ],
      },
    ],
    faqs: [
      {
        q: 'Does spellcheck catch dyslexic spelling mistakes?',
        a: "Only some of them. Homophones (their/there) and reversals that land on another real word (form/from, was/saw) are invisible to spellcheck since both results are correctly-spelled words — there's nothing to flag. Phonetic misspellings and other non-words (thort, becuase) are usually caught, but spellcheck can suggest the wrong fix if several real words are a similar edit-distance away.",
      },
      {
        q: 'What are the most common dyslexia spelling mistakes?',
        a: 'Four patterns cover most of them: homophones used in the wrong context, phonetic spelling (writing a word the way it sounds), letter reversals and transpositions that either land on another real word or produce a non-word, and missing or duplicated small function words in longer sentences.',
      },
      {
        q: 'Is dyslexia just bad spelling?',
        a: "No. Dyslexia affects how the brain processes phonology, working memory and sequencing — spelling is one visible symptom, not the condition itself. It has nothing to do with effort or intelligence, and the same person can be a strong thinker or communicator while finding spelling and sentence-level writing mechanics genuinely harder than most people.",
      },
      {
        q: 'Can Access to Work pay for spelling and writing software?',
        a: 'Potentially, yes. Access to Work, a UK government grant, can fund assistive writing software like DyslexiaWrite in full for employed and self-employed adults in England, Scotland and Wales — subject to an assessment and approval, which isn\'t guaranteed.',
      },
    ],
    relatedLinks: [
      { label: 'Dyslexia writing support: practical tips and tools', href: '/guides/how-to-write-with-dyslexia' },
      { label: 'Best writing tools for dyslexia: an honest comparison', href: '/guides/best-writing-tools-for-dyslexia' },
      { label: 'Dyslexia software for the workplace', href: '/guides/dyslexia-software-for-the-workplace' },
      { label: 'Is DyslexiaWrite funded through Access to Work?', href: '/access-to-work' },
      { label: 'How DyslexiaWrite compares to Grammarly', href: '/vs/grammarly' },
      { label: 'How DyslexiaWrite compares to ClaroRead', href: '/vs/claroread' },
    ],
    references: [
      { label: 'British Dyslexia Association — What is dyslexia?', url: 'https://www.bdadyslexia.org.uk/dyslexia' },
      { label: 'NHS — Dyslexia in adults', url: 'https://www.nhs.uk/conditions/dyslexia-in-adults/' },
      { label: 'Equality Act 2010 (legislation.gov.uk)', url: 'https://www.legislation.gov.uk/ukpga/2010/15/contents' },
      { label: 'Disability Discrimination Act 1995 — Northern Ireland (legislation.gov.uk)', url: 'https://www.legislation.gov.uk/ukpga/1995/50/contents' },
    ],
  },
  {
    slug: 'best-writing-tools-for-dyslexia',
    title: 'Best Writing Tools for Dyslexia in 2026',
    h1: 'Best Writing Tools for Dyslexia: An Honest Comparison',
    description:
      'A fair comparison of the main writing tools for dyslexia — DyslexiaWrite, Read&Write, Ghotit, ClaroRead, Microsoft Immersive Reader and Grammarly — and what each one actually does.',
    publishedAt: '2026-11-16',
    readingTime: '7 min read',
    author: { name: 'Simon Lane', title: 'Founder, DyslexiaWrite' },
    ctaText: 'Try DyslexiaWrite free and see if it fits how you write',
    sections: [
      {
        paragraphs: [
          "There isn't one \"best\" tool for dyslexia, because dyslexia doesn't get in the way of writing in just one place. Some people's biggest obstacle is getting words onto the page at all; for others it's proofreading, or reading back what they've written, or just the fatigue of forming sentences. We make one of the tools below, so we're not a neutral reviewer — but we'd rather you pick the right fit, including a different one, than pick us for the wrong reason. Here's what each one actually does.",
        ],
      },
      {
        heading: 'At a glance',
        paragraphs: [
          "A quick comparison before the detail below. \"Best for\" is the thing each tool is built around, not a ranking.",
        ],
        table: {
          headers: ['Tool', 'Best for', 'Price'],
          rows: [
            ['DyslexiaWrite', 'Writing and understanding together — simplifying, rewriting, reading support, in one app', 'Free tier; paid plans from £6.99/mo'],
            ['Microsoft Immersive Reader', 'Free reading support inside Word, Outlook, Teams and Edge', 'Free'],
            ['Read&Write (Texthelp)', 'A broad literacy toolkit across many apps — common in schools and workplaces', 'Paid, usually via institutional licence'],
            ['Ghotit', 'Spelling and grammar correction tuned to dyslexic error patterns specifically', 'Paid, individual licence'],
            ['ClaroRead', 'Text-to-speech while you type, plus scan-and-read for printed text', 'Paid, individual licence'],
            ['Grammarly', 'General grammar/style checking for any writer, not dyslexia-specific', 'Free tier; paid plans'],
          ],
        },
      },
      {
        heading: 'DyslexiaWrite',
        paragraphs: [
          "Built specifically around the two things that tend to compound for dyslexic writers: getting ideas down (dictation, a Writing Coach, sentence rewriting for tone and clarity) and reading back what's there, your own writing or anything else (read-aloud with word-level highlighting, adjustable fonts and page tint, page simplification via the Chrome extension). It also includes a conventional, rules-based grammar/spell checker — off by default — but that's one feature among several, not the main point of the product.",
        ],
      },
      {
        heading: 'Microsoft Immersive Reader',
        paragraphs: [
          "Free, and already built into Word, OneNote, Outlook, Teams and Edge if you use Microsoft 365. It reads text aloud with line focus and syllable breakdown, which genuinely helps with reading fluency. It doesn't help with writing itself, dictation, or rewriting — it's a reading tool, not a writing one. If you already live in Microsoft apps and just need reading support, it's the easiest free option. See our full comparison of DyslexiaWrite vs Microsoft Immersive Reader.",
        ],
      },
      {
        heading: 'Read&Write by Texthelp',
        paragraphs: [
          "The most comprehensive toolkit on this list — word prediction, text-to-speech, study and research tools, all bundled together and working across many applications, not just one editor. It's also the one most schools and workplaces already have through an institutional licence, which is worth checking before buying anything else. The breadth is the trade-off too: it's a bigger, more complex tool than something built around just writing and reading back.",
        ],
      },
      {
        heading: 'Ghotit Real Writer & Reader',
        paragraphs: [
          "Built specifically to catch the kind of spelling and grammar errors dyslexic and dysgraphic writers make — not generic typos, but phonetic spellings and malapropisms that standard spellcheck usually misses. If spelling correction specifically is your main obstacle, this is a genuine specialist in that one area. It's narrower than an all-in-one tool: less built around dictation, reading support or rewriting for tone.",
        ],
      },
      {
        heading: 'ClaroRead',
        paragraphs: [
          "A talking word processor: it reads your text aloud as you type, with word highlighting, plus a scan-and-read feature for printed documents via your phone's camera. Strong if read-aloud while writing is what you need most. See our full comparison of DyslexiaWrite vs ClaroRead.",
        ],
      },
      {
        heading: 'Grammarly',
        paragraphs: [
          "Grammarly isn't built for dyslexia specifically — it's a general grammar and style checker used by all kinds of writers. It's thorough at catching conventional errors, but its feedback leans on grammatical terminology (passive voice, comma splices) that can be its own obstacle if labelling the error isn't what helps you fix it. See our full comparison of DyslexiaWrite vs Grammarly.",
        ],
      },
      {
        heading: 'What to actually look for',
        paragraphs: [
          "Before comparing feature lists, it's worth being honest about where your own friction actually is:",
        ],
        list: [
          "Getting started — if a blank page is the hardest part, prioritise dictation and a tool that helps you plan, not just correct.",
          "Proofreading your own writing — look for read-aloud with word-level highlighting, not just a text-to-speech button.",
          "Spelling specifically — a dyslexia-tuned checker (like Ghotit, or DyslexiaWrite's grammar check) will catch more than generic spellcheck.",
          "Reading other people's documents — page/document simplification and adjustable fonts matter more here than writing features.",
          "Cost — check what your school or employer already has (Read&Write and Immersive Reader are often already available) before paying for something new.",
        ],
      },
    ],
    faqs: [
      {
        q: 'What is the best free tool for dyslexia?',
        a: "Microsoft Immersive Reader is the strongest free option if you already use Microsoft 365 and mainly need reading support. DyslexiaWrite's free tier covers simplification, basic rewriting and read-aloud if you also want help writing, not just reading.",
      },
      {
        q: 'Do I need separate tools for reading and writing?',
        a: "Not necessarily. Microsoft Immersive Reader, Read&Write, ClaroRead and Ghotit each focus on one side more than the other (mostly reading, or mostly spelling/grammar). DyslexiaWrite and Read&Write are the two here built to cover both in one place.",
      },
      {
        q: 'Can any of these be funded rather than paid for myself?',
        a: "In the UK, Access to Work can fund assistive writing software for employed and self-employed adults, subject to an assessment and approval — it isn't automatic. Disabled Students' Allowance may help students, though the rules for assistive software under DSA are currently under review, so check the current position before relying on it.",
      },
    ],
    relatedLinks: [
      { label: 'Dyslexia writing support: practical tips and tools', href: '/guides/how-to-write-with-dyslexia' },
      { label: 'Dyslexia software for the workplace', href: '/guides/dyslexia-software-for-the-workplace' },
      { label: 'How DyslexiaWrite compares to Grammarly', href: '/vs/grammarly' },
      { label: 'How DyslexiaWrite compares to ClaroRead', href: '/vs/claroread' },
      { label: 'How DyslexiaWrite compares to Microsoft Immersive Reader', href: '/vs/immersive-reader' },
      { label: 'Full feature and pricing comparison', href: '/compare' },
      { label: 'Is DyslexiaWrite funded through Access to Work?', href: '/access-to-work' },
    ],
    references: [
      { label: 'British Dyslexia Association — dyslexia factsheet', url: 'https://www.bdadyslexia.org.uk/dyslexia' },
      { label: 'Microsoft — Immersive Reader', url: 'https://www.microsoft.com/en-us/education/products/immersive-reader' },
      { label: 'Texthelp — Read&Write', url: 'https://www.texthelp.com/products/read-write-education/' },
      { label: 'Ghotit — Real Writer & Reader', url: 'https://www.ghotit.com/' },
      { label: 'ClaroSoftware — ClaroRead', url: 'https://www.clarosoftware.com/claroread' },
    ],
  },
  {
    slug: 'dyslexia-software-for-the-workplace',
    title: 'Dyslexia Software for the Workplace: A Practical Guide',
    h1: 'Dyslexia Software for the Workplace',
    description:
      'What dyslexia support actually looks like at work, how it gets paid for — individually through Access to Work or organisation-wide — and what to check before choosing a tool.',
    publishedAt: '2026-12-22',
    readingTime: '6 min read',
    author: { name: 'Simon Lane', title: 'Founder, DyslexiaWrite' },
    ctaText: 'See how DyslexiaWrite works for one person, or get a quote for your whole team',
    sections: [
      {
        paragraphs: [
          "Dyslexia at work usually shows up in the gaps around the job itself — writing emails that sound as capable as you are, reading dense reports without losing the thread, proofreading something before it goes to a client. The right software closes those gaps, but \"the right software\" depends on whether you're buying it for yourself or for a team, and that changes both what you need and how it gets funded.",
        ],
      },
      {
        heading: 'Buying for yourself',
        paragraphs: [
          "If you're an employed or self-employed adult in the UK, Access to Work — a government grant, not a loan — can fund assistive software like DyslexiaWrite, subject to an assessment and approval. It isn't automatic, and the employer isn't the one applying; you are. We've written a full walkthrough of the application process, including the wording that tends to speed approval up.",
        ],
      },
      {
        heading: 'Buying for a team',
        paragraphs: [
          "If you're in HR, L&D, or managing a team with one or more dyslexic employees, an individual Access to Work claim per person doesn't scale, and it puts the burden on each employee to self-identify and apply. An organisation-wide licence covers everyone under one agreement — no individual applications, no per-person assessment — and is usually the more practical route once you're past a handful of people. We quote this directly rather than through a self-serve checkout, since team size and rollout vary enough that a fixed price rarely fits.",
        ],
      },
      {
        heading: 'What to check before choosing a tool',
        paragraphs: [
          "Workplace software has a few requirements that consumer tools don't always meet:",
        ],
        list: [
          "Does it work across what you actually use — email, Word/Google Docs, Slack or Teams — or only inside its own editor?",
          "What happens to the text people type? Several \"AI writing\" tools send everything through a third-party model by default; for work content, check what's logged and where.",
          "Does it explain writing issues in plain language, or only with grammatical terms (passive voice, subordinate clause) that are their own barrier for some dyslexic adults?",
          "Can it be rolled out and billed as one licence, or does each person need to sign up and pay individually?",
          "Reasonable adjustments under the Equality Act 2010 don't require a specific product — they require that the barrier is actually removed, so it's worth checking a tool against the actual task, not just a feature list.",
        ],
      },
    ],
    faqs: [
      {
        q: 'Does Access to Work cover software for my job?',
        a: 'It can — Access to Work can fund assistive writing software like DyslexiaWrite in full for employed and self-employed adults in England, Scotland and Wales, subject to an assessment and approval. See our full Access to Work guide for the application process.',
      },
      {
        q: 'How do we get this for a whole team rather than one person at a time?',
        a: "Get a quote through our Enterprise page — tell us roughly how many people and we'll come back with pricing and rollout details. There's no self-serve checkout for team licences since requirements vary too much for a fixed price.",
      },
      {
        q: 'Is dyslexia support at work a legal requirement?',
        a: 'In the UK, dyslexia can be a disability under the Equality Act 2010, which requires employers to make reasonable adjustments. What counts as reasonable depends on the role and the barrier, not a specific product.',
      },
    ],
    relatedLinks: [
      { label: 'Access to Work: funding guide for individuals', href: '/access-to-work' },
      { label: 'Get a quote for your team', href: '/enterprise' },
      { label: 'Dyslexia writing support: practical tips and tools', href: '/guides/how-to-write-with-dyslexia' },
      { label: 'Best writing tools for dyslexia: an honest comparison', href: '/guides/best-writing-tools-for-dyslexia' },
      { label: 'Full feature and pricing comparison', href: '/compare' },
    ],
    references: [
      { label: 'GOV.UK — Access to Work: get support if you have a disability or health condition', url: 'https://www.gov.uk/access-to-work' },
      { label: 'Equality Act 2010 (legislation.gov.uk)', url: 'https://www.legislation.gov.uk/ukpga/2010/15/contents' },
      { label: 'British Dyslexia Association — dyslexia in the workplace', url: 'https://www.bdadyslexia.org.uk/dyslexia/dyslexia-in-the-workplace' },
    ],
  },
];

export function getGuideBySlug(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
