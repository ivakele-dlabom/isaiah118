import { useMemo, useState } from "react";

export interface Reply {
  id: string;
  author: string;
  timeAgo: string;
  body: React.ReactNode;
  votes: number;
}

export interface Comment {
  id: string;
  author: string;
  badge?: string;
  timeAgo: string;
  body: React.ReactNode;
  votes: number;
  replies?: Reply[];
}

interface CommentsPanelProps {
  reference?: string; // e.g. "Genesis 1:1"
  comments?: Comment[];
  totalCount?: number; // overrides the header count if comments are paginated
  onPost?: (text: string) => void;
}

type SortMode = "top" | "newest";
type VoteDir = 1 | -1 | 0;

const em = (t: string) => <span className="italic">{t}</span>;

const DEFAULT_COMMENTS: Comment[] = [
  {
    id: "c1",
    author: "Dr. Elena Vance",
    badge: "Hebrew Scholar",
    timeAgo: "2h ago",
    votes: 42,
    body: (
      <>
        The verb {em("bārāʾ")} (בָּרָא) is used exclusively in the Qal stem with God as its
        subject throughout the Hebrew Bible—emphasizing {em("creatio ex nihilo")} rather than
        reshaping pre-existing matter.
      </>
    ),
    replies: [
      {
        id: "r1",
        author: "David Kim",
        timeAgo: "1h ago",
        votes: 12,
        body: (
          <>
            Great point. This also contrasts sharply with Ancient Near Eastern cosmogonies like
            the {em("Enuma Elish")}.
          </>
        ),
      },
    ],
  },
  {
    id: "c2",
    author: "Marcus Thorne",
    timeAgo: "5h ago",
    votes: 28,
    body: (
      <>
        Notice how John 1:1 intentionally mirrors the opening {em("Bə-rēʾšît")} ('In the
        beginning') to frame the incarnation as a new creation.
      </>
    ),
  },
  {
    id: "c3",
    author: "Sarah Jenkins",
    timeAgo: "1d ago",
    votes: 15,
    body: (
      <>
        Why does the KJV render {em("haššāmayim")} as singular 'heaven' here, whereas modern
        translations often use plural 'heavens'?
      </>
    ),
  },
];

/* ---------- small pieces ---------- */

const Chevron = ({ up }: { up?: boolean }) => (
  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      d={up ? "M5 15l7-7 7 7" : "M19 9l-7 7-7-7"}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2.5}
    />
  </svg>
);

interface VoteControlProps {
  count: number;
  vote: VoteDir;
  onVote: (dir: 1 | -1) => void;
  bold?: boolean;
}

const VoteControl = ({ count, vote, onVote, bold = true }: VoteControlProps) => (
  <div className="inline-flex items-center bg-stone-50 border border-stone-200 rounded-lg overflow-hidden shadow-2xs">
    <button
      type="button"
      aria-label="Upvote"
      onClick={() => onVote(1)}
      className={`px-2 py-1 transition-colors hover:bg-stone-200/80 ${
        vote === 1 ? "text-amber-600" : "text-stone-400 hover:text-stone-700"
      }`}
    >
      <Chevron up />
    </button>
    <span
      className={`text-xs px-1 font-mono ${
        bold ? "font-semibold text-stone-700" : "font-medium text-stone-600"
      }`}
    >
      {count + vote}
    </span>
    <button
      type="button"
      aria-label="Downvote"
      onClick={() => onVote(-1)}
      className={`px-2 py-1 transition-colors hover:bg-stone-200/80 ${
        vote === -1 ? "text-amber-600" : "text-stone-400 hover:text-stone-700"
      }`}
    >
      <Chevron />
    </button>
  </div>
);


