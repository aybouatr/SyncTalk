namespace BusinessLogicLayer;

// Account identity comes from AuthService's signed service token, never this body.
public sealed class ProvisionStudentRequest
{
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public DateTime? DateOfBirth { get; set; }
    public string NativeLanguage { get; set; } = string.Empty;
    public string TargetLanguage { get; set; } = string.Empty;
    public string LevelTargetLanguage { get; set; } = string.Empty;
    public string Nationality { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public long Interest { get; set; }
    public string PathToProfileImage { get; set; } = string.Empty;
    public string? PreferredTopicsToDiscuss { get; set; }
}
