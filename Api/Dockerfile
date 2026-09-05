FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY ["Dashboard.Api.csproj", "./"]
RUN dotnet restore "Dashboard.Api.csproj"
COPY . .
RUN dotnet build "Dashboard.Api.csproj" -c Release -o /app/build
RUN dotnet publish "Dashboard.Api.csproj" -c Release -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app
RUN apt-get update && apt-get install -y iputils-ping && rm -rf /var/lib/apt/lists/*
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "Dashboard.Api.dll"]
