using DataAccesLayer;
using Npgsql;

namespace BusinessLogicLayer;

public enum ProfileProvisioningStatus
{
    Created,
    Existing,
    Invalid,
    Conflict
}

public class ProfileProvisioningResult
{
    public ProfileProvisioningStatus Status { get; set; }
    public long? Id { get; set; }
    public string? Error { get; set; }

    public ProfileProvisioningResult(ProfileProvisioningStatus status, long? id = null, string? error = null)
    {
        Status = status;
        Id = id;
        Error = error;
    }
}

public static class ProfileProvisioningService
{
    public static ProfileProvisioningResult Create(long authStudentId, string email, ProvisionStudentRequest request)
    {
        var existingId = Student.FindProfileIdByAccount(authStudentId);
        if (existingId.HasValue)
            return new ProfileProvisioningResult(ProfileProvisioningStatus.Existing, existingId);

        if (!ValidText(request.FirstName) || !ValidText(request.LastName) ||
            !ValidText(request.NativeLanguage) || !ValidText(request.TargetLanguage) ||
            !ValidText(request.LevelTargetLanguage) || !ValidText(request.Nationality) ||
            !ValidText(request.PhoneNumber))
            return Invalid("Student names, languages, level, nationality, and phone number are required and must be Not Empty.");

        if (request.DateOfBirth is null || request.DateOfBirth.Value.Date > DateTime.UtcNow.Date)
            return Invalid("A date of birth that is not in the future is required.");

        if (request.Interest <= 0)
            return Invalid("Choose at least one existing interest.");


        if (!Language.GetLanguageByName(request.NativeLanguage.Trim(), out var nativeLanguage) || nativeLanguage is null)
            return Invalid("Native language does not exist.");
        if (!Language.GetLanguageByName(request.TargetLanguage.Trim(), out var targetLanguage) || targetLanguage is null)
            return Invalid("Target language does not exist.");
        if (!LevelLanguage.GetLevelLanguageByName(request.LevelTargetLanguage.Trim(), out var level) || level is null)
            return Invalid("Target language level does not exist.");
        if (!Nationality.GetNationalityByName(request.Nationality.Trim(), out var nationality) || nationality is null)
            return Invalid("Nationality does not exist.");

        

        if (Student.IsProfileEmailInUse(email))
        {
            existingId = Student.FindProfileIdByAccount(authStudentId);
            return existingId.HasValue
                ? new ProfileProvisioningResult(ProfileProvisioningStatus.Existing, existingId)
                : new ProfileProvisioningResult(ProfileProvisioningStatus.Conflict, error: "A profile with this email already exists.");
        }

        var person = new PersonDTO(0, request.FirstName.Trim(), request.LastName.Trim(), nativeLanguage,
            email, request.DateOfBirth.Value, nationality, request.PhoneNumber.Trim());
        var profile = new StudentDTO(0, DateTime.UtcNow.Date, person, request.Interest,
            request.PathToProfileImage ?? string.Empty, new InfoTargetLanguageDTO(0, level, targetLanguage),
            request.PreferredTopicsToDiscuss)
        {
            AuthStudentId = authStudentId
        };

        try
        {
            var id = Student.AddNewStudent(profile);
            if (id is not > 0)
                throw new InvalidOperationException("The student profile could not be saved.");
            return new ProfileProvisioningResult(ProfileProvisioningStatus.Created, id);
        }
        catch (ProfileEmailConflictException)
        {
            existingId = Student.FindProfileIdByAccount(authStudentId);
            return existingId.HasValue
                ? new ProfileProvisioningResult(ProfileProvisioningStatus.Existing, existingId)
                : new ProfileProvisioningResult(ProfileProvisioningStatus.Conflict, error: "A profile with this email already exists.");
        }
        catch (PostgresException exception) when (exception.SqlState == PostgresErrorCodes.UniqueViolation)
        {
            // The unique auth_student_id constraint also makes concurrent retries idempotent.
            existingId = Student.FindProfileIdByAccount(authStudentId);
            if (existingId.HasValue)
                return new ProfileProvisioningResult(ProfileProvisioningStatus.Existing, existingId);
            if (Student.IsProfileEmailInUse(email))
                return new ProfileProvisioningResult(ProfileProvisioningStatus.Conflict, error: "A profile with this email already exists.");
            throw;
        }
        catch (PostgresException exception) when (exception.SqlState == PostgresErrorCodes.ForeignKeyViolation)
        {
            return Invalid("A selected profile reference no longer exists.");
        }
    }

    private static bool ValidText(string? text) => !string.IsNullOrWhiteSpace(text);

    private static ProfileProvisioningResult Invalid(string error)
    {
        return new ProfileProvisioningResult(ProfileProvisioningStatus.Invalid, error: error);
    }
}
