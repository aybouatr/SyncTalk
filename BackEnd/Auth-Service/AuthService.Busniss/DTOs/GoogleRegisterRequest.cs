using System.ComponentModel.DataAnnotations;

namespace AuthService.Busniss.DTOs
{
    public class GoogleRegisterRequest : IValidatableObject
    {
        [Required, MaxLength(10000)]
        public string Token { get; set; } = string.Empty;

        [Required, MaxLength(255)]
        public string FirstName { get; set; } = string.Empty;

        [Required, MaxLength(255)]
        public string LastName { get; set; } = string.Empty;

        [Required]
        public DateTime? DateOfBirth { get; set; }

        [Required, MaxLength(255)]
        public string NativeLanguage { get; set; } = string.Empty;

        [Required, MaxLength(255)]
        public string TargetLanguage { get; set; } = string.Empty;

        [Required, MaxLength(255)]
        public string LevelTargetLanguage { get; set; } = string.Empty;

        [Required, MaxLength(255)]
        public string Nationality { get; set; } = string.Empty;

        [Required, MaxLength(255)]
        public string PhoneNumber { get; set; } = string.Empty;

        [Range(typeof(long), "1", "9223372036854775807")]
        public long Interest { get; set; }

        [MaxLength(255)]
        public string PathToProfileImage { get; set; } = string.Empty;

        public string? PreferredTopicsToDiscuss { get; set; }

        public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
        {
            if (DateOfBirth.HasValue && DateOfBirth.Value.Date > DateTime.UtcNow.Date)
            {
                yield return new ValidationResult("Date of birth cannot be in the future.",
                    new[] { nameof(DateOfBirth) });
            }
        }
    }
}
