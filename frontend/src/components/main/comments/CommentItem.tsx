import {useState} from "react";
import type {CommentDto} from "@/types/main.ts";



interface CommentItemProps {
    c: CommentDto;
    depth: number;
    onReply: (parentId: number, text: string) => void;
}

export default function CommentItem({ c, depth, onReply }: CommentItemProps) {
    const [open, setOpen] = useState(true);
    const [replying, setReplying] = useState(false);
    const [draft, setDraft] = useState("");

    const submit = () => {
        const text = draft.trim();
        if (!text) return;
        onReply(c.id, text);
        setDraft("");
        setReplying(false);
        setOpen(true);
    };

    const replyCount = c.replies.length;
    const isTop = depth === 0;

    return (
        <div
            className={
                isTop
                    ? "bg-white rounded-xl border border-stone-200/90 shadow-2xs hover:shadow-md hover:border-stone-300 transition-all p-4 space-y-3"
                    : `mt-3 ${depth < 4 ? "pl-3.5" : "pl-0"} border-l-2 border-stone-200 space-y-2.5`
            }
        >
            <div className="flex items-center gap-2">
                <span className="font-semibold text-xs text-stone-900">{c.authorName}</span>
                <span className="text-[11px] text-stone-400">{timeAgo(c.createdAt)}</span>
                {c.edited && !c.deleted && <span className="text-[11px] text-stone-400">(edited)</span>}
            </div>

            <p
                className={`leading-relaxed whitespace-pre-wrap ${
                    isTop ? "text-[13.5px] text-stone-800" : "text-[13px] text-stone-700"
                } ${c.deleted ? "italic text-stone-400" : ""}`}
            >
                {c.body}
            </p>

            <div
                className={`flex items-center justify-between text-xs text-stone-500 ${
                    isTop ? "pt-2 border-t border-stone-100" : ""
                }`}
            >
                {!c.deleted ? (
                    <button
                        type="button"
                        onClick={() => setReplying((r) => !r)}
                        className="hover:text-stone-900 font-medium transition-colors"
                    >
                        Reply
                    </button>
                ) : (
                    <span />
                )}
                {replyCount > 0 && (
                    <button
                        type="button"
                        onClick={() => setOpen((o) => !o)}
                        className="text-stone-600 hover:text-stone-900 font-medium transition-colors"
                    >
                        {open ? "Hide" : "Show"} {replyCount} {replyCount === 1 ? "reply" : "replies"}
                    </button>
                )}
            </div>

            {replying && (
                <div className="space-y-2">
          <textarea
              autoFocus
              rows={2}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Reply to ${c.authorName}...`}
              className="w-full text-xs bg-stone-50/70 border border-stone-200 rounded-lg p-2.5 text-stone-800 placeholder-stone-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-amber-500 focus:border-amber-500 resize-none"
          />
                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => setReplying(false)}
                            className="px-2.5 py-1 text-xs text-stone-600 hover:text-stone-900"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={submit}
                            disabled={!draft.trim()}
                            className="px-3 py-1 text-xs font-semibold bg-stone-900 hover:bg-stone-800 text-white rounded-lg disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            Reply
                        </button>
                    </div>
                </div>
            )}

            {open &&
                c.replies.map((r) => (
                    <CommentItem key={r.id} c={r} depth={depth + 1} onReply={onReply} />
                ))}
        </div>
    );
}
function timeAgo(iso: string): string {
    const secs = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
    if (secs < 60) return "just now";
    const mins = Math.floor(secs / 60);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
}
