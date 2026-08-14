# SongMelodey

SongMelodey is a full-stack web application for creating, editing, and exporting audio medleys from uploaded songs. Users can register or log in, organize songs by theme, create trimmed audio clips, assemble a medley in sequence, and export the final result as an audio file using FFmpeg.

## What this project does

This app combines a React frontend with an ASP.NET Core backend to provide a simple music-creation workflow:

- User authentication and account creation
- Song upload and metadata management
- Theme-based organization
- Audio clip trimming and reuse
- Medley creation with ordered clips
- Final medley export to MP3
- REST API access for managing songs, medleys, and clips

## Tech stack

### Frontend
- React
- Vite
- React Router
- Axios
- Wavesurfer.js

### Backend
- ASP.NET Core
- Entity Framework Core
- SQL Server
- Swagger / OpenAPI
- FFmpeg integration for audio processing

## Project structure

- [Backend](Backend) – ASP.NET Core API, database models, controllers, services, and audio processing logic
- [Client](Client) – React/Vite frontend UI
- [Backend/Models](Backend/Models) – EF Core entities such as users, songs, medleys, clips, and themes
- [Backend/Services](Backend/Services) – Medley and audio processing services

## Features

- Sign up and log in
- Manage personal songs and audio files
- Create and organize themes/categories
- Trim songs into reusable clips
- Build medleys by arranging clips in order
- Export medleys to a downloadable audio file
- Share medleys between users

## Prerequisites

Before running the project locally, make sure you have:

- .NET 10 SDK
- Node.js and npm
- SQL Server (or SQL Server Express) running locally
- FFmpeg installed and available on your machine

## Local setup

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd song_project
```

### 2. Configure the database

Update the SQL Server connection string in [Backend/appsettings.json](Backend/appsettings.json) to match your local environment.

Example:

```json
"ConnectionStrings": {
  "DbConStr": "Server=localhost\\SQLEXPRESS;Database=SongsMedleyDB;Trusted_Connection=True;TrustServerCertificate=True;MultipleActiveResultSets=True"
}
```

### 3. Configure FFmpeg

The backend expects FFmpeg and FFprobe to be available. Update the paths in [Backend/appsettings.json](Backend/appsettings.json) if needed.

### 4. Run the backend

```bash
cd Backend
dotnet restore
dotnet run
```

The API will be available through the ASP.NET Core host, and Swagger can be used at the default Swagger endpoint exposed by the app.

### 5. Run the frontend

```bash
cd Client
npm install
npm run dev
```

Then open the Vite development URL shown in the terminal.

## Notes

- This project appears to be an early-stage application and may still contain prototype or development-oriented behavior.
- Authentication currently uses a simple stored-password approach rather than hashed credentials.
- Media files are stored under the backend web root, which is suitable for local development and testing.

## Roadmap ideas

Possible next improvements include:

- Password hashing and secure authentication
- Better audio editing controls
- Drag-and-drop medley ordering
- Cloud storage or object storage for uploaded media
- Improved error handling and UI polish

## Contribution

If you want to extend the project, feel free to fork it and open a pull request with your improvements.
