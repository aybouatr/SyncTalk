using System;

namespace DataAccesLayer
{
    public class PersonDTO
    {
        public long id { get; set; }
        public string FirstName { get; set; }
        public string LastName { get; set; }
        public string Email { get; set; }
        public DateTime DateOfBirth { get; set; }
        public LanguageDTO? Native_Language { get; set; }
        public string PhoneNumber { get; set; }
        public NationalityDTO? Nationality { get; set; }

        public PersonDTO(long person_id, string firstName, string lastName, LanguageDTO nativeLanguage, string email, DateTime dateOfBirth, NationalityDTO nationality, string phoneNumber)
        {
            if (nativeLanguage == null)
            {
                throw new ArgumentNullException(nameof(nativeLanguage), "Native language cannot be null.");
            }

            if (nationality == null)
            {
                throw new ArgumentNullException(nameof(nationality), "Nationality cannot be null.");
            }

            id = person_id;
            FirstName = firstName;
            LastName = lastName;
            Native_Language = nativeLanguage;
            Email = email;
            DateOfBirth = dateOfBirth;
            Nationality = nationality;
            PhoneNumber = phoneNumber;
        }
    }
}