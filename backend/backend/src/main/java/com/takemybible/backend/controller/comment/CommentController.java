package com.takemybible.backend.controller.comment;

import com.takemybible.backend.dto.CommentDto;
import com.takemybible.backend.entity.comment.Comment;
import com.takemybible.backend.service.CommentService;
import org.springframework.data.domain.Page;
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

    @GetMapping("/:verseId")
    public ResponseEntity<List<CommentDto>> getComments(@PathVariable Long verseId,
                                                        @RequestParam(defaultValue = "0") int page,
                                                        @RequestParam(defaultValue = "20") int size,
                                                        @RequestParam(defaultValue = "0") Long afterId

    ) {

        return ResponseEntity.ok(commentService.getComments(verseId, afterId));
    }
}