export default function CommentsPanel({
  reference = "Genesis 1:1",
  comments: initial = DEFAULT_COMMENTS,
  totalCount,
  onPost,
}: CommentsPanelProps) {
  const [comments, setComments] = useState<Comment[]>(initial);
  const [votes, setVotes] = useState<Record<string, VoteDir>>({});
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortMode>("top");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const castVote = (id: string, dir: 1 | -1) =>
    setVotes((v) => ({ ...v, [id]: v[id] === dir ? 0 : dir }));

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? comments.filter((c) => c.author.toLowerCase().includes(q) || textOf(c.body).includes(q))
      : comments;
    return sort === "top"
      ? [...list].sort((a, b) => b.votes + (votes[b.id] ?? 0) - (a.votes + (votes[a.id] ?? 0)))
      : list; // list is already stored newest-first when posting
  }, [comments, query, sort, votes]);

  const post = () => {
    const text = draft.trim();
    if (!text) return;
    setComments((prev) => [
      { id: `c-${Date.now()}`, author: "You", timeAgo: "just now", votes: 0, body: text },
      ...prev,
    ]);
    setDraft("");
    onPost?.(text);
  };

  const count = totalCount ?? comments.length;

  return (
    <div className="flex flex-col h-130 min-h-0 ">
      {/* Header controls */}
      <div className="p-4 border-b border-stone-200/80 bg-stone-50/40 space-y-3.5 flex-none">
        <div className="flex items-center justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block shadow-2xs" />
              <h2 className="text-xs font-bold uppercase font-geist text-stone-900">
                {reference} Comments
              </h2>
            </div>
            <p className="text-xs text-stone-500 mt-0.5 font-geist">
              {count} scholarly &amp; community discussions
            </p>
          </div>
          <button
            type="button"
            onClick={() => document.getElementById("comment-draft")?.focus()}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-stone-900 hover:bg-stone-800 text-white rounded-lg transition-colors shadow-xs"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M12 4v16m8-8H4" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} />
            </svg>
            <span>Add Comment</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
              <svg className="w-3.5 h-3.5 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </svg>
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search comments..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-stone-200 rounded-lg text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500"
            />
          </div>
          <button
            type="button"
            onClick={() => setSort((s) => (s === "top" ? "newest" : "top"))}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-white text-stone-700 rounded-lg border border-stone-200 hover:bg-stone-50 transition-colors"
          >
            <span>Sort: {sort === "top" ? "Top" : "Newest"}</span>
            <svg className="w-3 h-3 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} />
            </svg>
          </button>
        </div>
      </div>

      {/* Scrollable stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-stone-50/50 font-geist
        transition-all
        duration-500
        [&::-webkit-scrollbar]:h-[6px]
        [&::-webkit-scrollbar]:w-[2px]
        [&::-webkit-scrollbar-track]:bg-gray-100
        [&::-webkit-scrollbar-thumb]:bg-gray-400 ">
        {/* Composer */}
        <div className="bg-white rounded-xl border border-stone-200/90 shadow-2xs p-3.5 space-y-2.5">
          <textarea
            id="comment-draft"
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`Share a theological insight, textual note, or question on ${reference}...`}
            className="w-full text-xs bg-stone-50/70 border border-stone-200 rounded-lg p-2.5 text-stone-800 placeholder-stone-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-amber-500 focus:border-amber-500 resize-none"
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={post}
              disabled={!draft.trim()}
              className="px-3 py-1.5 text-xs font-semibold bg-stone-900 hover:bg-stone-800 text-white rounded-lg transition-colors shadow-xs disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Post Comment
            </button>
          </div>
        </div>

        {/* Comment cards */}
        {visible.map((c) => {
          const replyCount = c.replies?.length ?? 0;
          const open = expanded[c.id] ?? true;
          return (
            <div
              key={c.id}
              className="bg-white rounded-xl border border-stone-200/90 shadow-2xs hover:shadow-md hover:border-stone-300 transition-all p-4 space-y-3"
            >
              <div className="flex items-center gap-2">
                <span className="font-semibold text-xs text-stone-900">{c.author}</span>
                {c.badge && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200/80 font-medium">
                    {c.badge}
                  </span>
                )}
                <span className="text-[11px] text-stone-400">{c.timeAgo}</span>
              </div>

              <p className="text-[13.5px] leading-relaxed text-stone-800">{c.body}</p>

              <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
                <div className="flex items-center gap-3">
                  <VoteControl count={c.votes} vote={votes[c.id] ?? 0} onVote={(d) => castVote(c.id, d)} />
                  <button type="button" className="hover:text-stone-900 font-medium transition-colors">
                    Reply
                  </button>
                </div>
                {replyCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setExpanded((e) => ({ ...e, [c.id]: !open }))}
                    className="text-stone-600 hover:text-stone-900 font-medium transition-colors"
                  >
                    {replyCount} {replyCount === 1 ? "reply" : "replies"}
                  </button>
                )}
              </div>

              {open &&
                c.replies?.map((r) => (
                  <div key={r.id} className="mt-3 pl-3.5 border-l-2 border-stone-200 space-y-2.5">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-xs text-stone-900">{r.author}</span>
                      <span className="text-[11px] text-stone-400">{r.timeAgo}</span>
                    </div>
                    <p className="text-[13px] leading-relaxed text-stone-700">{r.body}</p>
                    <div className="flex items-center gap-3 text-xs text-stone-500">
                      <VoteControl
                        count={r.votes}
                        vote={votes[r.id] ?? 0}
                        onVote={(d) => castVote(r.id, d)}
                        bold={false}
                      />
                      <button type="button" className="hover:text-stone-900 font-medium transition-colors">
                        Reply
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          );
        })}

        {visible.length === 0 && (
          <p className="text-center text-xs text-stone-400 py-8">No comments match your search.</p>
        )}
      </div>
    </div>
  );
}

/* Flattens ReactNode body to lowercase text for search. */
function textOf(node: React.ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node).toLowerCase();
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (typeof node === "object" && "props" in node) return textOf((node as any).props.children);
  return "";
}
