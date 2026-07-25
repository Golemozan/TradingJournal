using Microsoft.EntityFrameworkCore;
using TradingJournal.API.Models;

namespace TradingJournal.API.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Trade> Trades => Set<Trade>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Trade>(entity =>
        {
            entity.HasIndex(t => t.TradeDate);
            entity.HasIndex(t => t.Symbol);
            entity.HasIndex(t => t.Strategy);
            entity.Property(t => t.Title).IsRequired();
            entity.Property(t => t.Symbol).IsRequired();
        });
    }
}
