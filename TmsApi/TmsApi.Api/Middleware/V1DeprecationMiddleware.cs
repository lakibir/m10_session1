using System;
using Microsoft.AspNetCore.Http;

namespace TmsApi.Api.Middlewares;

public class V1DeprecationMiddleware
{
    private readonly RequestDelegate _next;
    private static readonly DateTimeOffset SunsetDate = new(2026, 12, 31, 0, 0, 0, TimeSpan.Zero);

    public V1DeprecationMiddleware(RequestDelegate next) => _next = next;

    public async Task InvokeAsync(HttpContext context)
    {
        context.Response.OnStarting(() =>
        {
            if (context.Request.Path.StartsWithSegments("/api/v1", StringComparison.OrdinalIgnoreCase))
            {
                context.Response.Headers["Deprecation"] = "true";
                context.Response.Headers["Sunset"] = SunsetDate.ToString("R");

                var originalPath = context.Request.Path.Value ?? string.Empty;
                var successorPath = originalPath.StartsWith("/api/v1", StringComparison.OrdinalIgnoreCase)
                    ? "/api/v2" + originalPath[7..]
                    : "/api/v2" + originalPath;

                context.Response.Headers["Link"] =
                    $"<{context.Request.Scheme}://{context.Request.Host}{successorPath}>; rel=\"successor-version\"";
            }

            return Task.CompletedTask;
        });

        await _next(context);
    }
}
