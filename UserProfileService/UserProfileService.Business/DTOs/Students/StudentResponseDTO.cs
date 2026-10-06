using System;
using DataAccesLayer;

namespace BusinessLogicLayer
{
    public class StudentResponseDTO
    {
        public long Id { get; set; }
        public DateTime JoinDate { get; set; }
        public long Interest { get; set; }
        public string? FirstName { get; set; }
        public string? LastName { get; set; }
        public DateTime? DateOfBirth { get; set; }
        public string? NativeLanguage { get; set; }
        public string? LevelTargetLanguage { get; set; }
        public string? TargetLanguage { get; set; }
        public string? Nationality { get; set; }
        public string? PhoneNumber { get; set; }
        public string? Email { get; set; }
        public string PathToProfileImage { get; set; } = string.Empty;
        public string? PreferredTopicsToDiscuss { get; set; }
        public long numberofcallsIntiracte { get; set; }
        public decimal Numberofhours { get; set; }

        public StudentResponseDTO(StudentDTO student)
        {
            Id = student.Id;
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
            Email = student.Person?.Email;
        }

        public StudentResponseDTO()
        {
        }

        public StudentResponseDTO(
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
            Id = id;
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
            Email = email;
        }
    }
}