import type {CommentDto} from "@/types/main";
import {fetchData} from "@/lib/utils.ts";
import {BACKEND_BASE_URL} from "@/lib/constants.ts";

export async function fetchComments( verseId: number, afterId: number): Promise<CommentDto[]> {
    const res = await fetchData(`${BACKEND_BASE_URL}api/comments/verse/${verseId}?afterId=${afterId}`,
        "GET"
    );
    if (res.ok) {
        return await res.json();

    }
    throw new Error(`Failed to fetch books: ${res.status}`);
}
