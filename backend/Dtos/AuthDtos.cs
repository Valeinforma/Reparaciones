using System.ComponentModel.DataAnnotations;

namespace Backend.Dtos;

public record LoginRequestDto
{
    [Required]
    [EmailAddress]
    public string Email { get; init; } = "";

    [Required]
    public string Password { get; init; } = "";
}

// Lo que devuelve POST /api/auth/login: es la sesión que el frontend
// guarda en localStorage. Vive acá, no en un UsuarioDtos propio.
public record UsuarioInfoDto(int Id, string Nombre, string Email, string Rol);
