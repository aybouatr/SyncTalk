namespace AuthService.Busniss.Services
{
    public class GoogleAuthenticationException : Exception
    {
        public int StatusCode { get; }

        public GoogleAuthenticationException(int statusCode, string message) : base(message)
        {
            StatusCode = statusCode;
        }
    }
}
