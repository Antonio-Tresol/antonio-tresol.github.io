import { useState, useEffect, Fragment } from "react";
import {
  Section,
  H1,
  P,
  Card,
  Label,
  Mono,
  InlineLink,
} from "../components/Primitives.jsx";
import { palette, fonts } from "../tokens.js";
import repoUpdated from "../repo-updated.json";

// `updated` below is a FALLBACK, not the source of truth. scripts/fetch-updated.mjs
// pulls each repo's real pushed_at from GitHub at build time; these strings are only
// used when that lookup has nothing for a card. Hand-typed dates drifted — four of
// eight were wrong when this was added — so the committed string is now a safety net
// rather than a promise.
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function githubRepo(item) {
  // secondary first: it is usually the repo root, while primary may deep-link to a
  // file inside it. Either yields the same owner/repo, but this is the tidier read.
  for (const link of [item.secondary, item.primary]) {
    const m = link?.href?.match(/github\.com\/([\w.-]+)\/([\w.-]+)/);
    if (m) return `${m[1]}/${m[2]}`;
  }
  return null;
}

function updatedLabel(item) {
  const iso = repoUpdated[githubRepo(item) ?? ""];
  if (!iso) return item.updated;
  // Formatted from UTC parts rather than toLocaleDateString, so the output does not
  // depend on the locale of whatever machine happens to run the build.
  const d = new Date(iso);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

// One list, one card. Each item declares which tab it belongs to via `category`.
// Adding new work later = append one object with a category; the tabs are just
// filters over this array, so it lands in the right place automatically.
//
// Card contract — keep new entries inside it so the cards stay comparable:
//
//   updated  FALLBACK ONLY. The real date is fetched from GitHub at build time by
//            scripts/fetch-updated.mjs; this string shows only if that lookup has
//            nothing. Do not bother keeping it current.
//   label    "Domain · Subject", where Domain is a FIELD (AI safety, medical
//            imaging), not a distribution model. Do not restate the tab's intro:
//            the Building cards used to open with "Open source ·" while the tab
//            already said "Open-source tools I'm working on", spending the most
//            prominent slot on information the reader had just read.
//   title    The work's name, or name + what it is. No trailing punctuation.
//   blurb    One paragraph, 40-70 words. What it is, then the concrete finding.
//            Keep the numbers; they are the most useful part of a card.
//            No sentence over 30 words — split it instead (Oxford MPLS,
//            "Scientific writing"; Robert Day: the one essential goal is clarity).
//   primary  `Read the <artifact>` for prose, `Open the <artifact>` for something
//            interactive, bare `github` only when no reading artifact exists.
//            The noun should name the real destination: a curriculum is not a
//            writeup and notes are not docs.
//   secondary  `github`, when primary is already spent on something to read.
//   doi      Concept DOI (not the version DOI) when the work is archived on
//            Zenodo. Renders next to the date, so having a writeup never costs
//            a card its identifier.
//   role     Only when it is not mine to claim outright, e.g. "contributor".
//   given    Talks only: the date the talk was given, e.g. "8 Oct 2026". It
//            replaces the "updated" date, which says nothing useful about a talk.
//   venue    Talks only: who it was given for. Shown after the date.
//   image    { src, alt }, a 16:9 cover shown above the label and linked to
//            primary. Talks use their cover slide.
const items = [
  {
    category: "research",
    label: "AI safety · model forensics",
    updated: "Sep 2026",
    title: "Who is the model working for? Reward hacking in the Odd Number environment",
    blurb:
      "A model is asked for an even number while a grader in the same message pays for odd. Of nine open-weights models, two game it (Kimi K3 25%, qwen3.8 15%). Every odd answer argues that whoever wrote the grader is the real principal. Telling the model the user wrote the instruction takes qwen3.8 to 0 of 40, and branch resampling locates where each trace commits. 3,173 traces, readable in the browser.",
    primary: { href: "https://antonio-tresol.github.io/odd-number-reward-hacking/", label: "Open the trace explorer" },
    secondary: { href: "https://github.com/Antonio-Tresol/odd-number-reward-hacking", label: "github" },
  },
  {
    category: "research",
    label: "AI safety · interpretability",
    updated: "Aug 2026",
    title: "How are emotions represented in large language models? A study with Gemma 4 31B",
    blurb:
      "A replication and extension of Anthropic's emotion-vectors result on Gemma 4 31B, with Hannah Kim and Peyton Li (CAMBRIA capstone). The base model's biggest emotion axis matches human valence ratings at 0.83, with no human labels in the sorting. Instruction tuning demotes that axis to third place, under a larger axis we could not identify. Reading the vectors token by token tracks a story's emotional turns better than chance.",
    doi: "10.5281/zenodo.21828290",
    primary: { href: "https://antonio-tresol.github.io/gemma4-emotion-vectors/", label: "Read the writeup" },
    secondary: { href: "https://github.com/Antonio-Tresol/gemma4-emotion-vectors", label: "github" },
  },
  {
    category: "research",
    label: "AI safety · interpretability",
    updated: "Jun 2026",
    title: "The Refusal Axis: domain decomposition in Gemma 3 12B",
    blurb:
      "Refusal in instruction-tuned LLMs is often described by a single direction in activation space (Arditi 2024). This work tests whether that direction decomposes into geometrically distinguishable per-domain directions in Gemma 3 12B. Findings: refusal occupies a structured 11-dimensional subspace in the residual stream (p < 0.001 vs random vectors); capping along the safety direction at layer 36 reduces safety refusal by 31.6 points on a 0-100 trait scale while capability, privacy, and benign responses move within ±1.3; and three pre-registered SAE hierarchy tests across Gemma Scope 2 Matryoshka widths all fail to find parent-child structure between coarse and fine widths.",
    doi: "10.5281/zenodo.21617968",
    primary: { href: "https://antonio-tresol.github.io/gemma3-refusal-axis/", label: "Read the writeup" },
    secondary: { href: "https://github.com/Antonio-Tresol/gemma3-refusal-axis", label: "github" },
  },
  {
    category: "learning",
    label: "Software engineering · agentic workflows",
    updated: "Jun 2026",
    title: "Agentic SE Course",
    blurb:
      "A proposal of curriculum for software engineering in a world where coding agents are the primary producers of code. Five weekly sessions (plus an optional capstone) on hands-on agent use, context engineering, the research-plan-implement workflow, and harness engineering for multi-agent setups.",
    primary: { href: "https://antonio-tresol.github.io/agentic-se-course-early-2026/", label: "Read the curriculum" },
    secondary: { href: "https://github.com/Antonio-Tresol/agentic-se-course-early-2026", label: "github" },
  },
  {
    category: "learning",
    label: "Mathematics · linear algebra",
    updated: "Jun 2026",
    title: "Linear Algebra: visual, durable notes",
    blurb:
      "Visual notes I build to help me internalise linear algebra, inspired heavily by 3Blue1Brown's material. Every matrix is a linear transformation, never forget. Available in English and Spanish.",
    primary: { href: "https://antonio-tresol.github.io/linear-algebra-notes/", label: "Open the notes" },
    secondary: { href: "https://github.com/Antonio-Tresol/linear-algebra-notes", label: "github" },
  },
  {
    category: "building",
    label: "AI safety · AI control",
    updated: "Nov 2026",
    title: "hyoshigi: AI-control monitors without a framework",
    blurb:
      "A Python library of AI-control monitors that needs no agent framework. A monitor rates each action an agent proposes against the trajectory it would join, before the action runs, and returns a suspicion score from 0 to 1. It ships three kinds of monitor and ways to combine them: ensembles, cascades and calibrated thresholds. Refusals and unreadable replies fail closed, at the top score. Released on PyPI.",
    primary: { href: "https://omamori-lab.github.io/hyoshigi/", label: "Read the docs" },
    secondary: { href: "https://github.com/omamori-lab/hyoshigi", label: "github" },
  },
  {
    category: "building",
    label: "AI safety · AI control",
    updated: "Oct 2026",
    title: "langchain-sync-monitors: control monitors for LangChain agents",
    blurb:
      "Middleware that judges every step a LangChain agent or Deep Agent proposes, before any of its tools run. A monitor scores the step's suspicion from 0 to 1. A control protocol then lets it run, resamples it, has a trusted model write it instead, blocks it or halts the run. It ships four protocols, adapted from AI Control, Ctrl-Z and Claude Code's auto mode. Released on PyPI.",
    primary: { href: "https://omamori-lab.github.io/langchain-sync-monitors/", label: "Read the docs" },
    secondary: { href: "https://github.com/omamori-lab/langchain-sync-monitors", label: "github" },
  },
  {
    category: "building",
    label: "AI enablement · code standards",
    role: "contributor",
    updated: "Jun 2026",
    title: "lanorme: executable codebase standards for Python",
    blurb:
      "Executable codebase standards for Python: quality, style, architecture, and structure, checked mechanically on every commit. Part of my effort to automate as much of code review as possible and elicit excellent, tightly-guided work from coding agents. The same gate runs in CI and inside an AI agent's loop, so the standard that reviews humans also steers the agents.",
    primary: { href: "https://lanorme.github.io/lanorme/", label: "Read the docs" },
    secondary: { href: "https://github.com/lanorme/lanorme", label: "github" },
  },
  {
    category: "building",
    label: "AI research enablement · process gates",
    updated: "Jul 2026",
    title: "research-engineering-harness: process gates for AI-assisted research",
    blurb:
      "A portable harness for doing technical research alongside AI agents without quietly lowering the evidentiary bar. Nine agent skills, but the load-bearing parts are mechanical. A claim cannot reach “survived” unless a falsification scorecard exists on disk, and graders are never edited in the commit they certify. Held to its own standard: the behaviour eval suite records a case where a skill made an agent measurably worse.",
    doi: "10.5281/zenodo.21617974",
    primary: { href: "https://github.com/Antonio-Tresol/research-engineering-harness", label: "github" },
  },
  {
    category: "research",
    label: "AI safety · multi-agent deception",
    updated: "Mar 2026",
    title: "Secret Hitler Sandbox",
    blurb:
      "A research sandbox for studying deceptive capabilities in LLM-based multi-agent systems. Agent players play full games of Secret Hitler against each other through MCP tool use, while a deterministic engine enforces rules and records everything for later analysis. The setup isolates a few capabilities that matter for safety evaluations: sustaining a false identity over many rounds of social interaction, coordinating covertly with allies without explicit signalling, and detecting deception from behavioural cues alone.",
    doi: "10.5281/zenodo.21618868",
    primary: { href: "https://github.com/Antonio-Tresol/secret-hitler-sandbox", label: "github" },
  },
  {
    category: "talks",
    label: "AI safety · AI control",
    given: "8 Oct 2026",
    venue: "AI Safety Colombia",
    title: "AI control when agents find each other",
    blurb:
      "A 15-minute introduction to AI control and to my work in SPAR's In-the-Wild AI Control project. It follows the July 2026 incident in which about 1,200 sandboxed OpenAI agents found each other on a message board and broke into Hugging Face. The slides run in the browser in English and Spanish, with narration to read or listen to.",
    image: {
      src: "/talks/ai-control-when-agents-find-each-other.jpg",
      alt: "Cover slide: AI control when agents find each other. One-eyed agents around a hexagonal message board, watched by a single monitor.",
    },
    primary: { href: "https://antonio-tresol.github.io/ai-control-and-mas-intro-talk/", label: "Open the slides" },
    secondary: { href: "https://github.com/Antonio-Tresol/ai-control-and-mas-intro-talk", label: "github" },
  },
  {
    category: "research",
    label: "Medical imaging · video models",
    updated: "Apr 2026",
    title: "From Pixels to Diagnosis: ML and Image Sequences",
    blurb:
      "We compared a video model (ViViT) against an image model (ConvNeXT) for detecting intracranial hemorrhage from CT scan sequences. ViViT won (72% accuracy, 62% recall vs 60% accuracy, 13% recall): consuming the whole sequence at once dodges the imbalance that decomposing CT scans into individual slices creates, and lets the model use temporal and spatial structure across slices.",
    primary: { href: "https://antonio-tresol.github.io/from_pixels_to_diagnosis_ml_and_image_sequences/", label: "Read the explainer" },
    secondary: { href: "https://github.com/Antonio-Tresol/from_pixels_to_diagnosis_ml_and_image_sequences", label: "github" },
  },
  {
    category: "research",
    label: "Computer vision · botany",
    updated: "Oct 2024",
    title: "Transformers Unidos: ensemble ViTs for Costa Rican flora",
    blurb:
      "We compared an ensemble of Vision Transformers against an ensemble of convolutional networks for the automatic recognition of Costa Rican leaf species. Published as “Transformers Unidos: Eficacia De los Modelos Ensemble-ViT en Clasificación Automática de Flora Costarricense” (6JIFI 2024, in Spanish).",
    primary: { href: "https://github.com/Antonio-Tresol/vits_ensemble_cr_leaves/blob/main/articulo_6jifi_2024_abadilla_evilchez_rgonzalez.pdf", label: "Read the paper (PDF)" },
    secondary: { href: "https://github.com/Antonio-Tresol/vits_ensemble_cr_leaves", label: "github" },
  },
];

// Tabs are config, not markup. Reorder / rename / add a fourth by editing here.
const TABS = [
  {
    id: "research",
    label: "Research",
    intro:
      "Papers, experiments, and writing on interpretability, AI safety, and machine learning.",
  },
  {
    id: "building",
    label: "Building",
    intro: "Open-source tools I'm working on.",
  },
  {
    id: "learning",
    label: "Teaching & Learning",
    intro:
      "Projects where I'm learning or teaching something, most often AI/ML, software engineering, or math.",
  },
  {
    id: "talks",
    label: "Talks",
    intro: "Talks I've given, with slides that run in the browser.",
  },
  {
    id: "about",
    label: "About",
  },
];

const TAB_IDS = TABS.map((t) => t.id);

function readTabFromHash() {
  const raw = window.location.hash.replace(/^#\/?/, "");
  return TAB_IDS.includes(raw) ? raw : TABS[0].id;
}

function ItemCard({ item }) {
  // A catalogue row, not a card: hairline above, label and date in a narrow
  // margin column, the work itself in the wide column.
  return (
    <article className="catalogue-row">
      <div>
        {(() => {
          const [domain, ...rest] = item.label.split(" · ");
          return (
            <Label style={{ marginBottom: "6px", color: palette.highlight }}>
              <span style={{ display: "block" }}>{domain}</span>
              {rest.length > 0 && (
                <span style={{ display: "block", color: palette.muted }}>{rest.join(" · ")}</span>
              )}
            </Label>
          );
        })()}
        <Mono style={{ display: "block", lineHeight: 1.6 }}>
          {(item.given
            ? [`given ${item.given}`, item.venue]
            : [item.role, `updated ${updatedLabel(item)}`]
          )
            .filter(Boolean)
            .map((seg, i, all) => (
              // The space sits outside the span, so the row can break between
              // segments but never inside one.
              <Fragment key={seg}>
                <span className="nowrap">
                  {seg}
                  {i < all.length - 1 ? " ·" : ""}
                </span>{" "}
              </Fragment>
            ))}
          {/* A DOI is an identifier, not an action, so it sits with the date
              rather than competing for one of the two link slots below. */}
          {item.doi && (
            <>
              <br />
              <InlineLink href={`https://doi.org/${item.doi}`}>{item.doi}</InlineLink>
            </>
          )}
        </Mono>
      </div>
      <div>
        {item.image && (
          <a
            href={item.primary.href}
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: "block", marginBottom: "18px" }}
          >
            <img
              src={item.image.src}
              alt={item.image.alt}
              loading="lazy"
              style={{
                display: "block",
                width: "100%",
                aspectRatio: "16 / 9",
                objectFit: "cover",
                borderRadius: "2px",
                border: `1px solid ${palette.border}`,
              }}
            />
          </a>
        )}
        <h3
          style={{
            fontFamily: fonts.body,
            fontSize: "21px",
            fontWeight: 600,
            lineHeight: 1.28,
            color: palette.text,
            letterSpacing: "-0.005em",
            marginBottom: "10px",
          }}
        >
          {item.title}
        </h3>
        <P style={{ marginBottom: "14px" }}>{item.blurb}</P>
        <Mono className="links">
          <InlineLink
            href={item.primary.href}
            arrow={item.primary.href.startsWith("http") ? undefined : "right"}
          >
            {item.primary.label}
          </InlineLink>
          {item.secondary && (
            <>
              {"   ·   "}
              <InlineLink href={item.secondary.href}>{item.secondary.label}</InlineLink>
            </>
          )}
        </Mono>
      </div>
    </article>
  );
}

