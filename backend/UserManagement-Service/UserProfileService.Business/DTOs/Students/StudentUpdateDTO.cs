using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using DataAccesLayer;

namespace BusinessLogicLayer
{
    public class StudentUpdateDTO : IValidatableObject
    {
        public DateTime? JoinDate { get; set; }

        [Range(typeof(long), "1", "9223372036854775807")]
        public long? Interest { get; set; }

        [StringLength(30, MinimumLength = 3,
            ErrorMessage = "FirstName must be between 3 and 30 characters.")]
        public string? FirstName { get; set; }


        [StringLength(30, MinimumLength = 3,
            ErrorMessage = "LastName must be between 3 and 30 characters.")]
        public string? LastName { get; set; }

        public DateTime? DateOfBirth { get; set; }

        [MaxLength(255)]
        public string? NativeLanguage { get; set; }

        [MaxLength(255)]
        public string? LevelTargetLanguage { get; set; }

        [MaxLength(255)]
        public string? TargetLanguage { get; set; }

        [MaxLength(255)]
        public string? Nationality { get; set; }

        [RegularExpression(@"^\+?[0-9]{7,15}$",
            ErrorMessage = "Invalid phone number.")]
        public string? PhoneNumber { get; set; }

        [MaxLength(255)]
        public string? PathToProfileImage { get; set; }

        [StringLength(150,
            ErrorMessage = "Preferred topics must not exceed 150 characters.")]
        [RegularExpression(@"^[^<>]*$",
            ErrorMessage = "HTML tags are not allowed.")]
        public string? PreferredTopicsToDiscuss { get; set; }

        public IEnumerable<ValidationResult> Validate(
            ValidationContext validationContext)
        {
            if (DateOfBirth.HasValue &&
                DateOfBirth.Value.Date > DateTime.UtcNow.Date)
            {
                yield return new ValidationResult(
                    "Date of birth cannot be in the future.",
                    new[] { nameof(DateOfBirth) });
            }
        }

        public StudentUpdateDTO()
        {
        }

        public StudentUpdateDTO(StudentDTO student)
        {
            JoinDate = student.JoinDate;
            Interest = student.Interest;
            FirstName = student.Person?.FirstName;
            LastName = student.Person?.LastName;
            DateOfBirth = student.Person?.DateOfBirth;
            NativeLanguage = student.Person?.Native_Language?.Name;
            LevelTargetLanguage = student.infoTargetLanguage?.Level?.LevelName;
            TargetLanguage = student.infoTargetLanguage?.Language?.Name;
            Nationality = student.Person?.Nationality?.Name;
            PathToProfileImage = student.PathToProfileImage;
            PreferredTopicsToDiscuss = student.PreferredTopicsToDiscuss;
            PhoneNumber = student.Person?.PhoneNumber;
        }

        public StudentUpdateDTO(
            string firstName,
            string lastName,
            DateTime? dateOfBirth,
            string? nativeLanguage,
            string? levelTargetLanguage,
            string? targetLanguage,
            string? nationality,
            string? phoneNumber,
            string? email,
            long id,
            DateTime joinDate,
            string pathToProfileImage,
            long interest)
        {
            JoinDate = joinDate;
            Interest = interest;
            FirstName = firstName;
            LastName = lastName;
            DateOfBirth = dateOfBirth;
            NativeLanguage = nativeLanguage;
            LevelTargetLanguage = levelTargetLanguage;
            TargetLanguage = targetLanguage;
            Nationality = nationality;
            PhoneNumber = phoneNumber;
            PathToProfileImage = pathToProfileImage;
        }
    }
}