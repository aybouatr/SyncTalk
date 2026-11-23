using System;
using System.Collections.Generic;
using DataAccesLayer;
using System.Globalization;
using PhoneNumbers;

namespace BusinessLogicLayer
{
    
    public class StudentService
    {
        public long? Id { get; set; }
        public DateTime JoinDate { get; set; }

        public PersonDTO? Persone { get; set; }
        public long interst { get; set; }

        public long? AuthStudentId { get; set; }

        public string PathToProfileImage { get; set; } = string.Empty;
        public string? PreferredTopicsToDiscuss { get; set; }

        public InfoTargetLanguageDTO? InfoTargetLanguage { get; set; }
        private StudentService(StudentDTO student)
        {
            Id = student.Id;
            AuthStudentId = student.AuthStudentId;
            JoinDate = student.JoinDate;
            Persone = student.Person;
            interst = student.Interest;
            PathToProfileImage = student.PathToProfileImage;
            PreferredTopicsToDiscuss = student.PreferredTopicsToDiscuss;
            InfoTargetLanguage = student.infoTargetLanguage;
        }

        private static StudentResponseDTO ConvertToStudentResponseDTO(StudentDTO student)
        {
            return new StudentResponseDTO(student);
        }

        public static bool IsExistingStudent(string? firstName, string? email)
        {
            return Student.IsExistingStudent(firstName, email);
        }


        public static bool IsExistingStudent(long id)
        {
            return Student.IsExistingStudent(id);
        }

        private static List<StudentResponseDTO> ConvertStudentDTOToStudentResponseDTOList(List<StudentDTO> students)
        {
            List<StudentResponseDTO> studentResponseList = new List<StudentResponseDTO>();

            foreach (var student in students)
            {
                StudentResponseDTO studentResponse = ConvertToStudentResponseDTO(student);
                studentResponseList.Add(studentResponse);
            }

            return studentResponseList;
        }

        public static List<StudentResponseDTO>? GetStudents()
        {
            if (Student.GetAllStudents(
                out List<StudentDTO> students))
            {
                return ConvertStudentDTOToStudentResponseDTOList(students);
            }
            return null;
        }

        public static StudentService? Find(long id)
        {
            if (Student.GetStudentById(
                id,
                out StudentDTO? student) && student is not null)
            {
                return new StudentService(student);

            }
            else
            {
                return null;
            }

        }

        public static StudentResponseDTO? FindSTO(long id)
        {
            if (Student.GetStudentById(
                id,
                out StudentDTO? student) && student is not null)
            {
                StudentResponseDTO response = ConvertToStudentResponseDTO(student);
                response.numberofcallsIntiracte =
                    ServiceMatch_Interactions.CountAllPartnerMatchedByStudentId(id);
                response.Numberofhours =
                    response.numberofcallsIntiracte * 7m;
                return response;
            }
            return null;
        }


        public static StudentResponseDTO? FindSTO(string email)
        {
            if (Student.GetStudentByEmail(
                email,
                out StudentDTO? student) && student is not null)
            {
                StudentResponseDTO response = ConvertToStudentResponseDTO(student);
                response.numberofcallsIntiracte =
                    ServiceMatch_Interactions.CountAllPartnerMatchedByStudentId(student.Id);
                response.Numberofhours =
                    response.numberofcallsIntiracte * 7m;
                return response;
            }
            return null;
        }

        private static DateTime ValidateDateOfBirth(DateTime dateOfBirth)
        {
            dateOfBirth = dateOfBirth.Date;
            DateTime today = DateTime.UtcNow.Date;

            if (dateOfBirth > today)
                throw new ArgumentException("Date of birth cannot be in the future.");

            int age = today.Year - dateOfBirth.Year;

            if (dateOfBirth.Date > today.AddYears(-age))
                age--;

            if (age <= 14)
                throw new ArgumentException(
                    "Student must be older than 14 years old.");

            return dateOfBirth;
        }

        private static string ValidatePhoneNumber(string phone, string? countryName)
        {
            var phoneUtil = PhoneNumberUtil.GetInstance();

            phone = phone.Trim();
            string? regionCode = null;
            if (!phone.StartsWith('+'))
            {
                if (string.IsNullOrWhiteSpace(countryName))
                    throw new ArgumentException("A nationality is required to validate a local phone number.");

                string country = countryName.Trim();
                regionCode = country.Equals("Turkey", StringComparison.OrdinalIgnoreCase)
                    ? "TR"
                    : CultureInfo.GetCultures(CultureTypes.SpecificCultures)
                        .Select(culture => new RegionInfo(culture.Name))
                        .FirstOrDefault(region => region.EnglishName.Equals(country, StringComparison.OrdinalIgnoreCase))
                        ?.TwoLetterISORegionName;

                if (regionCode == null)
                    throw new ArgumentException("The selected nationality could not be matched to a phone region.");
            }

            try
            {
                var number = phoneUtil.Parse(phone, regionCode);

                if (!phoneUtil.IsValidNumber(number))
                    throw new ArgumentException("Invalid phone number.");

                if (regionCode != null && !phoneUtil.IsValidNumberForRegion(number, regionCode))
                    throw new ArgumentException(
                        "Phone number does not belong to the selected country.");

                return phoneUtil.Format(number, PhoneNumberFormat.E164);
            }
            catch (NumberParseException)
            {
                throw new ArgumentException("Invalid phone number format.");
            }
        }

