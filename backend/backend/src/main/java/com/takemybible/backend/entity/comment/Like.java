package com.takemybible.backend.entity.comment;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "likes")
@IdClass(LikeId.class)
@Getter
@Setter

@NoArgsConstructor
@AllArgsConstructor
public class Like {

    @Id
    @Column(name = "user_id")
    Long userId;

    @Id
    @Column(name = "comment_id")
    Long commentId;
}