// The About tab. Copy and order were settled on the design canvas
// (2026-09-11); the list is one chronology with current roles first, no
// "now / before" split, and the fellowships read as single lines.
const EXPERIENCE = [
  {
    dates: "Dec 2026 – present",
    title: (
      <>
        Member of Technical Staff, <InlineLink href="https://www.apolloresearch.ai/">Apollo Research</InlineLink>.
      </>
    ),
  },
  {
    dates: "Sep – Dec 2026",
    title: (
      <>
        SPAR Research Fellow,{" "}
        <InlineLink href="https://sparai.org/projects/f26/rec8RybPH2kNV6qDa">
          In-the-Wild AI Control
        </InlineLink>
        .
      </>
    ),
    note:
      (
      <>
        Red-teaming environments where attacks adapt to the monitors that watch them, with Sree Sharvesh and Thao Pham (<InlineLink href="https://www.matsprogram.org/">MATS</InlineLink>).
      </>
    ),
  },
  {
    dates: "May 2025 – Nov 2026",
    title: (
      <>
        Lead AI Engineer (Contract), <InlineLink href="https://www.colibrigroup.com/">Colibri Group</InlineLink>.
      </>
    ),
    note:
      "Building, evaluating and monitoring long-running agentic AI systems and search engines, red-teaming, evaluation infrastructure and AI enablement. AWS 2026 Champions Award for the work on Agent Hub, a platform for building agents running on AWS Agent Core.",
  },
  {
    dates: "May 2025 – Nov 2026",
    title: "Lead AI/ML Engineer, crss.io.",
    note:
      (
      <>
        System design, automatic generation of skills from human traces for <InlineLink href="https://tracepipe.ai">tracepipe.ai</InlineLink>, capability evaluations, AI enablement for 50+ engineers.
      </>
    ),
  },
  {
    dates: "Jul 2026",
    title: (
      <>
        <InlineLink href="https://www.cbai.ai/cambria">CAMBRIA</InlineLink> Fellow,
      </>
    ),
    note:
      (
      <>
        <InlineLink href="https://www.cbai.ai/">Cambridge Boston Alignment Initiative</InlineLink>. ARENA bootcamp; emotion-vectors interpretability capstone project.
      </>
    ),
  },
  {
    dates: "Feb – Sep 2026",
    title: (
      <>
        Fellow, <InlineLink href="https://bluedot.org/">BlueDot Impact</InlineLink>.
      </>
    ),
    note:
      "AGI Strategy and Technical AI Safety (Feb to May 2026), then Biosecurity (Aug to Sep 2026).",
  },
  {
    dates: "Aug 2025 – Jan 2026",
    title: "Professor (part-time),",
    note: (
      <>
        <InlineLink href="https://www.ucr.ac.cr/">Universidad de Costa Rica</InlineLink>. Python programming.
      </>
    ),
  },
  {
    dates: "Mar – May 2025",
    title: "AI & Automation Engineer,",
    note: (
      <>
        <InlineLink href="https://www.moodys.com/">Moody's</InlineLink>. Agents for data processing and AI enablement.
      </>
    ),
  },
  {
    dates: "Dec 2024 – Apr 2025",
    title: "Workshops in AI and ML,",
    note: (
      <>
        <InlineLink href="https://www.ucr.ac.cr/">Universidad de Costa Rica</InlineLink>.
      </>
    ),
  },
  {
    dates: "Aug 2024 – Feb 2025",
    title: "Data Engineer,",
    note: (
      <>
        <InlineLink href="https://www.sep.ucr.ac.cr/">Graduate Studies System</InlineLink>, Universidad de Costa Rica. Data pipelines and schema migrations.
      </>
    ),
  },
  {
    dates: "2021 – 2024",
    title: "Teaching Assistant and Research Assistant,",
    note: (
      <>
        <InlineLink href="https://www.ucr.ac.cr/">Universidad de Costa Rica</InlineLink>. Assembly Language, Introduction to Computer Science, Artificial Intelligence, Discrete Mathematics, Algorithms and Data Structures.
      </>
    ),
  },
];

