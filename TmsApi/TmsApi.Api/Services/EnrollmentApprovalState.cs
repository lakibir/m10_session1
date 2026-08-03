using System.Collections.Concurrent;

namespace TmsApi.Api.Services;

public sealed class EnrollmentApprovalState
{
    private readonly ConcurrentDictionary<string, string> statuses = new();

    public string GetStatus(string enrollmentId)
    {
        return statuses.TryGetValue(enrollmentId, out var status)
            ? status
            : "Pending";
    }

    public void Approve(string enrollmentId)
    {
        statuses[enrollmentId] = "Approved";
    }

    public void RevertToPending(string enrollmentId)
    {
        statuses[enrollmentId] = "Pending";
    }
}