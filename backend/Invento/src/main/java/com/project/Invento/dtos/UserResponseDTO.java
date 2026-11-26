package com.project.Invento.dtos;

import com.project.Invento.enums.Role;

public record UserResponseDTO(
        Long id,
        String name,
        String email,
        Role role
) {
}
