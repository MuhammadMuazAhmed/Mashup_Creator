using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SongMelodey.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Theme",
                columns: table => new
                {
                    ThemeId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ThemeName = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK__Theme__FBB3E4D9E10AC8D8", x => x.ThemeId);
                });

            migrationBuilder.CreateTable(
                name: "Users",
                columns: table => new
                {
                    UserId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    UserName = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Email = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Password = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK__Users__1788CC4C0CAA6935", x => x.UserId);
                });

            migrationBuilder.CreateTable(
                name: "Song",
                columns: table => new
                {
                    SongId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ThemeId = table.Column<int>(type: "int", nullable: true),
                    SongTitle = table.Column<string>(type: "nvarchar(300)", maxLength: 300, nullable: false),
                    MovieName = table.Column<string>(type: "nvarchar(300)", maxLength: 300, nullable: true),
                    ArtistName = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true),
                    DurationMs = table.Column<int>(type: "int", nullable: false),
                    FilePath = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK__Song__12E3D697F8E82831", x => x.SongId);
                    table.ForeignKey(
                        name: "FK_Song_Theme",
                        column: x => x.ThemeId,
                        principalTable: "Theme",
                        principalColumn: "ThemeId",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateTable(
                name: "Medley",
                columns: table => new
                {
                    MedleyId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    MedleyName = table.Column<string>(type: "nvarchar(300)", maxLength: 300, nullable: false),
                    UserId = table.Column<int>(type: "int", nullable: false),
                    ClipCount = table.Column<int>(type: "int", nullable: true),
                    ComposerName = table.Column<string>(type: "nvarchar(300)", maxLength: 300, nullable: false),
                    TotalDurationMs = table.Column<int>(type: "int", nullable: true),
                    IsFinal = table.Column<bool>(type: "bit", nullable: false),
                    OutputFilePath = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK__Medley__718500B65F2B8E6C", x => x.MedleyId);
                    table.ForeignKey(
                        name: "FK_Medley_User",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "UserId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "TrimClip",
                columns: table => new
                {
                    TrimClipId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    SongId = table.Column<int>(type: "int", nullable: false),
                    StartMs = table.Column<int>(type: "int", nullable: false),
                    EndMs = table.Column<int>(type: "int", nullable: false),
                    ClipLengthMs = table.Column<int>(type: "int", nullable: false),
                    FilePath = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: false),
                    ClipName = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK__TrimClip__4BD2EE9AE5ED353C", x => x.TrimClipId);
                    table.ForeignKey(
                        name: "FK_TrimClip_Song",
                        column: x => x.SongId,
                        principalTable: "Song",
                        principalColumn: "SongId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "MedleyClip",
                columns: table => new
                {
                    MedleyClipId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    MedleyId = table.Column<int>(type: "int", nullable: false),
                    TrimClipId = table.Column<int>(type: "int", nullable: false),
                    SequenceNumber = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK__MedleyCl__603ED6BB7DCFC662", x => x.MedleyClipId);
                    table.ForeignKey(
                        name: "FK_MedleyClip_Medley",
                        column: x => x.MedleyId,
                        principalTable: "Medley",
                        principalColumn: "MedleyId",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_MedleyClip_TrimClip",
                        column: x => x.TrimClipId,
                        principalTable: "TrimClip",
                        principalColumn: "TrimClipId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Medley_Name",
                table: "Medley",
                column: "MedleyName");

            migrationBuilder.CreateIndex(
                name: "IX_Medley_UserId",
                table: "Medley",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_MedleyClip_TrimClip",
                table: "MedleyClip",
                column: "TrimClipId");

            migrationBuilder.CreateIndex(
                name: "UX_Medley_Sequence",
                table: "MedleyClip",
                columns: new[] { "MedleyId", "SequenceNumber" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Song_ThemeId",
                table: "Song",
                column: "ThemeId");

            migrationBuilder.CreateIndex(
                name: "IX_Song_Title",
                table: "Song",
                column: "SongTitle");

            migrationBuilder.CreateIndex(
                name: "UQ__Theme__4E60E6D0B5ADE9DD",
                table: "Theme",
                column: "ThemeName",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_TrimClip_Song",
                table: "TrimClip",
                column: "SongId");

            migrationBuilder.CreateIndex(
                name: "UQ__Users__A9D1053484706E9F",
                table: "Users",
                column: "Email",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "UQ__Users__C9F28456106495A4",
                table: "Users",
                column: "UserName",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "MedleyClip");

            migrationBuilder.DropTable(
                name: "Medley");

            migrationBuilder.DropTable(
                name: "TrimClip");

            migrationBuilder.DropTable(
                name: "Users");

            migrationBuilder.DropTable(
                name: "Song");

            migrationBuilder.DropTable(
                name: "Theme");
        }
    }
}
