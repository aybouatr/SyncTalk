namespace AuthService.Busniss.Settings
{
    // Program.cs reads the existing appsettings/environment values once at startup.
    public static class AuthSettings
    {
        public static string Issuer = string.Empty;
        public static string Audience = string.Empty;
        public static string PrivateKeyPath = string.Empty;
        public static string KeyId = string.Empty;
        public static string ProfileServiceBaseUrl = string.Empty;
        public static string GoogleClientId = string.Empty;
        public static int AccessTokenMinutes;
        public static int RefreshTokenDays;
    }
}
