package com.takemybible.backend.repository;

import com.takemybible.backend.dto.CommentDto;
import com.takemybible.backend.entity.comment.Comment;
import com.takemybible.backend.entity.kjv.Verse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import org.springframework.data.domain.Pageable;
import org.springframework.data.repository.query.Param;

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


    @Query("""
        select new com.takemybible.backend.dto.CommentDto(
         c.id, c.parentId, c.authorName, c.body,
        c.deleted, c.edited, c.createdAt,
        c.replies, c.likes, coalesce(l.userId, false)
                )
        from Comment c
        left join Like l
            on l.commentId = c.id and l.userId = :userId
        WHERE c.targetType = :type AND c.targetId = :targetId
          AND c.parent IS NULL AND c.id > :afterId
        ORDER BY c.id ASC
        """)
    List<CommentDto> findTopLevelWithLikes(String type, Long targetId, Long afterId, Pageable pageable, Long userId);



    @Modifying
    @Query("update Comment c set c.likes = c.votes + 1 where c.id = :id")
    void addLike(@Param("id") Long id);


    @Modifying
    @Query("update Comment c set c.likes = c.votes - 1 where c.id = :id")
    void removeLike(@Param("id") Long id);
}
