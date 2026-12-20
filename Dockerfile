FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY global.json ./
COPY src/Domain/Aforo.Domain.csproj src/Domain/
COPY src/Application/Aforo.Application.csproj src/Application/
COPY src/Infrastructure/Aforo.Infrastructure.csproj src/Infrastructure/
COPY src/Api/Aforo.Api.csproj src/Api/
RUN dotnet restore src/Api/Aforo.Api.csproj
COPY src/ src/
RUN dotnet publish src/Api/Aforo.Api.csproj --configuration Release --no-restore --output /app

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
COPY --from=build /app .
USER $APP_UID
EXPOSE 8080
ENTRYPOINT ["dotnet", "Aforo.Api.dll"]