# Gym Class Booking

An ASP.NET Core MVC application for managing gym classes and member bookings, built with an onion-style, layered architecture.

## Demo

[Open the browser demo](https://jonnywdeveloper.github.io/Booking/). This is a standalone demo: its sample classes and bookings stay in the current browser and are not connected to the ASP.NET application or shared with other users.

## Features

- Browse gym classes and view class details
- Register and sign in with ASP.NET Core Identity
- Book gym classes as a member
- Create, edit, and delete gym classes with the admin role
- Persist application data with Entity Framework Core and SQL Server

## Projects

- `Booking.Core` — domain entities, view models, and repository interfaces
- `Booking.Data` — Entity Framework Core context, migrations, seed data, and repository implementations
- `Booking.Web` — ASP.NET Core MVC application and Identity pages

## Run locally

Requirements: .NET 7 SDK and a SQL Server instance.

1. Configure the `ConnectionStrings:DefaultConnection` and `AdminPW` user secrets for `Booking.Web` (the application uses these to connect to SQL Server and seed the admin account). For example:

   ```sh
   dotnet user-secrets set "ConnectionStrings:DefaultConnection" "<your-sql-server-connection-string>" --project Booking.Web
   dotnet user-secrets set "AdminPW" "<a-strong-password>" --project Booking.Web
   ```

2. Apply the Entity Framework Core migrations to the configured database:

   ```sh
   dotnet ef database update --project Booking.Data --startup-project Booking.Web
   ```

3. Start the application:

   ```sh
   dotnet run --project Booking.Web
   ```

The web application is then available at the local URL printed by `dotnet run`.