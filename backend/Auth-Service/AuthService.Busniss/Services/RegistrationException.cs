namespace AuthService.Busniss.Services
{
    public class RegistrationException : Exception
    {
        public int StatusCode { get; }

        public RegistrationException(int statusCode, string message, Exception? innerException = null)
            : base(message, innerException)
        {
            StatusCode = statusCode;
        }
    }
}
