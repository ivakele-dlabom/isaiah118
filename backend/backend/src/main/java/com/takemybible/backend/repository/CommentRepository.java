package com.takemybible.backend.repository;

import com.takemybible.backend.entity.comment.Comment;
import com.takemybible.backend.entity.kjv.Verse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import org.springframework.data.domain.Pageable;
import java.util.List;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findByVerse(Verse verse);
    @Query("""
    SELECT c FROM Comment c JOIN FETCH c.user
    WHERE c.root.id IN :rootIds
    ORDER BY c.id ASC
    """)
    List<Comment> findReplies(List<Long> rootIds);

    @Query("""
        SELECT c FROM Comment c
        JOIN FETCH c.user
        WHERE c.targetType = :type AND c.targetId = :targetId
          AND c.parent IS NULL AND c.id > :afterId
        ORDER BY c.id ASC
        """)
    List<Comment> findTopLevel(String type, Long targetId, Long afterId, Pageable pageable);
}
