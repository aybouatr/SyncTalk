namespace DataAccesLayer;

public sealed class ProfileEmailConflictException : Exception
{
    public ProfileEmailConflictException() : base("A profile with this email already exists.")
    {
        
    }
}
