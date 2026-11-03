using AuthService.Data.Database;
using AuthService.Data.DTOs;
using Npgsql;

namespace AuthService.Data.Entities
{
    public class AuthStudent
    {
        public static async Task<AuthStudentDTO?> FindByEmailAsync(string email, CancellationToken cancellationToken = default)
        {
            string sql = @"SELECT id, gmail, password_hash, fk_refresh_token, registration_completed, google_subject
                           FROM auth_student WHERE gmail = @email;";

            await using (NpgsqlConnection connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString ))
            {
                await connection.OpenAsync(cancellationToken);

                await using (NpgsqlCommand command = new NpgsqlCommand(sql, connection))
                {
                    command.Parameters.AddWithValue("email", email);

                    await using (NpgsqlDataReader reader = await command.ExecuteReaderAsync(cancellationToken))
                    {
                        if (!await reader.ReadAsync(cancellationToken))
                        {
                            return null;
                        }

                        long? refreshTokenId = null;
                        if (!reader.IsDBNull(3))
                        {
                            refreshTokenId = reader.GetInt64(3);
                        }

                        return new AuthStudentDTO(reader.GetInt64(0), reader.GetString(1), reader.GetString(2),
                            refreshTokenId, reader.GetBoolean(4), reader.IsDBNull(5) ? null : reader.GetString(5));
                    }
                }
            }
        }

        public static async Task<PendingRegistration> BeginRegistrationAsync(string email, string passwordHash,
            CancellationToken cancellationToken = default, string? googleSubject = null)
        {
            NpgsqlConnection connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString);
            NpgsqlTransaction? transaction = null;

