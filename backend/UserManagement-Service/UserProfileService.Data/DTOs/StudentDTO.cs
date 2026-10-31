using System;

namespace DataAccesLayer
{
    public class StudentDTO
    {
        public long Id { get; set; }
        public DateTime JoinDate { get; set; }
        public PersonDTO? Person { get; set; }
        public long Interest { get; set; }
        public long? AuthStudentId { get; set; }
        public string PathToProfileImage { get; set; } = string.Empty;
        public string? PreferredTopicsToDiscuss { get; set; }
        public InfoTargetLanguageDTO? infoTargetLanguage { get; set; }

        public StudentDTO(long id, DateTime joinDate, PersonDTO? person, long interest, string pathToProfileImage, InfoTargetLanguageDTO? infoTargetLanguage, string? preferredTopicsToDiscuss = null)
        {
            Id = id;
            JoinDate = joinDate;
            Interest = interest;
            PathToProfileImage = pathToProfileImage;
            PreferredTopicsToDiscuss = preferredTopicsToDiscuss;
            this.infoTargetLanguage = infoTargetLanguage;
            Person = person;
        }
    }
}