        private void ApplyUpdate(StudentUpdateDTO student)
        {
            ArgumentNullException.ThrowIfNull(student);

            if (student.JoinDate.HasValue)
            {
                JoinDate = student.JoinDate.Value;
            }
            if (student.Interest.HasValue)
            {
                interst = student.Interest.Value;
            }
            if (student.PathToProfileImage is not null)
            {
                PathToProfileImage = student.PathToProfileImage;
            }
            if (student.PreferredTopicsToDiscuss is not null)
            {
                PreferredTopicsToDiscuss = student.PreferredTopicsToDiscuss;
            }
            if (Persone == null)
            {
                throw new InvalidOperationException("Student person data is missing.");
            }
            if (student.FirstName.Length < 3 || student.FirstName.Length > 30)
            {
                throw new ArgumentException("First name must be between 3 and 50 characters.");
            }
            Persone.FirstName = student.FirstName ?? Persone.FirstName;
            if (student.LastName.Length < 3 || student.LastName.Length > 30)
            {
                throw new ArgumentException("Last name must be between 3 and 30 characters.");
            }
            
            Persone.LastName = student.LastName ?? Persone.LastName;
            string? nationality = student.Nationality?.Trim();
            if (nationality != null &&
                !string.Equals(nationality, Persone.Nationality?.Name, StringComparison.OrdinalIgnoreCase))
            {
                if (!Nationality.GetNationalityByName(nationality, out NationalityDTO? selectedNationality) ||
                    selectedNationality == null)
                {
                    throw new ArgumentException("The selected nationality does not exist.");
                }

                Persone.Nationality = selectedNationality;
            }

            if (student.PhoneNumber is string phoneNumber && phoneNumber != Persone.PhoneNumber)
            {
                Persone.PhoneNumber = ValidatePhoneNumber(phoneNumber, Persone.Nationality?.Name);
            }

            if (Persone.Native_Language != null)
            {
                Persone.Native_Language.Name = student.NativeLanguage ?? Persone.Native_Language.Name;
            }
            if (student.DateOfBirth is DateTime dateOfBirth && dateOfBirth.Date != Persone.DateOfBirth.Date)
            {
                Persone.DateOfBirth = ValidateDateOfBirth(dateOfBirth);
            }

            if (!string.IsNullOrWhiteSpace(student.LevelTargetLanguage) ||
                !string.IsNullOrWhiteSpace(student.TargetLanguage))
            {
                string levelName = student.LevelTargetLanguage
                    ?? InfoTargetLanguage?.Level?.LevelName
                    ?? throw new InvalidOperationException("Level target language is required.");
                string targetLanguageName = student.TargetLanguage
                    ?? InfoTargetLanguage?.Language?.Name
                    ?? throw new InvalidOperationException("Target language is required.");

                if (!LevelLanguage.GetLevelLanguageByName(levelName, out LevelLanguageDTO? level))
                {
                    throw new InvalidOperationException($"Level language {levelName} does not exist.");
                }

                if (!Language.GetLanguageByName(targetLanguageName, out LanguageDTO? targetLanguage))
                {
                    throw new InvalidOperationException($"Target language {targetLanguageName} does not exist.");
                }

                InfoTargetLanguage = new InfoTargetLanguageDTO(
                    InfoTargetLanguage?.Id
                        ?? throw new InvalidOperationException("Student target language data is missing."),
                    level,
                    targetLanguage);
            }
        }

        private bool _UpdateStudent(StudentUpdateDTO student)
        {
            ApplyUpdate(student);
            if (Student.UpdateStudent(new StudentDTO(
                    this.Id ?? 0L,
                    this.JoinDate,
                    this.Persone,
                    this.interst,
                    this.PathToProfileImage,
                    this.InfoTargetLanguage,
                    this.PreferredTopicsToDiscuss)))
            {
                return true;
            }

            return false;
        }

        public static bool Delete(long id)
        {
            if (!Student.IsExistingStudent(id))
            {
                return false;
            }
            return Student.DeleteStudentById(id);
        }

        public bool Save(StudentUpdateDTO student) => _UpdateStudent(student);
    }
}
