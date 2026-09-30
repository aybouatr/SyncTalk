using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;


// this authorization handler enforces the ownership rule for student resources.
// It checks whether the current user is either:
// - An Admin (full access), OR
// - The owner of the student record being requested


public class StudentOwnerOrAdminHandler : AuthorizationHandler<StudentOwnerOrAdminRequirement, long>
{
    protected override Task HandleRequirementAsync(AuthorizationHandlerContext context, StudentOwnerOrAdminRequirement requirement, long studentId)
    {
        // Admin override
        if (context.User.IsInRole("Admin"))
        {
            context.Succeed(requirement);
            return Task.CompletedTask;
        }

        // Ownership check  |    |     |     |     |      |  

        var userId = context.User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (long.TryParse(userId, out long authenticatedStudentId) && authenticatedStudentId == studentId)
        {
            context.Succeed(requirement);
        }

        return Task.CompletedTask;
    }



    
}