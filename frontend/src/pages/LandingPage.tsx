import React, { useState } from "react";
import { BookOpen, ArrowLeftRight, MessagesSquare } from "lucide-react";
import Logo from "@/components/Logo";

const sans = "font-['Geist',_sans-serif]";

const type = {
  labelSm: `font-geist-mono text-[11px] leading-[14px] tracking-[0.05em] font-medium`,
  labelMd: `font-geist-mono text-[12px] leading-[16px] tracking-[0.04em] font-medium`,
  bodySm: `font-geist text-[14px] leading-[20px]`,
  bodyMd: `font-geist text-[16px] leading-[24px]`,
  bodyLg: `font-geist text-[18px] leading-[28px] tracking-[-0.005em]`,
  headlineSm: `font-geist text-[20px] leading-[28px] tracking-[-0.015em] font-semibold`,
};

const primaryBtn =
  "bg-black text-white rounded-none hover:bg-[#1b1b1e] transition-all duration-150 active:scale-95";
const navLink =
  "text-[#47464b] hover:text-[#1a1c1e] transition-colors duration-150";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "Scholars", href: "#scholars" },
];

interface Verse {
  number: number;
  ref: string;
  text: string;
}

const verses: Verse[] = [
  {
    number: 1,
    ref: "GEN 1:1",
    text: "In the beginning, God created the heavens and the earth.",
  },
  {
    number: 2,
    ref: "GEN 1:2",
    text: "The earth was without form and void, and darkness was over the face of the deep. And the Spirit of God was hovering over the face of the waters.",
  },
  {
    number: 3,
    ref: "GEN 1:3",
    text: "And God said, “Let there be light,” and there was light.",
  },
  {
    number: 4,
    ref: "GEN 1:4",
    text: "And God saw that the light was good. And God separated the light from the darkness.",
  },
  {
    number: 5,
    ref: "GEN 1:5",
    text: "God called the light Day, and the darkness he called Night. And there was evening and there was morning, the first day.",
  },
];

const crossRefs = [
  {
    ref: "JHN 1:1–3",
    kind: "DIRECT PARALLEL",
    highlighted: true,
    text: "“In the beginning was the Word, and the Word was with God, and the Word was God. He was in the beginning with God. All things were made through him...”",
  },
  {
    ref: "HEB 11:3",
    kind: "THEMATIC",
    highlighted: false,
    text: "“By faith we understand that the universe was created by the word of God, so that what is seen was not made out of things that are visible.”",
  },
  {
    ref: "PSA 33:6",
    kind: "ECHO",
    highlighted: false,
    text: "“By the word of the LORD the heavens were made, and by the breath of his mouth all their host.”",
  },
];

const comments: { author: string; meta: string; body: React.ReactNode }[] = [
  {
    author: "Dr. Elena Vance",
    meta: "HEBREW • BARA",
    body: (
      <>
        The verb <span className={`${type.labelSm} text-[#1a1c1e]`}>bārāʾ</span>{" "}
        is used exclusively with God as its subject in the Hebrew Bible,
        emphasizing creation ex nihilo.
      </>
    ),
  },
  {
    author: "Marcus Chen",
    meta: "2H AGO",
    body: "Contrasting this opening with John 1:1 immediately frames the New Testament's Christology around the Genesis creation narrative.",
  },
];

const features = [
  {
    icon: BookOpen,
    title: "Distraction-Free Reading",
    body: "Clean typography and a calm, verse-by-verse layout designed for sustained focus and unhurried study.",
  },
  {
    icon: ArrowLeftRight,
    title: "Contrast Cross References",
    body: "Side-by-side comparison of related passages across scripture so you can trace themes and parallels in context.",
  },
  {
    icon: MessagesSquare,
    title: "Verse-Level Commentary",
    body: "Thoughtful, community-driven comments and discussions anchored directly to specific verses.",
  },
];

