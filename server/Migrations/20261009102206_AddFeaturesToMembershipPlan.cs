using System.Collections.Generic;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace IronGyms.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddFeaturesToMembershipPlan : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string[]>(
     name: "Features",
     table: "MembershipPlans",
     type: "text[]",
     nullable: false,
     defaultValue: Array.Empty<string>());

            migrationBuilder.AddColumn<bool>(
                name: "IsFeatured",
                table: "MembershipPlans",
                type: "boolean",
                nullable: false,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Features",
                table: "MembershipPlans");

            migrationBuilder.DropColumn(
                name: "IsFeatured",
                table: "MembershipPlans");
        }
    }
}
