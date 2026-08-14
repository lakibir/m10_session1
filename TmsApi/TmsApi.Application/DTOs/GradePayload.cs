namespace TmsApi.Application.DTOs;

public record GradePayload(
    int StudentId,
    int CourseId,
    int Score);
