import { useMemo, useState } from "react";
import type { CommentDto } from "@/types/main.ts";
import CommentItem from "@/components/main/comments/CommentItem.tsx";
import {useComments} from "@/hooks/useComments.ts";
import {useBookNavigation} from "@/contexts/BookContext.tsx";
import {useVerseSelection} from "@/contexts/VerseSelectionContext.tsx";
import {fetchData} from "@/lib/utils.ts";
import {toast} from "@/components/ui/toast.tsx"
import {BACKEND_BASE_URL} from "@/lib/constants.ts";


type SortMode = "newest" | "oldest";


const matches = (c: CommentDto, q: string): boolean =>
    c.authorName.toLowerCase().includes(q) ||
    c.body.toLowerCase().includes(q) ||
    c.replies.some((r) => matches(r, q));

const countAll = (list: CommentDto[]): number =>
    list.reduce((n, c) => n + 1 + countAll(c.replies), 0);

const addReply = (list: CommentDto[], parentId: number, reply: CommentDto): CommentDto[] =>
    list.map((c) =>
        c.id === parentId
            ? { ...c, replies: [...c.replies, reply] }
            : { ...c, replies: addReply(c.replies, parentId, reply) }
    );




export default function CommentsPanel() {
  const {data, refetch: refreshComments} = useComments();
  const {books, bookNumber, chapterNumber} = useBookNavigation();
  const {selectedVerseNumber, selectedVerseId} = useVerseSelection();
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortMode>("oldest"); // matches the server's id ASC order

  const comments = data ? data: [];

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? comments?.filter((c) => matches(c, q)) : comments;
    const byDate = (a: CommentDto, b: CommentDto) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    return [...list].sort((a, b) => (sort === "oldest" ? byDate(a, b) : byDate(b, a)));
  }, [comments, query, sort]);

  const reference = `${books[bookNumber].name} ${chapterNumber}:${selectedVerseNumber}`

  // Optimistic insert; swap the temp id for the real one when your API responds.
  const makeComment = (text: string, parentId: number | null): CommentDto => ({
    id: -Date.now(),
    parentId,
    authorName: "You",
    body: text,
    deleted: false,
    edited: false,
    createdAt: new Date().toISOString(),
    replies: [],
  });

  const post = async () => {
    const text = draft.trim();
    if (!text) return;

    const response = await fetchData(`${BACKEND_BASE_URL}api/comments/post`, "POST", {
      targetId: selectedVerseId,
      body: text,
    });

    if (response.ok) {
      toast.add({type: "success", description: "Comment posted"})
    } else {
      toast.add({type: "error", description: "Failed to post the comment"})
    }

    setDraft("");
    refreshComments()

  };

  const reply = async (parentId: number, text: string) => {

    const response = await fetchData(`api/comments/post`, "POST", {
      targetId: parentId,
      body: text,
    });

    if (response.ok) {
      toast.add({type: "success", description: "Reply posted"})
    } else {
      toast.add({type: "error", description: "Failed to post the reply"})
    }
    refreshComments();

  };

  const count = countAll(comments?? []);

  return (
      <div className="flex flex-col h-full min-h-0 font-geist">
        {/* Header controls */}
        <div className="p-4 border-b border-stone-200/80 bg-stone-50/40 space-y-3.5 flex-none">
          <div className="flex items-center justify-between">
            <div className={""}>
              <div className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block shadow-2xs" />
                <h2 className="text-xs font-bold  uppercase tracking-wider text-stone-900">
                  <span className={"text-sm font-bold uppercase font-geist"}>{reference} Comments</span>
                </h2>
              </div>
              <p className="text-xs text-stone-500 mt-0.5">{count} discussions</p>
            </div>
            {/*<button*/}
            {/*    type="button"*/}
            {/*    onClick={() => document.getElementById("comment-draft")?.focus()}*/}
            {/*    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-stone-900 hover:bg-stone-800 text-white rounded-lg transition-colors shadow-xs"*/}
            {/*>*/}
            {/*  <span>+ Add Comment</span>*/}
            {/*</button>*/}
          </div>

          <div className="flex items-center gap-2">
            <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search comments..."
                className="flex-1 px-3 py-1.5 text-xs bg-white border border-stone-200 rounded-lg text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500"
            />
            <button
                type="button"
                onClick={() => setSort((s) => (s === "newest" ? "oldest" : "newest"))}
                className="px-2.5 py-1.5 text-xs font-medium bg-white text-stone-700 rounded-lg border border-stone-200 hover:bg-stone-50 transition-colors"
            >
              Sort: {sort === "newest" ? "Newest" : "Oldest"}
            </button>
          </div>
        </div>

        {/* Scrollable stream */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-stone-50/50">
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

          {visible.map((c) => (
              <CommentItem key={c.id} c={c} depth={0} onReply={reply} />
          ))}

          {visible.length === 0 && (
              <p className="text-center text-xs text-stone-400 py-8">
                {query ? "No comments match your search." : "No comments yet. Be the first."}
              </p>
          )}
        </div>
      </div>
  );
}