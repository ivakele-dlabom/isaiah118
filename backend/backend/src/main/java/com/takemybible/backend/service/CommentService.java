package com.takemybible.backend.service;

import com.takemybible.backend.dto.CommentDto;
import com.takemybible.backend.dto.LikedCommentDto;
import com.takemybible.backend.entity.User;
import com.takemybible.backend.entity.comment.Comment;
import com.takemybible.backend.entity.comment.Like;
import com.takemybible.backend.entity.kjv.Verse;
import com.takemybible.backend.repository.CommentRepository;
import com.takemybible.backend.repository.LikeRepository;
import jakarta.transaction.Transactional;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class CommentService {
    private final CommentRepository commentRepository;
    private final UserService userService;
    private final VerseService verseService;
    private final LikeRepository likeRepository;

    public CommentService(CommentRepository commentRepository, UserService userService, VerseService verseService, LikeRepository likeRepository) {
        this.commentRepository = commentRepository;
        this.userService = userService;
        this.verseService = verseService;
        this.likeRepository = likeRepository;
    }

    private static final int MAX_DEPTH = 2;

    @Transactional
    public void reply(Long parentId, long userId, String body) {
        Comment parent = commentRepository.findById(parentId).orElseThrow();
        User user = userService.getUserById(userId);

        if (parent.isDeleted() && parent.getDepth() >= MAX_DEPTH) {
            throw new IllegalStateException("Cannot reply here");
        }

        Comment attachTo = parent.getDepth() >= MAX_DEPTH ? parent.getParent() : parent;

        Verse verse = verseService.getVerseById(attachTo.getVerse().getId());

        Comment root = attachTo.getRoot() != null ? attachTo.getRoot() : attachTo;

        Comment reply = new Comment(attachTo.getTargetType(), attachTo.getTargetId(), verse,user, attachTo, body);
        reply.setRoot(root);
        reply.setDepth(attachTo.getDepth() + 1);
        commentRepository.save(reply);
    }

    public List<CommentDto> getComments(Long verseId, Long afterId, int page, int size, Long userId) {


        List<LikedCommentDto> likedComments = commentRepository.findTopLevelWithLikes("VERSE", verseId, afterId, PageRequest.of(page, size), userId);
        List<CommentDto> topLevel = likedComments.stream().map(likedCommentDto -> CommentDto.from(likedCommentDto.comment(), likedCommentDto.likeId() != null)).toList();

        if (topLevel.isEmpty()) return List.of();

        List<Long> rootIds = topLevel.stream().map(CommentDto::getId).toList();
        List<Comment> replies = commentRepository.findReplies(rootIds);

        return buildTree(topLevel, replies);
    }

    public List<CommentDto> buildTree(List<CommentDto> topLevel, List<Comment> replies) {
        Map<Long, CommentDto> byId = new LinkedHashMap<>();
        topLevel.forEach(c -> byId.put(c.getId(), c));
        replies.forEach(c -> byId.put(c.getId(), CommentDto.from(c)));

        List<CommentDto> roots = new ArrayList<>();
        for (CommentDto dto : byId.values()) {
            if (dto.getParentId() == null) {
                // It is the top level comment
                roots.add(dto);
            } else {
                // Must be a reply
                CommentDto parent = byId.get(dto.getParentId());
                if (parent != null) parent.getReplies().add(dto);
            }
        }
        return roots;
    }

    public void createComment(Long verseId, Long userId, String body) {

        User user = userService.getUserById(userId);
        Verse verse = verseService.getVerseById(verseId);

        Comment comment = new Comment("VERSE", verseId, verse, user, null, body);
        commentRepository.save(comment);
    }

    @Transactional
    public void addLike(Long commentId, Long userId) {

        Like like = likeRepository.findOneByUserIdAndCommentId(userId, commentId);
        if (like == null) {
            like = new Like(userId, commentId);
            commentRepository.addLike(commentId);
            likeRepository.save(like);

        }else {
            likeRepository.delete(like);
            commentRepository.removeLike(commentId);
        }
    }
}
