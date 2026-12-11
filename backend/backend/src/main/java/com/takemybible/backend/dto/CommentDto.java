package com.takemybible.backend.dto;

import com.takemybible.backend.entity.comment.Comment;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

public record CommentDto(
        Long id, Long parentId, String authorName, String body,
        boolean deleted, boolean edited, Instant createdAt,
        List<CommentDto> replies, int likes, boolean liked
) {
    public static CommentDto from(Comment c) {
        return new CommentDto(
                c.getId(),
                c.getParent() != null ? c.getParent().getId() : null,
                c.getUser().getUsername(),
                c.isDeleted() ? "[deleted]" : c.getBody(),
                c.isDeleted(), c.isEdited(), c.getCreatedAt(),
                new ArrayList<>(), c.getLikes(), false);
    }
}
