package com.takemybible.backend.service;

import com.takemybible.backend.entity.comment.Comment;
import com.takemybible.backend.entity.kjv.Verse;
import com.takemybible.backend.repository.CommentRepository;
import com.takemybible.backend.repository.KjvVerseRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CommentService {
    private final CommentRepository commentRepository;
    private final KjvVerseRepository kjvVerseRepository;

    public CommentService(CommentRepository commentRepository, KjvVerseRepository kjvVerseRepository) {
        this.commentRepository = commentRepository;
        this.kjvVerseRepository = kjvVerseRepository;
    }


    public List<Comment> getComments(Long verseId) {
        Verse verse = kjvVerseRepository.findById(verseId).get();
        return commentRepository.findByVerse(verse);
    }
}
