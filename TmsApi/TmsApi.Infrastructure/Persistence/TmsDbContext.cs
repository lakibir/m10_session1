using Microsoft.EntityFrameworkCore;
using TmsApi.Domain.Entities;

namespace TmsApi.Infrastructure.Persistence;

public class TmsDbContext(DbContextOptions<TmsDbContext> options) : DbContext(options)
{
    public DbSet<Student>    Students    => Set<Student>();
    public DbSet<Course>     Courses     => Set<Course>();
    public DbSet<Enrollment> Enrollments => Set<Enrollment>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(TmsDbContext).Assembly);
    }
    public override Task<int> SaveChangesAsync(CancellationToken ct = default)
    {
        var now = DateTime.UtcNow;

foreach (var entry in ChangeTracker.Entries<Student>()
.Where(e => e.State is EntityState.Added or EntityState.Modified))
{
entry.Property("LastUpdated").CurrentValue = now;
 }

return base.SaveChangesAsync(ct);
}
}