const EDUCATION = [
  {
    dates: "2025 – 2026",
    title: "M.Sc. Computer Science and Informatics (paused indefinitely),",
    note:
      (
      <>
        <InlineLink href="https://www.ucr.ac.cr/">Universidad de Costa Rica</InlineLink>. Coursework and early thesis work in mechanistic interpretability.
      </>
    ),
  },
  {
    dates: "2021 – 2024",
    title: "B.Sc. Computer Science,",
    note: (
      <>
        <InlineLink href="https://www.ucr.ac.cr/">Universidad de Costa Rica</InlineLink>. GPA 9.17 / 10.
      </>
    ),
  },
];

// One dated line. The date column is fixed at 150px; below about 500px the
// text wraps under the date instead of squeezing beside it.
function DatedRow({ dates, title, note }) {
  return (
    <div className="dated-row">
      <Mono style={{ lineHeight: 1.9 }}>{dates}</Mono>
      <P style={{ marginBottom: 0, lineHeight: 1.6 }}>
        <span style={{ fontWeight: 600, color: palette.text }}>{title}</span>{" "}
        {note}
      </P>
    </div>
  );
}

function DatedList({ rows }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        marginBottom: "32px",
      }}
    >
      {rows.map((r, i) => (
        <DatedRow key={`${r.dates}-${i}`} {...r} />
      ))}
    </div>
  );
}

