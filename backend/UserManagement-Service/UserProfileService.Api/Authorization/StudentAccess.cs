using System.Security.Claims;
using DataAccesLayer;

public static class StudentAccess
{
    public static bool CanAccess(ClaimsPrincipal user, long profileId)
    {
        if (user.Identity == null || !user.Identity.IsAuthenticated)
        {
            return false;
        }

        if (user.IsInRole("Admin"))
        {
            return true;
        }

        string? accountClaim = user.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? user.FindFirstValue("sub");
        if (!long.TryParse(accountClaim, out long authStudentId) || authStudentId <= 0)
        {
            return false;
        }

        return Student.BelongsToAccount(profileId, authStudentId);
    }

}
