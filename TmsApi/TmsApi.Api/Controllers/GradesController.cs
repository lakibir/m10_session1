using Microsoft.AspNetCore.Mvc;
using TmsApi.Application.DTOs;

namespace TmsApi.Api.Controllers;

[ApiController]
[Route("api/grades")]
public class GradesController : ControllerBase
{
    [HttpPost]
    [ProducesResponseType(typeof(GradeResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    public IActionResult PostGrade(GradePayload payload)
    {
        if (payload.StudentId <= 0 || payload.CourseId <= 0 || payload.Score < 0 || payload.Score > 100)
        {
            return Problem(
                statusCode: StatusCodes.Status400BadRequest,
                title: "Invalid grade payload",
                detail: "StudentId, CourseId, and Score must be valid values.");
        }

        var id = Guid.NewGuid().ToString();
        return CreatedAtAction(nameof(PostGrade), new { id }, new GradeResponse(id, true));
    }
}
