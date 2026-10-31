namespace AuthService.Data.DTOs
{
    public class RefreshTokenDTO
    {
        public long Id { get; set; }
        public string TokenHash { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime ExpiresAt { get; set; }
        public DateTime? RevokedAt { get; set; }

        public RefreshTokenDTO(long id, string tokenHash, DateTime createdAt, DateTime expiresAt, DateTime? revokedAt)
        {
            Id = id;
            TokenHash = tokenHash;
            CreatedAt = createdAt;
            ExpiresAt = expiresAt;
            RevokedAt = revokedAt;
        }
    }
}
