using Aforo.Application;
using Aforo.Domain;
using Npgsql;
using NpgsqlTypes;

namespace Aforo.Infrastructure;

// PostgresAforoStore implementa IAforoStore usando PostgreSQL como backend.
public sealed class PostgresAforoStore(
    string host,
    int port,
    string database,
    string username,
    string password)
    : IAforoStore, IAsyncDisposable
{
    // NpgsqlDataSource es un pool de conexiones que se puede compartir entre hilos.
    private readonly NpgsqlDataSource _data = NpgsqlDataSource.Create(
        new NpgsqlConnectionStringBuilder
        {
            Host = host,
            Port = port,
            Database = database,
            Username = username,
            Password = password,
            ApplicationName = "Aforo.Api",
            Timeout = 15,
            CommandTimeout = 30
        }.ConnectionString);

    public async Task<IReadOnlyList<Ocupacion>> ListarOcupacionAsync(CancellationToken ct)
    {
        await using var connection = await _data.OpenConnectionAsync(ct);
        return await LeerOcupacionAsync(connection, null, null, ct);
    }

    public async Task<Ocupacion?> ConsultarOcupacionAsync(Guid salonId, CancellationToken ct)
    {
        await using var connection = await _data.OpenConnectionAsync(ct);
        var items = await LeerOcupacionAsync(connection, null, salonId, ct);
        return items.SingleOrDefault();
    }

    public async Task<ResultadoSalon> CrearSalonAsync(
        string nombre, int capacidad, decimal? pctAviso, CancellationToken ct)
    {
        await using var connection = await _data.OpenConnectionAsync(ct);
        try
        {
            await using var command = new NpgsqlCommand("""
                INSERT INTO salon (nombre, capacidad, pct_aviso)
                VALUES (@nombre, @capacidad, @aviso)
                RETURNING id
                """, connection);
            command.Parameters.AddWithValue("nombre", nombre);
            command.Parameters.AddWithValue("capacidad", capacidad);
            command.Parameters.Add("aviso", NpgsqlDbType.Numeric).Value =
                (object?)pctAviso ?? DBNull.Value;

            var id = (Guid)(await command.ExecuteScalarAsync(ct)
                ?? throw new InvalidOperationException("La base no devolvió el ID del salón."));
            var items = await LeerOcupacionAsync(connection, null, id, ct);
            return new(EstadoSalon.Creado, items.Single());
        }
        catch (PostgresException ex) when (ex.SqlState == PostgresErrorCodes.UniqueViolation)
        {
            return new(EstadoSalon.NombreDuplicado);
        }
    }

    public async Task<Ocupacion?> CambiarAvisoAsync(
        Guid salonId, decimal? pctAviso, CancellationToken ct)
    {
        await using var connection = await _data.OpenConnectionAsync(ct);
        await using var update = new NpgsqlCommand(
            "UPDATE salon SET pct_aviso = @aviso WHERE id = @id", connection);
        update.Parameters.AddWithValue("id", salonId);
        update.Parameters.Add("aviso", NpgsqlDbType.Numeric).Value =
            (object?)pctAviso ?? DBNull.Value;

        if (await update.ExecuteNonQueryAsync(ct) == 0)
            return null;

        var items = await LeerOcupacionAsync(connection, null, salonId, ct);
        return items.Single();
    }

    public async Task<ResultadoAcceso> RegistrarAccesoAsync(Acceso acceso, CancellationToken ct)
    {
        await using var connection = await _data.OpenConnectionAsync(ct);
        await using var transaction = await connection.BeginTransactionAsync(ct);

        // Serializa los accesos del mismo salón antes de leer la ocupación.
        await using var bloqueo = new NpgsqlCommand(
            "SELECT id FROM salon WHERE id = @id FOR UPDATE", connection, transaction);
        bloqueo.Parameters.AddWithValue("id", acceso.SalonId);
        if (await bloqueo.ExecuteScalarAsync(ct) is null)
            return new(EstadoAcceso.SalonInexistente);

        var items = await LeerOcupacionAsync(connection, transaction, acceso.SalonId, ct);
        var actual = items.Single();

        if (!actual.Admite(acceso))
        {
            // El Dispose también haría rollback, pero explicitarlo deja clara
            // la intención: esta operación no deja ningún registro.
            await transaction.RollbackAsync(ct);
            return new(acceso.Tipo == TipoAcceso.Ingreso
                ? EstadoAcceso.AforoExcedido
                : EstadoAcceso.SalidaInvalida);
        }

        var tipo = acceso.Tipo == TipoAcceso.Ingreso ? "INGRESO" : "SALIDA";
        await using var insert = new NpgsqlCommand("""
            INSERT INTO acceso (salon_id, tipo, cantidad)
            VALUES (@salon, @tipo, @cantidad)
            """, connection, transaction);
        insert.Parameters.AddWithValue("salon", acceso.SalonId);
        insert.Parameters.AddWithValue("tipo", tipo);
        insert.Parameters.AddWithValue("cantidad", acceso.Cantidad);
        await insert.ExecuteNonQueryAsync(ct);

        var despues = await LeerOcupacionAsync(connection, transaction, acceso.SalonId, ct);
        await transaction.CommitAsync(ct);

        return new(EstadoAcceso.Registrado, despues.Single());
    }

    public async Task<IReadOnlyList<Alerta>> ListarAlertasAsync(CancellationToken ct)
    {
        await using var connection = await _data.OpenConnectionAsync(ct);
        await using var command = new NpgsqlCommand("""
            SELECT salon_id, nombre, capacidad, ocupacion, pct, pct_aviso, brecha
            FROM v_alerta_aforo
            """, connection);
        await using var reader = await command.ExecuteReaderAsync(ct);

        var items = new List<Alerta>();
        while (await reader.ReadAsync(ct))
            items.Add(new(
                reader.GetGuid(0),
                reader.GetString(1),
                reader.GetInt32(2),
                reader.GetInt32(3),
                reader.GetDecimal(4),
                reader.GetDecimal(5),
                reader.GetDecimal(6)));
        return items;
    }

    public async Task<Resumen> ConsultarResumenAsync(CancellationToken ct)
    {
        await using var connection = await _data.OpenConnectionAsync(ct);
        await using var command = new NpgsqlCommand(
            "SELECT salones_en_alerta, brecha_total FROM v_resumen_aforo", connection);
        await using var reader = await command.ExecuteReaderAsync(ct);
        await reader.ReadAsync(ct);
        return new(reader.GetInt64(0), reader.GetDecimal(1));
    }

    public async Task<string> ConsultarVersionAsync(CancellationToken ct)
    {
        await using var command = _data.CreateCommand("SHOW server_version");
        return (string?)await command.ExecuteScalarAsync(ct)
            ?? throw new InvalidOperationException("La base no devolvió su versión.");
    }

    private static async Task<List<Ocupacion>> LeerOcupacionAsync(
        NpgsqlConnection connection,
        NpgsqlTransaction? transaction,
        Guid? salonId,
        CancellationToken ct)
    {
        const string sql = """
            SELECT salon_id, nombre, capacidad, ingresos, salidas, ocupacion, pct, cupo, pct_aviso
            FROM v_ocupacion
            WHERE @id IS NULL OR salon_id = @id
            ORDER BY nombre
            """;
        await using var command = new NpgsqlCommand(sql, connection, transaction);
        command.Parameters.Add("id", NpgsqlDbType.Uuid).Value =
            (object?)salonId ?? DBNull.Value;

        await using var reader = await command.ExecuteReaderAsync(ct);
        var items = new List<Ocupacion>();
        while (await reader.ReadAsync(ct))
            items.Add(new(
                reader.GetGuid(0),
                reader.GetString(1),
                reader.GetInt32(2),
                reader.GetInt32(3),
                reader.GetInt32(4),
                reader.GetInt32(5),
                reader.GetDecimal(6),
                reader.GetInt32(7),
                reader.IsDBNull(8) ? null : reader.GetDecimal(8)));
        return items;
    }

    public ValueTask DisposeAsync() => _data.DisposeAsync();
}