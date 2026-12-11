package com.takemybible.backend.repository;

import com.takemybible.backend.entity.comment.Like;
import com.takemybible.backend.entity.comment.LikeId;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LikeRepository extends JpaRepository<Like, LikeId> {
    Like findOneByUserIdAndCommentId(Long userId, Long commentId);
}
