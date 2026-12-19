using Aforo.Domain;

namespace Aforo.Application;

/// Resultado de CU2/CU3 tras CU4: si no es Registrado, la operación se rechaza (RN-02). 
public enum EstadoAcceso
{
    Registrado,
    SalonInexistente,
    AforoExcedido,
    SalidaInvalida
}

public sealed record ResultadoAcceso(EstadoAcceso Estado, Ocupacion? Ocupacion = null);

///  Resultado de CU1 Registrar salón. 
public enum EstadoSalon
{
    Creado,
    NombreDuplicado
}

public sealed record ResultadoSalon(EstadoSalon Estado, Ocupacion? Salon = null);

public interface IAforoStore
{
    Task<IReadOnlyList<Ocupacion>> ListarOcupacionAsync(CancellationToken ct);
    Task<Ocupacion?> ConsultarOcupacionAsync(Guid salonId, CancellationToken ct);
    Task<ResultadoSalon> CrearSalonAsync(
        string nombre, int capacidad, decimal? pctAviso, CancellationToken ct);
    Task<Ocupacion?> CambiarAvisoAsync(Guid salonId, decimal? pctAviso, CancellationToken ct);
    Task<ResultadoAcceso> RegistrarAccesoAsync(Acceso acceso, CancellationToken ct);
    Task<IReadOnlyList<Alerta>> ListarAlertasAsync(CancellationToken ct);
    Task<Resumen> ConsultarResumenAsync(CancellationToken ct);
    Task<string> ConsultarVersionAsync(CancellationToken ct);
}

///  Casos de uso de models/casos-de-uso.puml (CU1-CU8). 
public sealed class AforoService(IAforoStore store)
{
    ///  CU5 Consultar ocupación (Administrador): listado de salones. 
    public Task<IReadOnlyList<Ocupacion>> ListarOcupacionAsync(CancellationToken ct) =>
        store.ListarOcupacionAsync(ct);

    ///  CU5 Consultar ocupación (Administrador): ocupación de un salón. 
    public Task<Ocupacion?> ConsultarOcupacionAsync(Guid salonId, CancellationToken ct) =>
        store.ConsultarOcupacionAsync(salonId, ct);

    ///  CU1 Registrar salón (Administrador). 
    public Task<ResultadoSalon> CrearSalonAsync(
        string nombre, int capacidad, decimal? pctAviso, CancellationToken ct) =>
        store.CrearSalonAsync(nombre, capacidad, pctAviso, ct);

    ///  CU6 Configurar pct_aviso (Administrador). 
    public Task<Ocupacion?> CambiarAvisoAsync(
        Guid salonId, decimal? pctAviso, CancellationToken ct) =>
        store.CambiarAvisoAsync(salonId, pctAviso, ct);

    ///  
    /// CU2 Registrar ingreso (TipoAcceso.Ingreso) / CU3 Registrar salida (TipoAcceso.Salida)
    /// (Administrador); ambos <<include>> CU4 Validar ocupación/capacidad.
    /// RN-02: si CU4 rechaza (AforoExcedido, SalidaInvalida, SalonInexistente) no se registra nada.
    ///  
    public Task<ResultadoAcceso> RegistrarAccesoAsync(Acceso acceso, CancellationToken ct) =>
        store.RegistrarAccesoAsync(acceso, ct);

    ///  
    /// CU7 Consultar alertas con brecha (Administrador); <<include>> CU5.
    /// Incluido por CU8. Orden: mayor brecha primero.
    ///  
    public async Task<IReadOnlyList<Alerta>> ListarAlertasAsync(CancellationToken ct)
    {
        var alertas = await store.ListarAlertasAsync(ct);
        return alertas
            .OrderByDescending(a => a.Brecha)
            .ThenBy(a => a.Nombre)
            .ToArray();
    }

    ///  CU8 Ver panel y resumen de alerta (Administrador y Gerente); <<include>> CU7 (ListarAlertasAsync). 
    public Task<Resumen> ConsultarResumenAsync(CancellationToken ct) =>
        store.ConsultarResumenAsync(ct);

    ///  Sin caso de uso en el diagrama: consulta técnica de versión. 
    public Task<string> ConsultarVersionAsync(CancellationToken ct) =>
        store.ConsultarVersionAsync(ct);
}