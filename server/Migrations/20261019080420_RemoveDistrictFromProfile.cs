using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace IronGyms.Api.Migrations
{
    /// <inheritdoc />
    public partial class RemoveDistrictFromProfile : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "District",
                table: "Profiles");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "District",
                table: "Profiles",
                type: "text",
                nullable: true);
        }
    }
}
