package com.takemybible.backend.dto;

import com.takemybible.backend.entity.comment.Comment;

public record LikedCommentDto(Comment comment, Long likeId) {
}
