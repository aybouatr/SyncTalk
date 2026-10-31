FROM mcr.microsoft.com/dotnet/sdk:8.0

WORKDIR /src

COPY AuthService.Api/AuthService.Api.csproj AuthService.Api/
COPY AuthService.Busniss/AuthService.Busniss.csproj AuthService.Busniss/
COPY AuthService.Data/AuthService.Data.csproj AuthService.Data/

RUN dotnet restore AuthService.Api/AuthService.Api.csproj

COPY . .
RUN rm -rf Keys
WORKDIR /src/AuthService.Api

EXPOSE 8080
ENTRYPOINT ["dotnet", "watch", "run", "--urls", "http://0.0.0.0:8080"]
