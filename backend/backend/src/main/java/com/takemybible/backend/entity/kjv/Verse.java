package com.takemybible.backend.entity.kjv;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "kjv_verses")
public class Verse {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(columnDefinition = "TEXT")
    private String text;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "book_id")
    private Book book;

    private int chapter;

    private int verse;

}
