using Backend.Data;
using Backend.Dtos;
using Microsoft.EntityFrameworkCore;

namespace Backend.Services;

public class AuthService(AppDbContext db)
{
    public async Task<UsuarioInfoDto?> LoginAsync(LoginRequestDto request)
    {
        var email = request.Email.Trim().ToLower();

        var usuario = await db.Usuarios
            .FirstOrDefaultAsync(u => u.Email.ToLower() == email);

        if (usuario is null || !usuario.Activo || !VerificarPassword(request.Password, usuario.PasswordHash))
            return null;

        return new UsuarioInfoDto(usuario.Id, usuario.Nombre, usuario.Email, usuario.Rol);
    }

    // Los hashes los genera el seed de la base (BCrypt). Acá solo se verifican:
    // este backend no da de alta usuarios, así que no necesita HashPassword.
    private static bool VerificarPassword(string password, string hash)
        => BCrypt.Net.BCrypt.Verify(password, hash);
}
