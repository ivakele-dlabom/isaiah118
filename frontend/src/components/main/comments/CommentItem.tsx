import { useState } from "react";
import type { CommentDto } from "@/types/main.ts";
import { Heart } from "lucide-react";
import { fetchData } from "@/lib/utils";
import { toast } from "@/components/ui/toast";
import { BACKEND_BASE_URL } from "@/lib/constants";

interface CommentItemProps {
  c: CommentDto;
  depth: number;
  onReply: (parentId: number, text: string) => void;
}

export default function CommentItem({ c, depth, onReply }: CommentItemProps) {
  const [open, setOpen] = useState(true);
  const [replying, setReplying] = useState(false);
  const [draft, setDraft] = useState("");
  const [liked, setLiked] = useState(c.liked);
  const [likes, setLikes] = useState(c.likes);
  const [liking, setLiking] = useState(false);

  const submit = () => {
    const text = draft.trim();
    if (!text) return;
    onReply(c.id, text);
    setDraft("");
    setReplying(false);
    setOpen(true);
  };

  const onLike = async (commentId: number) => {
    const prevValue = liked;
    setLiking(true);
    try {
      const response = await fetchData(
        `${BACKEND_BASE_URL}api/comments/likes/create/${commentId}`,
        "POST",
      );
      if (response.ok) {
        setLikes((val) => (val += liked ? -1 : 1));
        setLiked(!prevValue);
      }
    } catch (_) {
      toast.add({
        title: "Like not recorded",
        description: "Submitting your like was not successful!",
        type: "error",
      });
    } finally {
      setLiking(false);
    }
  };

  const replyCount = c.replies.length;
  const isTop = depth === 0;

  return (
    <div
      className={
        isTop
          ? "bg-white rounded-none    p-4 space-y-3"
          : `mt-3 ${depth < 4 ? "pl-3.5" : "pl-0"} border-l-2 border-stone-200 space-y-2.5`
      }
    >
      <div className="flex items-center gap-2">
        <span className="font-semibold text-xs text-stone-900">
          {c.authorName}
        </span>
        <span className="text-[11px] text-stone-400">
          {timeAgo(c.createdAt)}
        </span>

        <button
          disabled={liking}
          className="flex flex-row justify-items-center gap-0.5 ml-auto hover:cursor-pointer group"
        >
          <Heart
            onClick={() => onLike(c.id)}
            className={` size-4 my-auto group-hover:fill-red-500 group-hover:border-while ${liked ? "fill-red-500" : ""}`}
          />
          <p className="my-auto text-sm">{likes <= 0 ? "" : likes}</p>
        </button>
        {c.edited && !c.deleted && (
          <span className="text-[11px] text-stone-400">(edited)</span>
        )}
      </div>

      <p
        className={`justify-self-start text-left leading-relaxed whitespace-pre-wrap ${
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
            {open ? "Hide" : "Show"} {replyCount}{" "}
            {replyCount === 1 ? "reply" : "replies"}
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
            className="w-full text-xs bg-stone-50/70 border border-stone-200 rounded-none p-2.5 text-stone-800 placeholder-stone-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-amber-500 focus:border-amber-500 resize-none"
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
              className="px-3 py-1 text-xs font-semibold bg-stone-900 hover:bg-stone-800 text-white rounded-none disabled:opacity-40 disabled:cursor-not-allowed"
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
