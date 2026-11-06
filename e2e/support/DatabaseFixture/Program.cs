using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using StudentServices.Api.Data;
using StudentServices.Api.Models;

if (args.Length < 2) throw new ArgumentException("Expected API directory and command.");
var configuration = new ConfigurationBuilder()
    .SetBasePath(Path.GetFullPath(args[0]))
    .AddJsonFile("appsettings.json", optional: true)
    .AddJsonFile("appsettings.Development.json", optional: true)
    .AddEnvironmentVariables()
    .Build();
var connection = configuration.GetConnectionString("StudentDatabase")
    ?? throw new InvalidOperationException("Configure the backend's StudentDatabase connection string first.");
await using var db = new StudentDbContext(new DbContextOptionsBuilder<StudentDbContext>().UseNpgsql(connection).Options);
var json = new JsonSerializerOptions(JsonSerializerDefaults.Web);

if (args[1] == "check")
{
    if (!await db.Database.CanConnectAsync()) throw new InvalidOperationException("Cannot connect to the backend database.");
    if ((await db.Database.GetPendingMigrationsAsync()).Any())
        throw new InvalidOperationException("Apply pending backend migrations separately before running browser tests. Tests never apply migrations.");
    Console.WriteLine("Database ready; no migrations applied.");
    return;
}

if (args.Length != 3 || !Guid.TryParseExact(args[2], "N", out var testId))
    throw new ArgumentException("Seed and cleanup require a unique test UUID in N format.");
var prefix = $"playwright-{testId:N}";

switch (args[1])
{
    case "seed":
        var courses = new[]
        {
            new Course { Name = $"{prefix}-Algorithms" },
            new Course { Name = $"{prefix}-Databases" }
        };
        db.Courses.AddRange(courses);
        await db.SaveChangesAsync();
        Console.WriteLine(JsonSerializer.Serialize(new { prefix, courses }, json));
        break;
    case "cleanup":
        await using (var transaction = await db.Database.BeginTransactionAsync())
        {
            // Only this test's marked rows are removed; foreign keys cascade subscription deletion.
            await db.Students.Where(student => student.FirstName.StartsWith(prefix + "-")).ExecuteDeleteAsync();
            await db.Courses.Where(course => course.Name.StartsWith(prefix + "-")).ExecuteDeleteAsync();
            await transaction.CommitAsync();
        }
        if (await db.Students.AnyAsync(student => student.FirstName.StartsWith(prefix + "-"))
            || await db.Courses.AnyAsync(course => course.Name.StartsWith(prefix + "-")))
            throw new InvalidOperationException("Browser-test data cleanup failed.");
        Console.WriteLine("Test data cleaned up.");
        break;
    default:
        throw new ArgumentException("Unknown database fixture command.");
}
