namespace AuthService.Busniss.DTOs
{
    public class RegistrationResponse
    {
        public long Id { get; set; }
        public long ProfileId { get; set; }

        public RegistrationResponse(long id, long profileId)
        {
            Id = id;
            ProfileId = profileId;
        }
    }
}
