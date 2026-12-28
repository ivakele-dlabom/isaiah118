package com.takemybible.backend.dto;

import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
public class LoginDto {

    private String email;
    private String password;
    private String username;

    public LoginDto() {}

    public LoginDto(String email, String password, String username) {
        this.email = email;
        this.password = password;
        this.username = username;
    }

}