export default function LandingPage() {
  const [activeTab, setActiveTab] = useState<"xref" | "comments">("xref");
  const [activeVerse, setActiveVerse] = useState<Verse>(verses[0]);

  return (
    <div className="min-h-screen bg-[#f9f9fc] text-[#1a1c1e] antialiased selection:bg-[#ffdcc3] selection:text-[#2f1500]">
      {/* Top navigation */}
      <header className="sticky top-0 z-40 bg-[#f9f9fc]/95 backdrop-blur-sm">
        <nav className="mx-auto flex w-full max-w-7xl items-center justify-between px-8 py-4">
          <a className="flex items-center gap-3" href="#">
            <Logo scale="100" />
          </a>

          <div className="hidden items-center gap-8 md:flex">
            {navLinks.map((l) => (
              <a
                key={l.label}
                href={l.href}
                className={`${type.labelMd} ${navLink} text-2xl`}
              >
                {l.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <a
              href="/login"
              className={`${type.bodySm} font-medium px-3 py-2 ${navLink}`}
            >
              Login
            </a>
            <a
              href="/kjv/1/1/1"
              className={`${type.bodySm} font-medium px-4 py-2 ${primaryBtn}`}
            >
              Get Started
            </a>
          </div>
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-7xl px-4 pb-20 pt-16 md:px-8 md:pb-28 md:pt-24">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-[4px] border border-[#c8c5cb] bg-white px-3 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[#904d00]" />
              <span className={`${type.labelSm} text-[#47464b] rounded-none`}>
                EDITORIAL SCRIPTURE WORKSPACE
              </span>
            </div>

            <h1
              className={`font-geist mb-6 text-[36px] font-semibold leading-[42px] tracking-[-0.025em] text-black md:text-[56px] md:leading-[64px] md:tracking-[-0.03em]`}
            >
              Read Scripture. Explore Context. Discuss Together.
            </h1>

            <p
              className={`${type.bodyLg} mx-auto mb-20 max-w-2xl text-[#47464b]`}
            >
              A quiet, distraction-free platform to read scripture, comment on
              individual verses, and contrast cross references side by side.
            </p>

            <div className="mb-16 mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a
                href="/kjv/1/1/1"
                className={`${type.bodyMd} w-full px-6 py-3 font-medium sm:w-auto ${primaryBtn}`}
              >
                Start Reading
              </a>
              <a
                href="/kjv/1/1/1"
                className={`${type.bodyMd} w-full rounded-none border border-[#c8c5cb] bg-white px-6 py-3 font-medium text-[#1a1c1e] transition-colors duration-150 hover:bg-[#f3f3f6] sm:w-auto`}
              >
                Explore Genesis 1:1
              </a>
            </div>
          </div>

          {/* Split-pane workspace preview */}
          <div
            id="workspace"
            className="mx-auto max-w-6xl overflow-hidden rounded-[8px] border border-[#c8c5cb] bg-white"
          >
            {/* Top bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#c8c5cb] bg-[#f3f3f6]/60 px-6 py-3.5">
              <div className="flex items-center gap-3">
                <span
                  className={`${type.labelMd} rounded-[4px] border border-[#c8c5cb] bg-white px-2.5 py-1 text-[#1a1c1e]`}
                >
                  GENESIS 1
                </span>
                <span className={`${type.labelSm} text-[#47464b]`}>
                  ESV • ENGLISH STANDARD VERSION
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`${type.labelSm} hidden text-[#47464b] sm:inline`}
                >
                  ACTIVE VERSE:
                </span>
                <span
                  className={`${type.labelMd} rounded-[4px] bg-[#ffdcc3] px-2.5 py-1 text-[#6e3900]`}
                >
                  {activeVerse.ref}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left pane: scripture */}
              <div className="border-[#c8c5cb] p-6 md:p-10 lg:col-span-7 lg:border-r">
                <div className="mb-6">
                  <h2 className={`${type.headlineSm} mb-1 text-black`}>
                    The Creation of the World
                  </h2>
                  <p className={`${type.labelSm} text-[#47464b]`}>
                    GENESIS 1:1–5
                  </p>
                </div>

                <div className="space-y-4">
                  {verses.map((v) => {
                    const isActive = v.ref === activeVerse.ref;
                    return (
                      <button
                        key={v.ref}
                        type="button"
                        onClick={() => setActiveVerse(v)}
                        className={`-mx-3 w-full rounded-[4px] border p-3 text-left transition-colors duration-150 ${
                          isActive
                            ? "border-[#ffb77d]/50 bg-[#ffdcc3]/40"
                            : "border-transparent hover:bg-[#f3f3f6]"
                        }`}
                      >
                        <span
                          className={`${type.labelMd} mr-2 select-none ${
                            isActive ? "text-[#904d00]" : "text-[#47464b]"
                          }`}
                        >
                          {v.number}
                        </span>
                        <span className={`${type.bodyLg} text-[#1a1c1e]`}>
                          {v.text}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right pane: cross references & comments */}
              <div className="flex flex-col bg-[#f3f3f6]/40 lg:col-span-5">
                <div className="flex gap-6 border-b border-[#c8c5cb] px-6 pt-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab("xref")}
                    className={`${type.labelMd} border-b-2 pb-3 transition-colors ${
                      activeTab === "xref"
                        ? "border-black text-black"
                        : "border-transparent text-[#47464b] hover:text-[#1a1c1e]"
                    }`}
                  >
                    CROSS REFERENCES ({crossRefs.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("comments")}
                    className={`${type.labelMd} border-b-2 pb-3 transition-colors ${
                      activeTab === "comments"
                        ? "border-black text-black"
                        : "border-transparent text-[#47464b] hover:text-[#1a1c1e]"
                    }`}
                  >
                    VERSE COMMENTS ({comments.length})
                  </button>
                </div>

                {activeTab === "xref" ? (
                  <div className="flex-1 space-y-4 p-6">
                    {crossRefs.map((x) => (
                      <div
                        key={x.ref}
                        className="rounded-[4px] border border-[#c8c5cb] bg-white p-4"
                      >
                        <div className="mb-2 flex items-center justify-between">
                          <span
                            className={`${type.labelMd} rounded-[2px] px-2 py-0.5 ${
                              x.highlighted
                                ? "bg-[#ffdcc3] text-[#6e3900]"
                                : "border border-[#c8c5cb] bg-[#f3f3f6] text-[#1a1c1e]"
                            }`}
                          >
                            {x.ref}
                          </span>
                          <span className={`${type.labelSm} text-[#47464b]`}>
                            {x.kind}
                          </span>
                        </div>
                        <p
                          className={`${type.bodySm} leading-relaxed text-[#1a1c1e]`}
                        >
                          {x.text}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex-1 space-y-4 p-6">
                    {comments.map((c) => (
                      <div
                        key={c.author}
                        className="rounded-[4px] border border-[#c8c5cb] bg-white p-4"
                      >
                        <div className="mb-2 flex items-center justify-between">
                          <span
                            className={`${type.bodySm} font-medium text-[#1a1c1e]`}
                          >
                            {c.author}
                          </span>
                          <span className={`${type.labelSm} text-[#47464b]`}>
                            {c.meta}
                          </span>
                        </div>
                        <p
                          className={`${type.bodySm} leading-relaxed text-[#47464b]`}
                        >
                          {c.body}
                        </p>
                      </div>
                    ))}
                    <div className="pt-2">
                      <input
                        type="text"
                        placeholder="Add a comment on Genesis 1:1..."
                        className={`${type.bodySm} w-full rounded-[4px] border border-[#c8c5cb] bg-white px-3.5 py-2.5 text-[#1a1c1e] placeholder:text-[#47464b] focus:border-[#904d00] focus:outline-none focus:ring-1 focus:ring-[#ffdcc3]`}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Core features */}
        <section
          id="features"
          className="mx-auto max-w-7xl border-t border-[#c8c5cb] px-4 py-16 md:px-8 md:py-24"
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {features.map(({ icon: Icon, title, body }) => (
              <div
                key={title}
                className="rounded-[8px] border border-[#c8c5cb] bg-white p-6 md:p-8"
              >
                <div className="mb-6 flex h-10 w-10 items-center justify-center rounded-[4px] border border-[#c8c5cb] bg-[#f3f3f6]">
                  <Icon size={20} className="text-[#1a1c1e]" />
                </div>
                <h3 className={`${type.headlineSm} mb-3 text-black`}>
                  {title}
                </h3>
                <p className={`${type.bodyMd} text-[#47464b]`}>{body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="flex flex-col items-center gap-2 justify-center mx-auto max-w-7xl border-t border-[#c8c5cb] px-4 py-20 text-center md:px-8 md:py-28">
          <h2
            className={`${sans} mb-4 text-[28px] font-semibold leading-[34px] tracking-[-0.02em] text-black md:text-[40px] md:leading-[48px] md:tracking-[-0.025em]`}
          >
            Begin your study
          </h2>
          <p
            className={`${type.bodyLg} mx-auto mb-8 max-w-xl text-[#47464b] text-center mx-auto`}
          >
            Open a passage, inspect its cross references, and join the
            conversation.
          </p>
          <a
            href="/kjv/1/1/1"
            className={`${type.bodyMd} inline-block px-6 py-3 font-medium ${primaryBtn}`}
          >
            Get Started
          </a>
        </section>
      </main>
    </div>
  );
}
