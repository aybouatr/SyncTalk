using System.ComponentModel.DataAnnotations;
using System.Text;

namespace AuthService.Busniss.DTOs
{
    public class ChangePasswordRequest : IValidatableObject
    {
        [Required, MaxLength(72)]
        public string OldPassword { get; set; } = string.Empty;

        [Required, MinLength(8), MaxLength(72)]
        public string NewPassword { get; set; } = string.Empty;

        public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
        {
            if (NewPassword != null && Encoding.UTF8.GetByteCount(NewPassword) > 72)
            {
                yield return new ValidationResult("Password must be at most 72 UTF-8 bytes.",
                    new[] { nameof(NewPassword) });
            }
        }
    }
}
