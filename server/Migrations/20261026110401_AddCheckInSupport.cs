using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace IronGyms.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddCheckInSupport : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_CheckIns_MemberId",
                table: "CheckIns");

            migrationBuilder.AddColumn<Guid>(
                name: "MemberMembershipId",
                table: "CheckIns",
                type: "uuid",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_MemberDetails_QrToken",
                table: "MemberDetails",
                column: "QrToken",
                unique: true,
                filter: "\"QrToken\" IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_CheckIns_CheckedInAt",
                table: "CheckIns",
                column: "CheckedInAt");

            migrationBuilder.CreateIndex(
                name: "IX_CheckIns_MemberId_CheckedInAt",
                table: "CheckIns",
                columns: new[] { "MemberId", "CheckedInAt" });

            migrationBuilder.CreateIndex(
                name: "IX_CheckIns_MemberMembershipId",
                table: "CheckIns",
                column: "MemberMembershipId");

            migrationBuilder.AddForeignKey(
                name: "FK_CheckIns_MemberMemberships_MemberMembershipId",
                table: "CheckIns",
                column: "MemberMembershipId",
                principalTable: "MemberMemberships",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_CheckIns_MemberMemberships_MemberMembershipId",
                table: "CheckIns");

            migrationBuilder.DropIndex(
                name: "IX_MemberDetails_QrToken",
                table: "MemberDetails");

            migrationBuilder.DropIndex(
                name: "IX_CheckIns_CheckedInAt",
                table: "CheckIns");

            migrationBuilder.DropIndex(
                name: "IX_CheckIns_MemberId_CheckedInAt",
                table: "CheckIns");

            migrationBuilder.DropIndex(
                name: "IX_CheckIns_MemberMembershipId",
                table: "CheckIns");

            migrationBuilder.DropColumn(
                name: "MemberMembershipId",
                table: "CheckIns");

            migrationBuilder.CreateIndex(
                name: "IX_CheckIns_MemberId",
                table: "CheckIns",
                column: "MemberId");
        }
    }
}
