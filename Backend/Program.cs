using Microsoft.AspNetCore.Http.Features;
using Microsoft.EntityFrameworkCore;
using SongMelodey.Models;
using SongMelodey.Services;

namespace SongMelodey
{
    public class Program
    {
        public static void Main(string[] args)
        {
            
            var builder = WebApplication.CreateBuilder(args);
Console.WriteLine(builder.Configuration.GetConnectionString("DbConStr"));
            builder.Services.AddControllers();

            builder.Services.AddDbContext<SongsMedleyMakerAndDjContext>(options =>
            {
                options.UseSqlServer(builder.Configuration.GetConnectionString("DbConStr"));
            });

 
            builder.Services.AddSingleton<FFprobeService>();
            builder.Services.AddScoped<ITrimService, TrimService>();
            builder.Services.AddScoped<IMedleyService, MedleyService>();


      
            builder.Services.AddEndpointsApiExplorer();
            builder.Services.AddSwaggerGen();

      
            builder.Services.Configure<FormOptions>(options =>
            {
                options.MultipartBodyLengthLimit = 200 * 1024 * 1024; 
            });

        
            builder.Services.AddCors(options =>
            {
                options.AddPolicy("AllowAll", policy =>
                {
                    policy.AllowAnyOrigin()
                          .AllowAnyMethod()
                          .AllowAnyHeader();
                });
            });

        
            var app = builder.Build();
            Console.WriteLine($"WebRootPath: {app.Environment.WebRootPath}");
            Console.WriteLine($"ContentRootPath: {app.Environment.ContentRootPath}");

                app.UseSwagger();
                app.UseSwaggerUI(options =>
                {
                    options.SwaggerEndpoint("/swagger/v1/swagger.json", "Song Melodey API V1");
                });
           using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<SongsMedleyMakerAndDjContext>();
    db.Database.EnsureCreated();
}

       
            app.UseCors("AllowAll");

            app.MapGet("/", () =>
            {
        
                return Microsoft.AspNetCore.Http.Results.Redirect("/swagger");
            });

           app.UseHttpsRedirection();
            app.UseStaticFiles();
            app.UseAuthorization();

            app.MapControllers();

            app.Run();
        }
    }
}