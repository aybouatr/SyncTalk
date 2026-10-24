namespace AuthService.Data.DTOs
{
    public class AuthStudentDTO
    {
        public long Id { get; set; }
        public string Gmail { get; set; }
        public string PasswordHash { get; set; }
        public long? RefreshTokenId { get; set; }
        public bool RegistrationCompleted { get; set; }
        public string? GoogleSubject { get; set; }

        public AuthStudentDTO(long id, string gmail, string passwordHash, long? refreshTokenId,
            bool registrationCompleted, string? googleSubject = null)
        {
            Id = id;
            Gmail = gmail;
            PasswordHash = passwordHash;
            RefreshTokenId = refreshTokenId;
            RegistrationCompleted = registrationCompleted;
            GoogleSubject = googleSubject;
        }
    }
}
