package com.takemybible.backend.service;

import com.takemybible.backend.dto.CommentDto;
import com.takemybible.backend.entity.User;
import com.takemybible.backend.entity.comment.Comment;
import com.takemybible.backend.entity.kjv.Verse;
import com.takemybible.backend.repository.CommentRepository;
import com.takemybible.backend.repository.KjvVerseRepository;
import jakarta.transaction.Transactional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.awt.print.Pageable;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class CommentService {
    private final CommentRepository commentRepository;
    private final KjvVerseRepository kjvVerseRepository;

    public CommentService(CommentRepository commentRepository, KjvVerseRepository kjvVerseRepository) {
        this.commentRepository = commentRepository;
        this.kjvVerseRepository = kjvVerseRepository;
    }

    private static final int MAX_DEPTH = 2;

    @Transactional
    public Comment reply(Long parentId, User user, String body) {
        Comment parent = commentRepository.findById(parentId).orElseThrow();

        if (parent.isDeleted() && parent.getDepth() >= MAX_DEPTH) {
            throw new IllegalStateException("Cannot reply here");
        }

        Comment attachTo = parent.getDepth() >= MAX_DEPTH ? parent.getParent() : parent;

        Comment root = attachTo.getRoot() != null ? attachTo.getRoot() : attachTo;

        Comment reply = new Comment(attachTo.getTargetType(), attachTo.getTargetId(), user, attachTo, body);
        reply.setRoot(root);
        reply.setDepth(attachTo.getDepth() + 1);
        return commentRepository.save(reply);
    }

    public List<CommentDto> getComments(Long verseId, Long afterId) {


        Verse verse = kjvVerseRepository.findById(verseId).orElseThrow();
//        return commentRepository.findByVerse(verse);
        List<Comment> topLevel = commentRepository.findTopLevel("VERSE", verseId, afterId, (Pageable) PageRequest.of(0, 20));

        if (topLevel.isEmpty()) return List.of();

        List<Long> rootIds = topLevel.stream().map(Comment::getId).toList();
        List<Comment> replies = commentRepository.findReplies(rootIds);

        return buildTree(topLevel, replies);
    }

    public List<CommentDto> buildTree(List<Comment> topLevel, List<Comment> replies) {
        Map<Long, CommentDto> byId = new LinkedHashMap<>();
        topLevel.forEach(c -> byId.put(c.getId(), CommentDto.from(c)));
        replies.forEach(c -> byId.put(c.getId(), CommentDto.from(c)));

        List<CommentDto> roots = new ArrayList<>();
        for (CommentDto dto : byId.values()) {
            if (dto.parentId() == null) {
                // It is the top level comment
                roots.add(dto);
            } else {
                // Must be a reply
                CommentDto parent = byId.get(dto.parentId());
                if (parent != null) parent.replies().add(dto);
            }
        }
        return roots;
    }
}
