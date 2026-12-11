package com.takemybible.backend.service;

import com.takemybible.backend.entity.kjv.Verse;
import com.takemybible.backend.repository.KjvVerseRepository;
import org.springframework.stereotype.Service;

@Service
public class VerseService {

    private final KjvVerseRepository KjvVerseRepository;

    public VerseService(KjvVerseRepository kjvVerseRepository) {
        KjvVerseRepository = kjvVerseRepository;
    }

    public Verse getVerseById(Long verseId) {
        return KjvVerseRepository.findById(verseId).orElseThrow();
    }
}
