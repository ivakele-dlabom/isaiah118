package com.takemybible.backend.controller.comment;

import com.takemybible.backend.dto.CommentDto;
import com.takemybible.backend.dto.NewCommentDto;
import com.takemybible.backend.entity.User;
import com.takemybible.backend.entity.comment.Comment;
import com.takemybible.backend.security.AuthenticatedUser;
import com.takemybible.backend.service.CommentService;
import lombok.extern.slf4j.Slf4j;
import org.hibernate.validator.internal.util.logging.Log;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.nio.file.attribute.UserPrincipal;
import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/comments")
public class CommentController {

    private final CommentService commentService;
    public CommentController(CommentService commentService) {
        this.commentService = commentService;
    }

    @GetMapping("/verse/{verseId}")
    public ResponseEntity<List<CommentDto>> getComments(@PathVariable Long verseId,
                                                        @RequestParam(defaultValue = "0") int page,
                                                        @RequestParam(defaultValue = "20") int size,
                                                        @RequestParam(defaultValue = "0") Long afterId,
                                                        @AuthenticationPrincipal AuthenticatedUser authenticatedUser

    ) {

        return ResponseEntity.ok(commentService.getComments(verseId, afterId, page, size, authenticatedUser != null? authenticatedUser.id() : null ));
    }

    @PostMapping("/post")
    public ResponseEntity<Void> postComment(@RequestBody NewCommentDto newCommentDto, @AuthenticationPrincipal AuthenticatedUser authenticatedUser) {
        commentService.createComment(newCommentDto.targetId(), authenticatedUser.id(), newCommentDto.body());

        return ResponseEntity.noContent().build();
    }

    @PostMapping("/reply")
    public ResponseEntity<Void> replyComment(@RequestBody NewCommentDto newCommentDto, @AuthenticationPrincipal AuthenticatedUser authenticatedUser) {

        commentService.reply(newCommentDto.targetId(), authenticatedUser.id(), newCommentDto.body());

        return ResponseEntity.noContent().build();
    }
    @PostMapping("/likes/create/{commentId}")
    public ResponseEntity<Void> createLike(@PathVariable Long commentId, @AuthenticationPrincipal  AuthenticatedUser authenticatedUser ) {
        log.info("createLike({})", commentId);
        if (authenticatedUser == null) {
            return ResponseEntity.badRequest().build();
        }
        commentService.addLike(commentId, authenticatedUser.id());
        return ResponseEntity.noContent().build();
    }
}
