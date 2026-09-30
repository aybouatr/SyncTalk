using System;
using System.Collections.Generic;
using System.Security.Cryptography;
using System.Text;
using Npgsql;
using DataAccessLayerSetting;
using Microsoft.Extensions.Logging;

namespace DataAccesLayer 
{
    // id student_id token_hash expires_at revoked_at created_at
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

    public class RefreshToken
    {
        public static RefreshTokenDTO? GetRfeshTokenByTokonHash(string? tokenHash)
        {
            using (var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
            {
                connection.Open();

                string query = "SELECT id, student_id, token_hash, expires_at, revoked_at FROM refresh_tokens WHERE token_hash = @tokenHash";

                using (var command = new NpgsqlCommand(query, connection))
                {
                    command.Parameters.AddWithValue("@tokenHash", tokenHash);

                    using (var reader = command.ExecuteReader())
                    {
                        if (reader.Read())
                        {
                            int id = reader.GetInt32(0);
                            int studentId = reader.GetInt32(1);
                            string token_Hash = reader.GetString(2);
                            DateTime expiresAt = reader.GetDateTime(3);
                            DateTime? revokedAt = reader.IsDBNull(4) ? (DateTime?)null : reader.GetDateTime(4);

                            return new RefreshTokenDTO(id, studentId, token_Hash, expiresAt, revokedAt);
                        }
                    }
                }

            }
            return null;
        }
        
        public static bool AddRfeshToken(RefreshTokenDTO refreshTokenDTO)
        {
            using (var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
            {
                connection.Open();

                string query = "INSERT INTO refresh_tokens (student_id, token_hash, expires_at, revoked_at) VALUES (@studentId, @tokenHash, @expiresAt, @revokedAt)";

                using (var command = new NpgsqlCommand(query, connection))
                {
                    command.Parameters.AddWithValue("@studentId", refreshTokenDTO.StudentId);
                    command.Parameters.AddWithValue("@tokenHash", refreshTokenDTO.Token_Hash);
                    command.Parameters.AddWithValue("@expiresAt", refreshTokenDTO.ExpiresAt);
                    command.Parameters.AddWithValue("@revokedAt", refreshTokenDTO.RevokedAt.HasValue ? (object)refreshTokenDTO.RevokedAt.Value : DBNull.  Value);

                    int rowsAffected = command.ExecuteNonQuery();
                    return rowsAffected > 0;
                }
            }
        }
    
        public static bool RevokeRefreshToken(string? tokenHash)
        {
            using (var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
            {
                connection.Open();

                string query = "UPDATE refresh_tokens SET revoked_at = @revokedAt WHERE token_hash = @tokenHash";

                using (var command = new NpgsqlCommand(query, connection))
                {
                    command.Parameters.AddWithValue("@revokedAt", DateTime.UtcNow);
                    command.Parameters.AddWithValue("@tokenHash", tokenHash);

                    int rowsAffected = command.ExecuteNonQuery();
                    return rowsAffected > 0;
                }
            }
        }

        public static bool DeleteRefreshToken(string? tokenHash)
        {
            using (var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
            {
                connection.Open();

                string query = "DELETE FROM refresh_tokens WHERE token_hash = @tokenHash";

                using (var command = new NpgsqlCommand(query, connection))
                {
                    command.Parameters.AddWithValue("@tokenHash", tokenHash);

                    int rowsAffected = command.ExecuteNonQuery();
                    return rowsAffected > 0;
                }
            }
        }

        public static bool UpdateRefreshTokenExpiration(string? tokenHash, DateTime newExpiration)
        {
            using (var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
            {
                connection.Open();

                string query = "UPDATE refresh_tokens SET expires_at = @newExpiration WHERE token_hash = @tokenHash";

                using (var command = new NpgsqlCommand(query, connection))
                {
                    command.Parameters.AddWithValue("@newExpiration", newExpiration);
                    command.Parameters.AddWithValue("@tokenHash", tokenHash);

                    int rowsAffected = command.ExecuteNonQuery();
                    return rowsAffected > 0;
                }
            }
        }

        public static List<RefreshTokenDTO> GetRefreshTokensByStudentId(long studentId)
        {
            using (var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
            {
                connection.Open();

                string query = "SELECT id, student_id, token_hash, expires_at, revoked_at FROM refresh_tokens WHERE student_id = @studentId";

                using (var command = new NpgsqlCommand(query, connection))
                {
                    command.Parameters.AddWithValue("@studentId", studentId);

                    using (var reader = command.ExecuteReader())
                    {
                        var refreshTokens = new List<RefreshTokenDTO>();

                        while (reader.Read())
                        {
                            int id = reader.GetInt32(0);
                            int studentIdFromDb = reader.GetInt32(1);
                            string token_Hash = reader.GetString(2);
                            DateTime expiresAt = reader.GetDateTime(3);
                            DateTime? revokedAt = reader.IsDBNull(4) ? (DateTime?)null : reader.GetDateTime(4);

                            refreshTokens.Add(new RefreshTokenDTO(id, studentIdFromDb, token_Hash, expiresAt, revokedAt));
                        }

                        return refreshTokens;
                    }
                }
            }
        }

    }

}