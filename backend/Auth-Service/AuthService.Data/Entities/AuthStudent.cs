using System.Transactions;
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



    // auth_student_id BIGINT NOT NULL,

    // codeVerify TEXT NOT NULL,

    // expires_at TIMESTAMPTZ NOT NULL,

    // used BOOLEAN NOT NULL DEFAULT FALSE
        public static async Task<bool> StoreVerificationCodeAsync(long authStudentId, string codeHash, DateTime expiresAt,
            CancellationToken cancellationToken = default)
        {
            await using (NpgsqlConnection connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
            {
                await connection.OpenAsync(cancellationToken);
                await using (NpgsqlTransaction transaction = await connection.BeginTransactionAsync(cancellationToken))
                {
                    const string deleteSql = @"DELETE FROM password_reset_codes
                                               WHERE auth_student_id = @authStudentId;";
                    await using (NpgsqlCommand delete = new NpgsqlCommand(deleteSql, connection, transaction))
                    {
                        delete.Parameters.AddWithValue("authStudentId", authStudentId);
                        await delete.ExecuteNonQueryAsync(cancellationToken);
                    }

                    const string insertSql = @"INSERT INTO password_reset_codes (auth_student_id, codeVerify, expires_at, used)
                                               VALUES (@authStudentId, @codeHash, @expiresAt, FALSE);";
                    await using (NpgsqlCommand insert = new NpgsqlCommand(insertSql, connection, transaction))
                    {
                        insert.Parameters.AddWithValue("authStudentId", authStudentId);
                        insert.Parameters.AddWithValue("codeHash", codeHash);
                        insert.Parameters.AddWithValue("expiresAt", expiresAt);
                        await insert.ExecuteNonQueryAsync(cancellationToken);
                    }

                    await transaction.CommitAsync(cancellationToken);
                    return true;
                }
            }
        }

        public static async Task<bool> VerifyCodeChangePassWordAsync(ValdidCodeVerificationDTOs? verification,
            string newPasswordHash, CancellationToken cancellationToken = default)
        {
            if (verification is null)
            {
                return false;
            }

            await using (NpgsqlConnection connection = new(SettingDataAccessConnectionString.ConnectionString))
            {
                await connection.OpenAsync(cancellationToken);
                await using (NpgsqlTransaction transaction = await connection.BeginTransactionAsync(cancellationToken))
                {
                    const string findSql = @"SELECT codes.id, student.id, student.fk_refresh_token
                                             FROM password_reset_codes codes
                                             JOIN auth_student student ON student.id = codes.auth_student_id
                                             WHERE student.gmail = @email
                                               AND student.registration_completed = TRUE
                                               AND codes.codeVerify = @codeHash
                                               AND codes.expires_at > now()
                                               AND codes.used = FALSE
                                             FOR UPDATE;";
                    long codeId;
                    long studentId;
                    object? refreshTokenId;

                    await using (NpgsqlCommand find = new NpgsqlCommand(findSql, connection, transaction))
                    {
                        find.Parameters.AddWithValue("email", verification.Email.Trim().ToLowerInvariant());
                        find.Parameters.AddWithValue("codeHash", verification.VerivecationCode);
                        await using NpgsqlDataReader reader = await find.ExecuteReaderAsync(cancellationToken);
                        if (!await reader.ReadAsync(cancellationToken))
                        {
                            return false;
                        }

                        codeId = reader.GetInt64(0);
                        studentId = reader.GetInt64(1);
                        refreshTokenId = reader.IsDBNull(2) ? null : reader.GetInt64(2);
                    }

                    const string updateSql = @"UPDATE auth_student
                                               SET password_hash = @passwordHash, fk_refresh_token = NULL
                                               WHERE id = @studentId;";
                    await using (NpgsqlCommand update = new NpgsqlCommand(updateSql, connection, transaction))
                    {
                        update.Parameters.AddWithValue("passwordHash", newPasswordHash);
                        update.Parameters.AddWithValue("studentId", studentId);
                        await update.ExecuteNonQueryAsync(cancellationToken);
                    }

                    if (refreshTokenId != null)
                    {
                        const string revokeSql = @"UPDATE refresh_token SET revoked_at = now()
                                                   WHERE id = @tokenId AND revoked_at IS NULL;";
                        await using NpgsqlCommand revoke = new NpgsqlCommand(revokeSql, connection, transaction);
                        revoke.Parameters.AddWithValue("tokenId", refreshTokenId);
                        await revoke.ExecuteNonQueryAsync(cancellationToken);
                    }

                    const string consumeSql = "UPDATE password_reset_codes SET used = TRUE WHERE id = @codeId;";
                    await using (NpgsqlCommand consume = new NpgsqlCommand(consumeSql, connection, transaction))
                    {
                        consume.Parameters.AddWithValue("codeId", codeId);
                        await consume.ExecuteNonQueryAsync(cancellationToken);
                    }

                    await transaction.CommitAsync(cancellationToken);
                    return true;
                }
            }
        }

    }
}