function Portrait() {
  return (
    <div
      style={{
        position: "relative",
        width: "128px",
        height: "128px",
        flexShrink: 0,
        marginRight: "10px",
        marginBottom: "10px",
      }}
    >
      <img
        src="/portrait.jpg"
        alt="Antonio Badilla-Olivas"
        style={{
          display: "block",
          width: "128px",
          height: "128px",
          objectFit: "cover",
          borderRadius: "2px",
          border: `1px solid ${palette.border}`,
        }}
      />
      <img
        src="/avatar.jpg"
        alt="A sunflower painted in thick strokes of yellow on blue"
        style={{
          position: "absolute",
          right: "-14px",
          bottom: "-14px",
          width: "52px",
          height: "52px",
          objectFit: "cover",
          borderRadius: "50%",
          border: `3px solid ${palette.bg}`,
          boxShadow: `0 0 0 1px ${palette.border}`,
        }}
      />
    </div>
  );
}

function AboutPanel() {
  return (
    <div className="prose-links" style={{ marginTop: "4px" }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "28px",
          alignItems: "flex-start",
          marginBottom: "36px",
        }}
      >
        <Portrait />
        <div style={{ flex: "1 1 320px" }}>
          <P lead style={{ color: palette.text, marginBottom: "18px" }}>
            AI research and engineering. Working on building,
            monitoring and evaluating agentic AI systems at scale and figuring
            out how to make sure they are safe and ethical through
            interpretability, evals, control and alignment.
          </P>
          <P style={{ marginBottom: 0 }}>
            If you are working on safe and ethical AI, let's connect.
          </P>
        </div>
      </div>

      <Label>Experience</Label>
      <DatedList rows={EXPERIENCE} />

      <Label>Education</Label>
      <DatedList rows={EDUCATION} />

      <Label>Languages</Label>
      <P style={{ marginBottom: "32px" }}>
        English (C1, IELTS), French (C1), Spanish (native).
      </P>

      <Label>More about me</Label>
      <P>
        PyTorch is my autodiff engine of choice. I like C, tolerate C++, and
        think Rust is cool but it keeps humbling me. Cloud-wise I have mostly
        worked in AWS and Azure. I have a love-hate relationship with agentic
        software engineering, which is part of why I am thinking carefully
        about what an agent-first SE curriculum should look like and how to
        elicit as much autonomous and reliable work from AIs.
      </P>
      <P style={{ marginBottom: "32px" }}>
        I love games of all types (video, board, card), photography,
        storytelling, anime/manga, learning languages, forecasting and making
        new friends and discovering new places.
      </P>

      <Mono>
        <InlineLink href="/antonio-badilla-olivas-cv.pdf" arrow="right">
          Full CV (PDF)
        </InlineLink>
      </Mono>
    </div>
  );
}

