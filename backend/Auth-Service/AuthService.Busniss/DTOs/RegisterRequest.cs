using System.ComponentModel.DataAnnotations;
using System.Text;

namespace AuthService.Busniss.DTOs 
{
    public class RegisterRequest : IValidatableObject
    {
        [Required, EmailAddress, MaxLength(255)]
        public string Email { get; set; } = string.Empty;

        [Required, MinLength(8), MaxLength(72)]
        public string Password { get; set; } = string.Empty;

         [StringLength(30, MinimumLength = 3,
            ErrorMessage = "FirstName must be between 3 and 30 characters.")]
        public string? FirstName { get; set; }

        [StringLength(30, MinimumLength = 3,
            ErrorMessage = "LastName must be between 3 and 30 characters.")]
        public string? LastName { get; set; }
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

       [Required ,RegularExpression(@"^\+?[0-9]{7,15}$", ErrorMessage = "Invalid phone number.")]
        public string PhoneNumber { get; set; } = string.Empty;

        [Range(typeof(long), "1", "9223372036854775807")]
        public long Interest { get; set; }

        [MaxLength(255)]
        public string PathToProfileImage { get; set; } = string.Empty;

        [StringLength(150,
            ErrorMessage = "Preferred topics must not exceed 150 characters.")]
        [RegularExpression(@"^[^<>]*$",
            ErrorMessage = "HTML tags are not allowed.")]
        public string? PreferredTopicsToDiscuss { get; set; }

        public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
        {
            if (Password != null && Encoding.UTF8.GetByteCount(Password) > 72)
            {
                yield return new ValidationResult("Password must be at most 72 UTF-8 bytes.",
                    new[] { nameof(Password) });
            }
            if (DateOfBirth.HasValue && DateOfBirth.Value.Date > DateTime.UtcNow.Date)
            {
                yield return new ValidationResult("Date of birth cannot be in the future.",
                    new[] { nameof(DateOfBirth) });
            }
        }
    }
}
