package com.takemybible.backend.repository;

import com.takemybible.backend.entity.comment.Comment;
import com.takemybible.backend.entity.kjv.Verse;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findByVerse(Verse verse);
}