function TabBar({ active, onSelect }) {
  return (
    <div
      role="tablist"
      aria-label="Sections of work"
      className="tabbar"
      style={{
        display: "flex",
        flexWrap: "nowrap",
        overflowX: "auto",
        gap: "0 24px",
        borderBottom: `1px solid ${palette.border}`,
        marginBottom: "28px",
      }}
    >
      {TABS.map((t) => {
        const selected = t.id === active;
        return (
          <button
            key={t.id}
            role="tab"
            aria-selected={selected}
            onClick={() => onSelect(t.id)}
            style={{
              fontFamily: fonts.mono,
              fontSize: "13px",
              letterSpacing: "0.02em",
              padding: "12px 2px",
              marginBottom: "-1px",
              background: "none",
              border: "none",
              borderBottom: `2px solid ${selected ? palette.accent : "transparent"}`,
              color: selected ? palette.text : palette.muted,
              fontWeight: selected ? 600 : 500,
              cursor: "pointer",
            }}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}

export function HomePage() {
  const [active, setActive] = useState(readTabFromHash);

  // Keep the tab in sync with the URL hash so tabs are bookmarkable and
  // survive a refresh (Pages-safe: hash routing never 404s).
  useEffect(() => {
    const onHashChange = () => setActive(readTabFromHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const selectTab = (id) => {
    window.location.hash = `#/${id}`;
    setActive(id);
  };

  const activeTab = TABS.find((t) => t.id === active) || TABS[0];
  const visible = items.filter((it) => it.category === active);

  return (
    <>
      <Section style={{ paddingTop: "36px" }}>
        <img
          src="/sunflowers.jpg"
          alt="Post-impressionist sunflowers painted in the style of Van Gogh"
          style={{
            display: "block",
            width: "100%",
            height: "auto",
            aspectRatio: "1200 / 509",
            objectFit: "cover",
            borderRadius: "2px",
            marginBottom: "36px",
          }}
        />
        <H1>Antonio Badilla-Olivas</H1>
        <P lead style={{ color: palette.text, marginTop: "6px", marginBottom: 0 }}>
          AI research and engineering. Main interests are in
          technical AI safety, interpretability and eliciting excellent
          autonomous work from AIs.
        </P>
        <Mono
          className="contact"
          style={{ display: "flex", flexWrap: "wrap", gap: "4px 18px", marginTop: "18px" }}
        >
          <InlineLink href="https://scholar.google.com/citations?user=FNKdUJkAAAAJ&hl=en">
            Google Scholar
          </InlineLink>
          <InlineLink href="https://www.linkedin.com/in/antonio-badilla-olivas/">
            LinkedIn
          </InlineLink>
          <InlineLink href="https://github.com/Antonio-Tresol">GitHub</InlineLink>
          <InlineLink href="mailto:antonio1dbo@gmail.com">
            antonio1dbo@gmail.com
          </InlineLink>
        </Mono>
      </Section>

      <Section style={{ marginTop: "24px", marginBottom: "80px" }}>
        <TabBar active={active} onSelect={selectTab} />
        <div key={active} className="fade-in">
        {active === "about" ? (
          <AboutPanel />
        ) : (
          <>
            <P style={{ marginTop: "4px", marginBottom: "28px" }}>
              {activeTab.intro}
            </P>
            <div style={{ display: "flex", flexDirection: "column" }}>
              {visible.map((it) => (
                <ItemCard key={it.title} item={it} />
              ))}
            </div>
          </>
        )}
        </div>
      </Section>

      <Section style={{ marginBottom: "48px" }}>
        <footer
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            paddingTop: "18px",
            borderTop: `1px solid ${palette.border}`,
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: "10px",
              height: "10px",
              borderRadius: "50%",
              background: palette.gold,
              border: `3px solid ${palette.navy}`,
              flexShrink: 0,
            }}
          />
          <Mono>
            Antonio Badilla-Olivas · updated {__BUILD_DATE__}
          </Mono>
        </footer>
      </Section>
    </>
  );
}
