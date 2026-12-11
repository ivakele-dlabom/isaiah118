package com.takemybible.backend.entity.comment;

import com.takemybible.backend.entity.User;
import com.takemybible.backend.entity.kjv.Verse;
import jakarta.persistence.*;
import jakarta.transaction.Transactional;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;

@Entity
@Getter
@Setter
@NoArgsConstructor
public class Comment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "target_type")
    private String targetType;

    @Column(name = "target_id")
    private Long targetId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, columnDefinition = "BIGINT UNSIGNED")
    private User user;


    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "parent_id", nullable = true)
    private Comment parent;

    @Column(name = "body", nullable = false, columnDefinition = "TEXT")
    private String body;

    @Column(name = "is_edited", nullable = false)
    private boolean edited = false;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @CreationTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Column(name = "deleted_at")
    private Instant deletedAt;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "verse_id", nullable = false)
    private Verse verse;


    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "root_id")
    private Comment root;

    @Column(nullable = false)
    private int depth = 0;

    private int likes = 0;


    public Comment(String targetType, Long targetId, Verse verse, User user, Comment attachTo, String body){
        this.targetType = targetType;
        this.targetId = targetId;
        this.user = user;
        this.parent = attachTo;
        this.body = body;
        this.verse = verse;
    }

    public Comment(String targetType, Long targetId, User user, Comment parent, String body, Verse verse) {
        this.targetType = targetType;
        this.targetId = targetId;
        this.user = user;
        this.parent = parent;
        this.body = body;
        this.verse = verse;
    }


    public void edit(String newBody) {
        this.body = newBody;
        edited = true;
    }

    public void softDelete() {
        this.body = "";
        this.deletedAt = Instant.now();
    }

    public boolean isDeleted() {
        return this.deletedAt != null;
    }
}
