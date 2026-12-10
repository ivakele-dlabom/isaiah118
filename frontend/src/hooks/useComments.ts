import { useQuery } from "@tanstack/react-query";
import {commentKeys} from "../api/queryKeys";
import {useVerseSelection} from "@/contexts/VerseSelectionContext.tsx";
import {fetchComments} from "@/api/comments.ts";

export function useComments() {
    const {selectedVerseId, afterId} = useVerseSelection();

    return useQuery({
        queryKey: commentKeys.byVerseIdAfterId(selectedVerseId, afterId),
        queryFn: () => fetchComments(selectedVerseId, afterId),
    });
}
