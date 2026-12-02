using Backend.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers;

// Catálogo de servicios, solo lectura. El alta y la edición se hacen
// por seed/SQL: este frontend no tiene pantalla de ABM de catálogo.
[ApiController]
[Route("api/servicios")]
[Authorize]
public class ServiciosController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Listar([FromQuery] string? search, [FromQuery] bool? soloActivos)
    {
        var query = db.Servicios.AsNoTracking().AsQueryable();

        if (soloActivos == true)
            query = query.Where(s => s.Activo);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var termino = search.Trim().ToLower();
            query = query.Where(s =>
                s.Nombre.ToLower().Contains(termino) ||
                (s.Descripcion != null && s.Descripcion.ToLower().Contains(termino)));
        }

        var servicios = await query.OrderBy(s => s.Nombre).ToListAsync();
        return Ok(servicios);
    }
}
