FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build

WORKDIR /src

COPY AuthService.Api/AuthService.Api.csproj AuthService.Api/
COPY AuthService.Busniss/AuthService.Busniss.csproj AuthService.Busniss/
COPY AuthService.Data/AuthService.Data.csproj AuthService.Data/

RUN dotnet restore AuthService.Api/AuthService.Api.csproj

COPY . .
RUN dotnet publish AuthService.Api/AuthService.Api.csproj \
    -c Release \
    -o /app/publish \
    --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*

COPY --from=build /app/publish .

EXPOSE 8080
ENTRYPOINT ["dotnet", "AuthService.Api.dll"]
