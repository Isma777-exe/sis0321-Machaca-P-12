namespace Aforo.Domain;

public enum TipoAcceso
{
    Ingreso,
    Salida
}

public sealed record Salon(Guid Id, string Nombre, int Capacidad, decimal? PctAviso); // (decimal? PctAviso (RN-05)

public sealed record Acceso(Guid SalonId, TipoAcceso Tipo, int Cantidad); 
// RN-01: Ocupacion (saldo) calculado

public sealed record Ocupacion(
    Guid SalonId,
    string Nombre,
    int Capacidad,
    int Ingresos,
    int Salidas,
    int Ocupados, //columna ocupacion de la vista
    decimal Porcentaje,
    int Cupo,
    decimal? PctAviso)
{
    // RN-02 Regla de rechazo de acceso: Si la cantidad de personas que intenta 
    // ingresar es mayor a la capacidad del salón, se rechaza el acceso.
// RN-03 Cantidad > 0, Capacidad > 0
    public bool Admite(Acceso acceso)
    {
        if (acceso.Cantidad <= 0)
            return false;

        return acceso.Tipo == TipoAcceso.Ingreso
            ? Ocupados + acceso.Cantidad <= Capacidad 
            : acceso.Cantidad <= Ocupados;
    }
}

// RN-04: vista de alerta 
public sealed record Alerta(
    Guid SalonId,
    string Nombre,
    int Capacidad,
    int Ocupados,
    decimal Porcentaje,
    decimal PctAviso,
    decimal Brecha);

// vista resumen
public sealed record Resumen(long SalonesEnAlerta, decimal BrechaTotal);