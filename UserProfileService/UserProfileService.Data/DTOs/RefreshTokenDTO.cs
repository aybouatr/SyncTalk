using System;

namespace DataAccesLayer
{
    public class RefreshTokenDTO
    {
        public long Id { get; set; }
        public long StudentId { get; set; }
        public string? Token_Hash { get; set; }
        public DateTime ExpiresAt { get; set; }
        public DateTime? RevokedAt { get; set; }
        public DateTime CreatedAt { get; set; }

        public RefreshTokenDTO(long id, long studentId, string? token, DateTime expiresAt, DateTime? revokedAt)
        {
            Id = id;
            StudentId = studentId;
            Token_Hash = token;
            ExpiresAt = expiresAt;
            RevokedAt = revokedAt;
            CreatedAt = DateTime.UtcNow;
        }
    }
}