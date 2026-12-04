# ---------- сборка ----------
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# сначала только .csproj — слой restore кешируется
COPY backend/CodeRoute.Api/CodeRoute.Api.csproj backend/CodeRoute.Api/
COPY backend/CodeRoute.Application/CodeRoute.Application.csproj backend/CodeRoute.Application/
COPY backend/CodeRoute.Core/CodeRoute.Core.csproj backend/CodeRoute.Core/
COPY backend/CodeRoute.Data/CodeRoute.Data.csproj backend/CodeRoute.Data/
RUN dotnet restore backend/CodeRoute.Api/CodeRoute.Api.csproj

# остальной код бэкенда
COPY backend/ backend/
RUN dotnet publish backend/CodeRoute.Api/CodeRoute.Api.csproj -c Release -o /app/publish --no-restore

# ---------- запуск ----------
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
COPY --from=build /app/publish .
COPY content ./content
ENV Content__Path=/app/content/python
EXPOSE 10000
ENTRYPOINT ["sh", "-c", "exec dotnet CodeRoute.Api.dll --urls http://+:${PORT:-10000}"]
