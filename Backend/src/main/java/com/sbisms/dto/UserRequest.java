package com.sbisms.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
public class UserRequest {

    private String fullName;
    private String username;
    private String password;
    private String role;
}