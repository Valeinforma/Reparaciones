using Backend.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers;

// Catálogo de repuestos, solo lectura. El alta y la edición se hacen
// por seed/SQL: este frontend no tiene pantalla de ABM de catálogo.
// El stock lo descuenta OrdenesController al armar el presupuesto.
[ApiController]
[Route("api/repuestos")]
[Authorize(Roles = "Admin,Tecnico")]
public class RepuestosController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Listar([FromQuery] string? search, [FromQuery] bool? soloActivos)
    {
        var query = db.Repuestos.AsNoTracking().AsQueryable();

        if (soloActivos == true)
            query = query.Where(r => r.Activo);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var termino = search.Trim().ToLower();
            query = query.Where(r =>
                r.Nombre.ToLower().Contains(termino) ||
                (r.Descripcion != null && r.Descripcion.ToLower().Contains(termino)));
        }

        var repuestos = await query.OrderBy(r => r.Nombre).ToListAsync();
        return Ok(repuestos);
    }
}
