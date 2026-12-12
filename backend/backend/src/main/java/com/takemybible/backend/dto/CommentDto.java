package com.takemybible.backend.dto;

import com.takemybible.backend.entity.comment.Comment;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
@Setter
@Getter
@AllArgsConstructor
public class CommentDto {

    Long id; Long parentId; String authorName; String body;
    boolean deleted; boolean edited; Instant createdAt;
    List<CommentDto> replies; int likes; boolean liked;
    public static CommentDto from(Comment c) {
        return new CommentDto(
                c.getId(),
                c.getParent() != null ? c.getParent().getId() : null,
                c.getUser().getUsername(),
                c.isDeleted() ? "[deleted]" : c.getBody(),
                c.isDeleted(), c.isEdited(), c.getCreatedAt(),
                new ArrayList<>(), c.getLikes(), false);
    }

    public static CommentDto from(CommentDto c) {
        return new CommentDto(
                c.getId(),
                c.getParentId() != null ? c.getParentId() : null,
                c.getAuthorName(),
                c.isDeleted() ? "[deleted]" : c.getBody(),
                c.isDeleted(), c.isEdited(), c.getCreatedAt(),
                new ArrayList<>(), c.getLikes(), c.liked);
    }
    public static CommentDto from(Comment c, boolean liked) {
        return new CommentDto(
                c.getId(),
                c.getParent() != null ? c.getParent().getId() : null,
                c.getUser().getUsername(),
                c.isDeleted() ? "[deleted]" : c.getBody(),
                c.isDeleted(), c.isEdited(), c.getCreatedAt(),
                new ArrayList<>(), c.getLikes(), liked);
    }
}
