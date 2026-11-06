namespace AuthService.Data.DTOs
{
    public class ValdidCodeVerificationDTOs
    {
        public string VerivecationCode { get; set; } = string.Empty;
        public string PassWord { get; set; } = string.Empty;

        public string Email { get; set; } = string.Empty;

        public ValdidCodeVerificationDTOs()
        {
        }

        public ValdidCodeVerificationDTOs(string VerivecationCode,string PassWord,string Email)
        {
            this.VerivecationCode = VerivecationCode;
            this.PassWord = PassWord;
            this.Email = Email;
        }

       
    }
}
