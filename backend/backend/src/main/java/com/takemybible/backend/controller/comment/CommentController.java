package com.takemybible.backend.controller.comment;

import com.takemybible.backend.entity.comment.Comment;
import com.takemybible.backend.service.CommentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/comments")
public class CommentController {

    private final CommentService commentService;
    public CommentController(CommentService commentService) {
        this.commentService = commentService;
    }

    @GetMapping("/verse/:verseId")
    public ResponseEntity<List<Comment>> getComments(@PathVariable Long verseId) {
        return ResponseEntity.ok(commentService.getComments(verseId));
    }
}
