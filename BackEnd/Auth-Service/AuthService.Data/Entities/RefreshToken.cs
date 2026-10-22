using AuthService.Data.Database;
using AuthService.Data.DTOs;
using Npgsql;

namespace AuthService.Data.Entities
{
    public class RefreshToken
    {
        public static async Task<RefreshTokenDTO?> FindCurrentAsync(long studentId, CancellationToken cancellationToken = default)
        {
            string sql = @"SELECT rt.id, rt.token_hash, rt.created_at, rt.expires_at, rt.revoked_at
                           FROM refresh_token rt
                           JOIN auth_student student ON student.fk_refresh_token = rt.id
                           WHERE student.id = @studentId;";

            await using (NpgsqlConnection connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
            {
                await connection.OpenAsync(cancellationToken);

                await using (NpgsqlCommand command = new NpgsqlCommand(sql, connection))
                {
                    command.Parameters.AddWithValue("studentId", studentId);

                    await using (NpgsqlDataReader reader = await command.ExecuteReaderAsync(cancellationToken))
                    {
                        if (!await reader.ReadAsync(cancellationToken))
                        {
                            return null;
                        }

                        DateTime? revokedAt = null;
                        if (!reader.IsDBNull(4))
                        {
                            revokedAt = reader.GetDateTime(4);
                        }

                        return new RefreshTokenDTO(reader.GetInt64(0), reader.GetString(1), reader.GetDateTime(2),
                            reader.GetDateTime(3), revokedAt);
                    }
                }
            }
        }

        public static async Task<bool> ReplaceAsync(long studentId, string passwordHash, string newTokenHash,
            DateTime expiresAt, string? expectedTokenHash = null, CancellationToken cancellationToken = default)
        {
            await using (NpgsqlConnection connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
            {
                await connection.OpenAsync(cancellationToken);

                await using (NpgsqlTransaction transaction = await connection.BeginTransactionAsync(cancellationToken))
                {
                    // The verified hash prevents a pending login from bypassing a password change.
                    string accountSql = @"SELECT fk_refresh_token FROM auth_student
                                          WHERE id = @studentId AND password_hash = @passwordHash FOR UPDATE;";
                    object? currentTokenId;

                    await using (NpgsqlCommand account = new NpgsqlCommand(accountSql, connection, transaction))
                    {
                        account.Parameters.AddWithValue("studentId", studentId);
                        account.Parameters.AddWithValue("passwordHash", passwordHash);
                        currentTokenId = await account.ExecuteScalarAsync(cancellationToken);
                    }

                    if (currentTokenId == null)
                    {
                        return false;
                    }

                    if (expectedTokenHash != null && currentTokenId == DBNull.Value)
                    {
                        return false;
                    }

                    if (currentTokenId != DBNull.Value)
                    {
                        long tokenId = (long)currentTokenId;
                        string revokeSql = "UPDATE refresh_token SET revoked_at = now() WHERE id = @id";
                        if (expectedTokenHash != null)
                        {
                            revokeSql += " AND token_hash = @expectedHash AND revoked_at IS NULL AND expires_at > now()";
                        }

                        await using (NpgsqlCommand revoke = new NpgsqlCommand(revokeSql, connection, transaction))
                        {
                            revoke.Parameters.AddWithValue("id", tokenId);
                            if (expectedTokenHash != null)
                            {
                                revoke.Parameters.AddWithValue("expectedHash", expectedTokenHash);
                            }

                            int affected = await revoke.ExecuteNonQueryAsync(cancellationToken);
                            if (expectedTokenHash != null && affected != 1)
                            {
                                return false;
                            }
                        }
                    }

                    string insertSql = @"INSERT INTO refresh_token (token_hash, expires_at)
                                         VALUES (@hash, @expiresAt) RETURNING id;";
                    long newId;

                    await using (NpgsqlCommand insert = new NpgsqlCommand(insertSql, connection, transaction))
                    {
                        insert.Parameters.AddWithValue("hash", newTokenHash);
                        insert.Parameters.AddWithValue("expiresAt", expiresAt);
                        object? insertedId = await insert.ExecuteScalarAsync(cancellationToken);
                        if (insertedId == null || insertedId == DBNull.Value)
                        {
                            throw new InvalidOperationException("The refresh token could not be created.");
                        }

                        newId = (long)insertedId;
                    }

                    string linkSql = "UPDATE auth_student SET fk_refresh_token = @tokenId WHERE id = @studentId;";
                    await using (NpgsqlCommand link = new NpgsqlCommand(linkSql, connection, transaction))
                    {
                        link.Parameters.AddWithValue("tokenId", newId);
                        link.Parameters.AddWithValue("studentId", studentId);
                        await link.ExecuteNonQueryAsync(cancellationToken);
                    }

                    await transaction.CommitAsync(cancellationToken);
                    return true;
                }
            }
        }

        public static async Task<bool> RevokeAsync(long studentId, string tokenHash, CancellationToken cancellationToken = default)
        {
            await using (NpgsqlConnection connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
            {
                await connection.OpenAsync(cancellationToken);

                await using (NpgsqlTransaction transaction = await connection.BeginTransactionAsync(cancellationToken))
                {
                    string accountSql = "SELECT fk_refresh_token FROM auth_student WHERE id = @id FOR UPDATE;";
                    object? currentTokenId;

                    await using (NpgsqlCommand account = new NpgsqlCommand(accountSql, connection, transaction))
                    {
                        account.Parameters.AddWithValue("id", studentId);
                        currentTokenId = await account.ExecuteScalarAsync(cancellationToken);
                    }

                    if (currentTokenId == null || currentTokenId == DBNull.Value)
                    {
                        return false;
                    }

                    long tokenId = (long)currentTokenId;
                    string revokeSql = @"UPDATE refresh_token SET revoked_at = now()
                                         WHERE id = @id AND token_hash = @hash AND revoked_at IS NULL AND expires_at > now();";

                    await using (NpgsqlCommand revoke = new NpgsqlCommand(revokeSql, connection, transaction))
                    {
                        revoke.Parameters.AddWithValue("id", tokenId);
                        revoke.Parameters.AddWithValue("hash", tokenHash);
                        int affected = await revoke.ExecuteNonQueryAsync(cancellationToken);

                        if (affected != 1)
                        {
                            return false;
                        }
                    }

                    string clearSql = "UPDATE auth_student SET fk_refresh_token = NULL WHERE id = @id;";
                    await using (NpgsqlCommand clear = new NpgsqlCommand(clearSql, connection, transaction))
                    {
                        clear.Parameters.AddWithValue("id", studentId);
                        await clear.ExecuteNonQueryAsync(cancellationToken);
                    }

                    await transaction.CommitAsync(cancellationToken);
                    return true;
                }
            }
        }
    }
}
