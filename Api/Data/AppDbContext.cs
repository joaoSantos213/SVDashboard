using Dashboard.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace Dashboard.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Machine> Machines => Set<Machine>();
    public DbSet<Service> Services => Set<Service>();
    public DbSet<User> Users => Set<User>();
    public DbSet<UptimeLog> UptimeLogs => Set<UptimeLog>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Machine>()
            .HasMany(m => m.Services)
            .WithOne(s => s.Machine)
            .HasForeignKey(s => s.MachineId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<Machine>()
            .HasIndex(m => m.MacAddress)
            .IsUnique();
    }
}
