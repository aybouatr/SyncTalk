namespace AuthService.Busniss.DTOs
{
    public class GoogleLoginResponse
    {
        public bool IsNewUser { get; set; }
        public bool RequiresAccountLink { get; set; }
        public string Email { get; set; }
        public string? Name { get; set; }
        public string? AccessToken { get; set; }
        public string? RefreshToken { get; set; }

        public GoogleLoginResponse(bool isNewUser, bool requiresAccountLink, string email,
            string? name, string? accessToken = null, string? refreshToken = null)
        {
            IsNewUser = isNewUser;
            RequiresAccountLink = requiresAccountLink;
            Email = email;
            Name = name;
            AccessToken = accessToken;
            RefreshToken = refreshToken;
        }
    }
}
