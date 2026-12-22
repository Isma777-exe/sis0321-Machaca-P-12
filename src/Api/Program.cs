using System.Data.Common;
using Aforo.Application;
using Aforo.Domain;
using Aforo.Infrastructure;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddProblemDetails();
builder.Services.AddAforoInfrastructure(builder.Configuration);
builder.Services.AddScoped<AforoService>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("ReactLocal", policy =>
        policy
            .WithOrigins(
                "http://localhost:5173",
                "http://127.0.0.1:5173")
            .AllowAnyHeader()
            .AllowAnyMethod());
});


var app = builder.Build();


app.UseExceptionHandler();


app.UseCors("ReactLocal");


app.MapGet("/", () => Results.Ok(new
{
    proyecto = "Salón de eventos - Control de aforo",
    curso = "SIS-0321",
    rutas = new[]
    {
        "GET /salud", "GET /salones", "GET /salones/{id}/ocupacion",
        "POST /salones", "POST /accesos", "PATCH /salones/{id}/aviso",
        "GET /alertas-aforo", "GET /panel-aforo", "GET /resumen-aforo"
    }
}));

app.MapGet("/salud", async (AforoService servicio, CancellationToken ct) =>
{
    try
    {
        var version = await servicio.ConsultarVersionAsync(ct);
        return Results.Ok(new { estado = "operativo", postgres = version });
    }
    catch (DbException)
    {
        return Results.Problem(title: "La base de datos no está disponible.", statusCode: 503);
    }
});

app.MapGet("/salones", async (AforoService servicio, CancellationToken ct) =>
    Results.Ok(await servicio.ListarOcupacionAsync(ct)));

app.MapGet("/salones/{id:guid}/ocupacion",
    async (Guid id, AforoService servicio, CancellationToken ct) =>
{
    var salon = await servicio.ConsultarOcupacionAsync(id, ct);
    return salon is null ? SalonInexistente() : Results.Ok(salon);
});

app.MapPost("/salones",
    async (SolicitudSalon solicitud, AforoService servicio, CancellationToken ct) =>
{
    if (string.IsNullOrWhiteSpace(solicitud.Nombre)
        || solicitud.Capacidad <= 0
        || solicitud.PctAviso is <= 0 or > 100)
    {
        return Results.Problem(
            title: "Nombre obligatorio, capacidad positiva y aviso mayor que 0 y hasta 100 (o null).",
            statusCode: 400);
    }

    var resultado = await servicio.CrearSalonAsync(
        solicitud.Nombre.Trim(), solicitud.Capacidad, solicitud.PctAviso, ct);

    return resultado.Estado switch
    {
        EstadoSalon.Creado => Results.Created(
            $"/salones/{resultado.Salon!.SalonId}/ocupacion", resultado.Salon),
        EstadoSalon.NombreDuplicado => Results.Problem(
            title: "Ya existe un salón con ese nombre.", statusCode: 409),
        _ => throw new InvalidOperationException("Resultado de salón desconocido.")
    };
});

app.MapPost("/accesos",
    async (SolicitudAcceso solicitud, AforoService servicio, CancellationToken ct) =>
{
    var tipo = solicitud.Tipo?.Trim().ToLowerInvariant() switch
    {
        "ingreso" => TipoAcceso.Ingreso,
        "salida" => TipoAcceso.Salida,
        _ => (TipoAcceso?)null
    };

    if (solicitud.SalonId == Guid.Empty || solicitud.Cantidad <= 0 || tipo is null)
    {
        return Results.Problem(
            title: "SalonId es obligatorio, cantidad debe ser positiva y tipo debe ser ingreso o salida.",
            statusCode: 400);
    }

    var resultado = await servicio.RegistrarAccesoAsync(
        new(solicitud.SalonId, tipo.Value, solicitud.Cantidad), ct);

    return resultado.Estado switch
    {
        EstadoAcceso.Registrado => Results.Ok(resultado.Ocupacion),
        EstadoAcceso.SalonInexistente => SalonInexistente(),
        EstadoAcceso.AforoExcedido => Results.Problem(
            title: "El ingreso supera la capacidad del salón.", statusCode: 409),
        EstadoAcceso.SalidaInvalida => Results.Problem(
            title: "La salida supera la ocupación actual.", statusCode: 409),
        _ => throw new InvalidOperationException("Resultado de acceso desconocido.")
    };
});

app.MapPatch("/salones/{id:guid}/aviso",
    async (Guid id, SolicitudAviso solicitud, AforoService servicio, CancellationToken ct) =>
{
    if (solicitud.PctAviso is <= 0 or > 100)
        return Results.Problem(
            title: "El aviso debe ser mayor que 0 y hasta 100, o ser null.", statusCode: 400);

    var salon = await servicio.CambiarAvisoAsync(id, solicitud.PctAviso, ct);
    return salon is null ? SalonInexistente() : Results.Ok(salon);
});

app.MapGet("/alertas-aforo", async (AforoService servicio, CancellationToken ct) =>
{
    var alertas = await servicio.ListarAlertasAsync(ct);
    return Results.Ok(new { total = alertas.Count, alertas });
});

app.MapGet("/panel-aforo", async (AforoService servicio, CancellationToken ct) =>
    Results.Ok(await servicio.ListarAlertasAsync(ct)));

app.MapGet("/resumen-aforo", async (AforoService servicio, CancellationToken ct) =>
    Results.Ok(await servicio.ConsultarResumenAsync(ct)));

app.Run();

static IResult SalonInexistente() =>
    Results.Problem(title: "El salón no existe.", statusCode: 404);

public sealed record SolicitudSalon(string? Nombre, int Capacidad, decimal? PctAviso);
public sealed record SolicitudAcceso(Guid SalonId, string? Tipo, int Cantidad);
public sealed record SolicitudAviso(decimal? PctAviso);

// Necesario para que WebApplicationFactory<Program> encuentre el punto de entrada
// en las pruebas de integración. Los top-level statements generan una clase interna.
public partial class Program { }