            try
            {
                await connection.OpenAsync(cancellationToken);

                for (int attempt = 0; attempt < 3; attempt++)
                {
                    // Commit the pending identity before contacting the profile service.
                    // The returned operation owns the connection and transaction for retries.
                    string insertSql = @"INSERT INTO auth_student (gmail, password_hash, registration_completed, google_subject)
                                         VALUES (@email, @passwordHash, FALSE, @googleSubject) ON CONFLICT DO NOTHING;";

                    await using (NpgsqlCommand insert = new NpgsqlCommand(insertSql, connection))
                    {
                        insert.Parameters.AddWithValue("email", email);
                        insert.Parameters.AddWithValue("passwordHash", passwordHash);
                        insert.Parameters.AddWithValue("googleSubject", NpgsqlTypes.NpgsqlDbType.Varchar,
                            (object?)googleSubject ?? DBNull.Value);
                        await insert.ExecuteNonQueryAsync(cancellationToken);
                    }

                    transaction = await connection.BeginTransactionAsync(cancellationToken);

                    string selectSql = @"SELECT id, gmail, password_hash, fk_refresh_token, registration_completed, google_subject
                                         FROM auth_student WHERE gmail = @email OR google_subject = @googleSubject
                                         ORDER BY CASE WHEN google_subject = @googleSubject THEN 0 ELSE 1 END
                                         LIMIT 1 FOR UPDATE;";
                                         
                    AuthStudentDTO? student = null;

                    await using (NpgsqlCommand command = new NpgsqlCommand(selectSql, connection, transaction))
                    {
                        command.Parameters.AddWithValue("email", email);
                        command.Parameters.AddWithValue("googleSubject", NpgsqlTypes.NpgsqlDbType.Varchar,
                            (object?)googleSubject ?? DBNull.Value);

                        await using (NpgsqlDataReader reader = await command.ExecuteReaderAsync(cancellationToken))
                        {
                            if (await reader.ReadAsync(cancellationToken))
                            {
                                long? refreshTokenId = null;
                                if (!reader.IsDBNull(3))
                                {
                                    refreshTokenId = reader.GetInt64(3);
                                }

                                student = new AuthStudentDTO(reader.GetInt64(0), reader.GetString(1), reader.GetString(2),
                                    refreshTokenId, reader.GetBoolean(4), reader.IsDBNull(5) ? null : reader.GetString(5));
                            }
                        }
                    }

                    if (student != null)
                    {
                        return new PendingRegistration(student, connection, transaction);
                    }

                    // Retry if an administrative operation removed the account.
                    await transaction.DisposeAsync();
                    transaction = null;
                }

                throw new InvalidOperationException("Registration could not acquire an account record.");
            }
            catch
            {
                try
                {
                    if (transaction != null)
                    {
                        await transaction.DisposeAsync();
                    }
                }
                finally
                {
                    await connection.DisposeAsync();
                }

                throw;
            }
        }

        public static async Task<AuthStudentDTO?> FindByGoogleSubjectAsync(string googleSubject,
            CancellationToken cancellationToken = default)
        {
            string sql = @"SELECT id, gmail, password_hash, fk_refresh_token, registration_completed, google_subject
                           FROM auth_student WHERE google_subject = @googleSubject;";

            await using (NpgsqlConnection connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
            {
                await connection.OpenAsync(cancellationToken);
                await using (NpgsqlCommand command = new NpgsqlCommand(sql, connection))
                {
                    command.Parameters.AddWithValue("googleSubject", googleSubject);
                    await using (NpgsqlDataReader reader = await command.ExecuteReaderAsync(cancellationToken))
                    {
                        if (!await reader.ReadAsync(cancellationToken))
                        {
                            return null;
                        }

                        long? refreshTokenId = null;
                        if (!reader.IsDBNull(3))
                        {
                            refreshTokenId = reader.GetInt64(3);
                        }

                        return new AuthStudentDTO(reader.GetInt64(0), reader.GetString(1), reader.GetString(2),
                            refreshTokenId, reader.GetBoolean(4), reader.GetString(5));
                    }
                }
            }
        }

        public static async Task<bool> LinkGoogleAsync(long studentId, string email, string googleSubject,
            CancellationToken cancellationToken = default)
        {
            string sql = @"UPDATE auth_student SET google_subject = @googleSubject
                           WHERE id = @id AND gmail = @email AND registration_completed = TRUE
                           AND (google_subject IS NULL OR google_subject = @googleSubject);";

            await using (NpgsqlConnection connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
            {
                await connection.OpenAsync(cancellationToken);
                await using (NpgsqlCommand command = new NpgsqlCommand(sql, connection))
                {
                    command.Parameters.AddWithValue("id", studentId);
                    command.Parameters.AddWithValue("email", email);
                    command.Parameters.AddWithValue("googleSubject", googleSubject);
                    try
                    {
                        return await command.ExecuteNonQueryAsync(cancellationToken) == 1;
                    }
                    catch (PostgresException error) when (error.SqlState == PostgresErrorCodes.UniqueViolation)
                    {
                        return false;
                    }
                }
            }
        }

        public static async Task<bool> ChangePasswordAsync(long id, string oldHash, string newHash,
            CancellationToken cancellationToken = default)
        {
            await using (NpgsqlConnection connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
            {
                await connection.OpenAsync(cancellationToken);

                await using (NpgsqlTransaction transaction = await connection.BeginTransactionAsync(cancellationToken))
                {
                    // The account update locks concurrent login, refresh and logout.
                    string sql = @"UPDATE auth_student SET password_hash = @newHash
                                   WHERE id = @id AND password_hash = @oldHash RETURNING fk_refresh_token;";
                    object? tokenId;

                    await using (NpgsqlCommand command = new NpgsqlCommand(sql, connection, transaction))
                    {
                        command.Parameters.AddWithValue("id", id);
                        command.Parameters.AddWithValue("oldHash", oldHash);
                        command.Parameters.AddWithValue("newHash", newHash);
                        tokenId = await command.ExecuteScalarAsync(cancellationToken);
                    }

                    if (tokenId == null)
                    {
                        return false;
                    }

                    if (tokenId != DBNull.Value)
                    {
                        long refreshTokenId = (long)tokenId;
                        string revokeSql = "UPDATE refresh_token SET revoked_at = now() WHERE id = @id AND revoked_at IS NULL;";

                        await using (NpgsqlCommand revoke = new NpgsqlCommand(revokeSql, connection, transaction))
                        {
                            revoke.Parameters.AddWithValue("id", refreshTokenId);
                            await revoke.ExecuteNonQueryAsync(cancellationToken);
                        }
                    }

                    string clearSql = "UPDATE auth_student SET fk_refresh_token = NULL WHERE id = @id;";
                    await using (NpgsqlCommand clear = new NpgsqlCommand(clearSql, connection, transaction))
                    {
                        clear.Parameters.AddWithValue("id", id);
                        await clear.ExecuteNonQueryAsync(cancellationToken);
                    }

                    await transaction.CommitAsync(cancellationToken);
                    return true;
                }
            }
        }


         public static async Task<long?> GetIDStudentByEmailAsync(string email, CancellationToken cancellationToken = default)
        {
           string sql = @"SELECT s.""id""
               FROM ""student"" s
               JOIN ""person"" p ON s.""FK_person"" = p.""id""
               WHERE p.""email"" = @email;";

            string ConnectionString =
                    "Host=postgres;Port=5432;Database=userprofiledb;Username=postgres;Password=REDACTED_DB_PASSWORD";

            
            await using (NpgsqlConnection connection = new NpgsqlConnection(ConnectionString))
            {
                await connection.OpenAsync(cancellationToken);
                await using (NpgsqlCommand command = new NpgsqlCommand(sql, connection))
                {
                    command.Parameters.AddWithValue("email", email);
                    await using (NpgsqlDataReader reader = await command.ExecuteReaderAsync(cancellationToken))
                    {
                        if (!await reader.ReadAsync(cancellationToken))
                        {
                            return null;
                        }
                        return reader.GetInt64(0);
                    }
                }
            }
        }



    }
}
