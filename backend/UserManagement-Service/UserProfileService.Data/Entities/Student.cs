
using System;
using System.Collections.Generic;
using System.Security.Cryptography;
using System.Text;
using Npgsql;
using DataAccessLayerSetting;
using Microsoft.Extensions.Logging;

namespace DataAccesLayer
{
    public class Student
    {
        public static long? FindProfileIdByAccount(long authStudentId)
        {
            using var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString);
            connection.Open();
            using var command = new NpgsqlCommand(
                "SELECT id FROM student WHERE auth_student_id = @accountId;", connection);
            command.Parameters.AddWithValue("accountId", authStudentId);
            var result = command.ExecuteScalar();
            return result is null or DBNull ? null : Convert.ToInt64(result);
        }

        public static bool IsProfileEmailInUse(string email)
        {
            using var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString);
            connection.Open();
            using var command = new NpgsqlCommand(
                "SELECT EXISTS (SELECT 1 FROM person WHERE lower(trim(email)) = @email);", connection);

            command.Parameters.AddWithValue("email", email);

            return command.ExecuteScalar() is true;
        }

        private static StudentDTO MapStudent(NpgsqlDataReader reader)
        {
                            // Student
                            long studentId = reader.GetInt64(
                                reader.GetOrdinal("student_id"));

                            DateTime joinDate = reader.GetDateTime(
                                reader.GetOrdinal("join_date"));

                            long interest = reader.GetInt64(
                                reader.GetOrdinal("interest"));

                            // Person
                            long personId = reader.GetInt64(
                                reader.GetOrdinal("person_id"));

                            string firstName = reader.GetString(
                                reader.GetOrdinal("FirstName"));

                            string lastName = reader.GetString(
                                reader.GetOrdinal("Last Name"));

                            DateTime birthday = reader.GetDateTime(
                                reader.GetOrdinal("birthday"));
                            // pathOfImageProfile

                            string pathOfImageProfile = reader.IsDBNull(
                                reader.GetOrdinal("pathOfImageProfile"))
                                ? string.Empty
                                : reader.GetString(reader.GetOrdinal("pathOfImageProfile"));

                            string? preferredTopicsToDiscuss = reader.IsDBNull(
                                reader.GetOrdinal("preferredtopicstodiscuss"))
                                ? null
                                : reader.GetString(reader.GetOrdinal("preferredtopicstodiscuss"));

                            long nativeLanguageId = reader.GetInt64(
                                reader.GetOrdinal("native_language"));

                            string? email = reader.IsDBNull(
                                reader.GetOrdinal("email"))
                                ? null
                                : reader.GetString(reader.GetOrdinal("email"));

                            string? phoneNumber = reader.IsDBNull(
                                reader.GetOrdinal("phone_number"))
                                ? null
                                : reader.GetString(reader.GetOrdinal("phone_number"));

                            if (email == null || phoneNumber == null)
                            {
                                throw new InvalidOperationException(
                                    $"Student {studentId} has a null email or phone number.");
                            }

                            long nationalityId = reader.GetInt64(
                                reader.GetOrdinal("fr_nationality"));

                            // InfoTargetLanguage
                            long infoTargetLanguageId = reader.GetInt64(
                                reader.GetOrdinal("info_target_language_id"));

                            // Language
                            long languageId = reader.GetInt64(
                                reader.GetOrdinal("language_id"));

                            string languageName = reader.GetString(
                                reader.GetOrdinal("language"));

                            // Level
                            long levelId = reader.GetInt64(
                                reader.GetOrdinal("level_id"));

                            string levelName = reader.GetString(
                                reader.GetOrdinal("lavel_Name"));

                            // Build DTOs
                            LanguageDTO language = new LanguageDTO(
                                languageId,
                                languageName,
                                reader.GetString(reader.GetOrdinal("flag")));

                            LevelLanguageDTO level = new LevelLanguageDTO(
                                levelId,
                                levelName);

                            InfoTargetLanguageDTO infoTargetLanguage =
                                new InfoTargetLanguageDTO(
                                    infoTargetLanguageId,
                                    level,
                                    language);

                            NationalityDTO nationality = Nationality.GetNationalityById(nationalityId, out NationalityDTO? nationalityResult) && nationalityResult != null
                                ? nationalityResult
                                : throw new InvalidOperationException($"Nationality with ID {nationalityId} not found.");


                            LanguageDTO nativeLanguage = Language.GetLanguageById(nativeLanguageId, out var nativeResult)
                                && nativeResult is not null ? nativeResult
                                : throw new InvalidOperationException($"Native language with ID {nativeLanguageId} not found.");
                            PersonDTO person = new PersonDTO(
                                personId,
                                firstName,
                                lastName,
                                nativeLanguage,
                                email,
                                birthday,
                                nationality,
                                phoneNumber
                                );

                            StudentDTO student = new StudentDTO(
                                studentId,
                                joinDate,
                                person,
                                interest,
                                pathOfImageProfile,
                                infoTargetLanguage,
                                preferredTopicsToDiscuss)
                            {
                                AuthStudentId = reader.IsDBNull(reader.GetOrdinal("auth_student_id"))
                                    ? null : reader.GetInt64(reader.GetOrdinal("auth_student_id"))
                            };

            return student;
        }

        public static bool BelongsToAccount(long studentId, long authStudentId)
        {
            using var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString);

            connection.Open();

            using var command = new NpgsqlCommand(
                "SELECT EXISTS (SELECT 1 FROM student WHERE id = @id AND auth_student_id = @accountId);", connection);

            command.Parameters.AddWithValue("id", studentId);
            command.Parameters.AddWithValue("accountId", authStudentId);

            return command.ExecuteScalar() is true;
        }

        public static bool GetStudentById(long id, out StudentDTO? student)
        {
            student = null;

            using (var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
            {
                connection.Open();

                string query = @"
                SELECT
                    s.id AS student_id,
                    s.auth_student_id,
                    s.join_date,
                    s.interest,
                    s.""pathOfImageProfile"",
                    s.preferredtopicstodiscuss,

                    p.id AS person_id,
                    p.""FirstName"",
                    p.""Last Name"",
                    p.birthday,
                    p.native_language,
                    p.email,
                    p.phone_number,
                    p.fr_nationality,

                    itl.id AS info_target_language_id,

                    l.id AS language_id,
                    l.language,
                    l.flag,

                    lv.id AS level_id,
                    lv.""lavel_Name""

                FROM student s

                JOIN person p
                    ON s.""FK_person"" = p.id

                JOIN ""info_Target_languge"" itl
                    ON s.""FK_info_Target_languge"" = itl.id

                JOIN languages l
                    ON itl.""FK_Languge"" = l.id

                JOIN lavel_languge lv
                    ON itl.""FK_lavel_languge"" = lv.id

                WHERE s.id = @id;
            ";

                using (var command = new NpgsqlCommand(query, connection))
                {
                    command.Parameters.AddWithValue("@id", id);
                    using (var reader = command.ExecuteReader())
                    {
                        if (reader.Read())
                        {
                            student = MapStudent(reader);
                        }
                    }
                }
            }

            return student != null;
        }

    public static bool GetAllStudents(out List<StudentDTO> students)
    {
        students = new List<StudentDTO>();
    
        using (var connection = new NpgsqlConnection(
            SettingDataAccessConnectionString.ConnectionString))
        {
            connection.Open();
    
            string query = @"
                SELECT
                    s.id AS student_id,
                    s.auth_student_id,
                    s.join_date,
                    s.interest,
                    s.""pathOfImageProfile"",
                    s.preferredtopicstodiscuss,
    
                    p.id AS person_id,
                    p.""FirstName"",
                    p.""Last Name"",
                    p.birthday,
                    p.native_language,
                    p.email,
                    p.phone_number,
                    p.fr_nationality,
    
                    itl.id AS info_target_language_id,
    
                    l.id AS language_id,
                    l.language,
                    l.flag,
    
                    lv.id AS level_id,
                    lv.""lavel_Name""
    
                FROM student s
    
                JOIN person p
                    ON s.""FK_person"" = p.id
    
                JOIN ""info_Target_languge"" itl
                    ON s.""FK_info_Target_languge"" = itl.id
    
                JOIN languages l
                    ON itl.""FK_Languge"" = l.id
    
                JOIN lavel_languge lv
                    ON itl.""FK_lavel_languge"" = lv.id
    
                ORDER BY s.id;
            ";
    
            using (var command = new NpgsqlCommand(query, connection))
            using (var reader = command.ExecuteReader())
            {
                while (reader.Read())
                {
                    StudentDTO student = MapStudent(reader);
                    students.Add(student);
                }
            }
        }
    
        return students.Count > 0;
    }

        public static bool IsExistingStudent(long id)
        {
            using (var connection = new NpgsqlConnection(
                SettingDataAccessConnectionString.ConnectionString))
            {
                connection.Open();

                string query = @"
                    SELECT EXISTS(
                        SELECT 1
                        FROM student
                        WHERE id = @id
                    );
                ";

                using (var command = new NpgsqlCommand(
                    query,
                    connection))
                {
                    command.Parameters.AddWithValue("@id", id);

                    return Convert.ToBoolean(
                        command.ExecuteScalar());
                }
            }
        }

        public static bool IsExistingStudent(string? Email)
        {
            using (var connection = new NpgsqlConnection(
                SettingDataAccessConnectionString.ConnectionString))
            {
                connection.Open();

                string query = @"
                    SELECT EXISTS(
                        SELECT 1
                        FROM person 
                        WHERE email = @email
                    );
                ";

                using (var command = new NpgsqlCommand(
                    query,
                    connection))
                {
                    command.Parameters.AddWithValue("@email", Email ?? (object)DBNull.Value);

                    return Convert.ToBoolean(
                        command.ExecuteScalar());
                }
            }
        }

        public static bool IsExistingStudent(string? FirstName, string? email)
        {
            using (var connection = new NpgsqlConnection(
                SettingDataAccessConnectionString.ConnectionString))
            {
                connection.Open();

                string query = @"
                    SELECT EXISTS(
                        SELECT 1
                        FROM student s
                        JOIN person p ON s.""FK_person"" = p.id
                        WHERE p.""FirstName"" = @FirstName AND p.email = @Email
                    );
                ";

                using (var command = new NpgsqlCommand(
                    query,
                    connection))
                {
                    command.Parameters.AddWithValue(
                        "@FirstName",
                        FirstName ?? (object)DBNull.Value);
                    command.Parameters.AddWithValue(
                        "@Email",
                        email ?? (object)DBNull.Value);

                    return Convert.ToBoolean(
                        command.ExecuteScalar());
                }
            }
        }

        public static long? AddNewStudent(StudentDTO student)
        {

            using (var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
            {
                connection.Open();

                using (var transaction = connection.BeginTransaction())
                {
                    try
                    {


                        using (var emailLock = new NpgsqlCommand("SELECT pg_advisory_xact_lock(hashtextextended(@email, 0));", connection, transaction))
                        {
                            emailLock.Parameters.AddWithValue("email", student.Person?.Email.Trim().ToLowerInvariant()
                                ?? throw new InvalidOperationException("Person email cannot be null."));
                            emailLock.ExecuteNonQuery();
                        }

                        using (var emailCheck = new NpgsqlCommand(
                            "SELECT EXISTS (SELECT 1 FROM person WHERE lower(trim(email)) = @email);", connection, transaction))
                        {
                            emailCheck.Parameters.AddWithValue("email", student.Person!.Email.Trim().ToLowerInvariant());
                            if (emailCheck.ExecuteScalar() is true)
                                throw new ProfileEmailConflictException();
                        }

                        Language.GetLanguageByName(student.Person?.Native_Language?.Name, out LanguageDTO? nativeLanguage);
                        if (nativeLanguage == null)
                        {
                            throw new InvalidOperationException($"Native language {student.Person?.Native_Language?.Name} does not exist.");
                        }
                        student.Person!.Native_Language = nativeLanguage;

                        Nationality.GetNationalityByName(
                            student.Person.Nationality?.Name ?? string.Empty,
                            out NationalityDTO? nationality);
                        if (nationality == null)
                        {
                            throw new InvalidOperationException($"Nationality {student.Person.Nationality?.Name} does not exist.");
                        }
                        student.Person.Nationality = nationality;

                        LevelLanguage.GetLevelLanguageByName(student.infoTargetLanguage?.Level?.LevelName, out LevelLanguageDTO? levelLanguage);
                        if (levelLanguage == null)
                        {
                            throw new InvalidOperationException($"Level language {student.infoTargetLanguage?.Level?.LevelName} does not exist.");
                        }

                        InfoTargetLanguageDTO infoTargetLanguageDTO = new InfoTargetLanguageDTO(
                            0,
                            levelLanguage,
                            student.infoTargetLanguage?.Language ?? throw new InvalidOperationException("Language cannot be null."));

                        long id = InfoTargetLanguage.AddNewInfoTargetLanguage(infoTargetLanguageDTO, transaction, connection);
                        if (id <= 0)
                        {
                            throw new InvalidOperationException("Failed to add new info target language.");
                        }
                        infoTargetLanguageDTO.Id = id;
                        long infoTargetLanguageId = id;

                        // Add the person and get the generated ID
                        long personID = Person.AddNewPerson(student.Person ?? throw new InvalidOperationException("Person cannot be null."), transaction, connection)
                            ?? throw new InvalidOperationException("Failed to add new person.");
                        if (personID <= 0)
                        {
                            throw new InvalidOperationException("Failed to add new person.");
                        }
                        // id join_date FK_person interest pathOfImageProfile FK_info_Target_languge
                        string query = @"
                                INSERT INTO student
                                (
                                    auth_student_id,
                                    join_date,
                                    interest,
                                    ""pathOfImageProfile"",
                                    preferredtopicstodiscuss,
                                    ""FK_person"",
                                    ""FK_info_Target_languge""
                                )
                                VALUES
                                (
                                    @authStudentId,
                                    @joinDate,
                                    @interest,
                                    @pathOfImageProfile,
                                    @preferredTopicsToDiscuss,
                                    @personId,
                                    @targetLanguageId
                                )
                                RETURNING id;
                            ";

                        using (var command = new NpgsqlCommand(query, connection, transaction))
                        {
                            command.Parameters.AddWithValue("@authStudentId", student.AuthStudentId
                                ?? throw new InvalidOperationException("An authenticated account is required."));
                            command.Parameters.AddWithValue(
                                "@joinDate",
                                student.JoinDate);

                            command.Parameters.AddWithValue(
                                "@personId",
                                personID);

                            command.Parameters.AddWithValue(
                                "@interest",
                                student.Interest);

                            command.Parameters.AddWithValue(
                               "@pathOfImageProfile",
                               student.PathToProfileImage);

                            command.Parameters.AddWithValue(
                               "@preferredTopicsToDiscuss",
                                (object?)student.PreferredTopicsToDiscuss ?? DBNull.Value);

                            command.Parameters.AddWithValue(
                                "@targetLanguageId",
                                infoTargetLanguageId);


                            object? scalar = command.ExecuteScalar();

                            long? studentId =
                                scalar is null || scalar == DBNull.Value
                                    ? null
                                    : Convert.ToInt64(scalar);

                            transaction.Commit();

                            return studentId;
                        }
                    }
                    catch (ProfileEmailConflictException)
                    {
                        transaction.Rollback();
                        throw;
                    }
                    catch (Exception ex)
                    {
                        transaction.Rollback();

                        string logDirectory = Path.Combine(AppContext.BaseDirectory, "Logs");
                        Directory.CreateDirectory(logDirectory);

                        string logFile = Path.Combine(logDirectory, "er     rors.txt");

                        File.AppendAllText(
                            logFile,
                            $"[{DateTime.Now:yyyy-MM-dd HH:mm:ss}] " +
                            $"DATA ERROR: {ex}\n" +
                            "----------------------------------------\n     ");

                        throw;
                    }
                }
            }
        }

        public static bool UpdateStudent(StudentDTO student)
        {
            using (var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
            {
                connection.Open();

                using (var transaction = connection.BeginTransaction())
                {
                    try
                    {

                        bool resu = Person.UpdatePerson(student.Person ?? throw new InvalidOperationException("Person cannot be null."), transaction, connection);
                        if (!resu)
                        {
                            throw new InvalidOperationException("Failed to update person.");
                        }
                        // InfoTargetLanguageDTO infoTargetLanguage,NpgsqlTransaction transaction,NpgsqlConnection connection
                        bool result = InfoTargetLanguage.UpdateInfoTargetLanguage(student.infoTargetLanguage ?? throw new InvalidOperationException("Info target language cannot be null."), transaction, connection);
                        if (!result)
                        {
                            throw new InvalidOperationException("Failed to update info target language.");
                        }

                        string query = @"
                            UPDATE student
                            SET
                                join_date = @joinDate,
                                interest = @interest,
                                ""pathOfImageProfile"" = @pathOfImageProfile,
                                preferredtopicstodiscuss = @preferredTopicsToDiscuss,
                                ""FK_person"" = @personId,
                                ""FK_info_Target_languge"" = @targetLanguageId
                            WHERE id = @id;
                        ";

                        using (var command = new NpgsqlCommand(query, connection, transaction))
                        {
                            command.Parameters.AddWithValue("@id", student.Id);
                            command.Parameters.AddWithValue("@joinDate", student.JoinDate);
                            command.Parameters.AddWithValue("@interest", student.Interest);
                            command.Parameters.AddWithValue("@targetLanguageId", student.infoTargetLanguage?.Id ?? throw new InvalidOperationException("Target language cannot be null."));
                            command.Parameters.AddWithValue("@personId", student.Person?.id ?? throw new InvalidOperationException("Person cannot be null."));
                            command.Parameters.AddWithValue("@pathOfImageProfile", student.PathToProfileImage ?? (object)DBNull.Value);
                            command.Parameters.AddWithValue("@preferredTopicsToDiscuss", (object?)student.PreferredTopicsToDiscuss ?? DBNull.Value);

                            int rowsAffected = command.ExecuteNonQuery();

                            transaction.Commit();

                            return rowsAffected > 0;
                        }
                    }
                    catch (Exception ex)
                    {
                        transaction.Rollback();
                        string logDirectory = Path.Combine(AppContext.BaseDirectory, "Logs");
                        Directory.CreateDirectory(logDirectory);

                        string logFile = Path.Combine(logDirectory, "errors.txt");

                        File.AppendAllText(
                             logFile,
                             $"[{DateTime.Now:yyyy-MM-dd HH:mm:ss}] " +
                             $"DATA ERROR: {ex}\n" +
                             "----------------------------------------\n");
                        return false;
                    }
                }
            }


        }

        public static bool GetStudentByEmail(string? email, out StudentDTO? student)
        {
            student = null;

            using (var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
            {
                connection.Open();

                string query = @"
                SELECT
                    s.id AS student_id,
                    s.auth_student_id,
                    s.join_date,
                    s.interest,
                    s.""pathOfImageProfile"",
                    s.preferredtopicstodiscuss,

                    p.id AS person_id,
                    p.""FirstName"",
                    p.""Last Name"",
                    p.birthday,
                    p.native_language,
                    p.email,
                    p.phone_number,
                    p.fr_nationality,

                    itl.id AS info_target_language_id,

                    l.id AS language_id,
                    l.language,
                    l.flag,

                    lv.id AS level_id,
                    lv.""lavel_Name""

                FROM student s

                JOIN person p
                    ON s.""FK_person"" = p.id

                JOIN ""info_Target_languge"" itl
                    ON s.""FK_info_Target_languge"" = itl.id

                JOIN languages l
                    ON itl.""FK_Languge"" = l.id

                JOIN lavel_languge lv
                    ON itl.""FK_lavel_languge"" = lv.id

                WHERE p.email = @email;
            ";

                using (var command = new NpgsqlCommand(query, connection))
                {
                    command.Parameters.AddWithValue(
                        "@email",
                        (object?)email ?? DBNull.Value);

                    using (var reader = command.ExecuteReader())
                    {
                        if (reader.Read())
                        {
                            // Student
                            long studentId = reader.GetInt64(
                                reader.GetOrdinal("student_id"));

                            DateTime joinDate = reader.GetDateTime(
                                reader.GetOrdinal("join_date"));

                            long interest = reader.GetInt64(
                                reader.GetOrdinal("interest"));

                            // Person
                            long personId = reader.GetInt64(
                                reader.GetOrdinal("person_id"));

                            string firstName = reader.GetString(
                                reader.GetOrdinal("FirstName"));

                            string lastName = reader.GetString(
                                reader.GetOrdinal("Last Name"));

                            DateTime birthday = reader.GetDateTime(
                                reader.GetOrdinal("birthday"));
                            // pathOfImageProfile

                            string pathOfImageProfile = reader.IsDBNull(
                                reader.GetOrdinal("pathOfImageProfile"))
                                ? string.Empty
                                : reader.GetString(reader.GetOrdinal("pathOfImageProfile"));

                            string? preferredTopicsToDiscuss = reader.IsDBNull(
                                reader.GetOrdinal("preferredtopicstodiscuss"))
                                ? null
                                : reader.GetString(reader.GetOrdinal("preferredtopicstodiscuss"));

                            long nativeLanguageId = reader.GetInt64(
                                reader.GetOrdinal("native_language"));



                            string? phoneNumber = reader.IsDBNull(
                                reader.GetOrdinal("phone_number"))
                                ? null
                                : reader.GetString(reader.GetOrdinal("phone_number"));

                            if (email == null || phoneNumber == null)
                            {
                                throw new InvalidOperationException(
                                    $"Student {studentId} has a null email or phone number.");
                            }

                            long nationalityId = reader.GetInt64(
                                reader.GetOrdinal("fr_nationality"));

                            // InfoTargetLanguage
                            long infoTargetLanguageId = reader.GetInt64(
                                reader.GetOrdinal("info_target_language_id"));

                            // Language
                            long languageId = reader.GetInt64(
                                reader.GetOrdinal("language_id"));

                            string languageName = reader.GetString(
                                reader.GetOrdinal("language"));

                            // Level
                            long levelId = reader.GetInt64(
                                reader.GetOrdinal("level_id"));

                            string levelName = reader.GetString(
                                reader.GetOrdinal("lavel_Name"));

                            // Build DTOs
                            LanguageDTO language = new LanguageDTO(
                                languageId,
                                languageName,
                                reader.GetString(reader.GetOrdinal("flag")));

                            LevelLanguageDTO level = new LevelLanguageDTO(
                                levelId,
                                levelName);

                            InfoTargetLanguageDTO infoTargetLanguage =
                                new InfoTargetLanguageDTO(
                                    infoTargetLanguageId,
                                    level,
                                    language);

                            NationalityDTO nationality = Nationality.GetNationalityById(nationalityId, out NationalityDTO? nationalityResult) && nationalityResult != null
                                ? nationalityResult
                                : throw new InvalidOperationException($"Nationality with ID {nationalityId} not found.");


                            LanguageDTO nativeLanguage = Language.GetLanguageById(nativeLanguageId, out var nativeResult)
                                && nativeResult is not null ? nativeResult
                                : throw new InvalidOperationException($"Native language with ID {nativeLanguageId} not found.");
                            PersonDTO person = new PersonDTO(
                                personId,
                                firstName,
                                lastName,
                                nativeLanguage,
                                email,
                                birthday,
                                nationality,
                                phoneNumber
                                );

                            student = new StudentDTO(
                                studentId,
                                joinDate,
                                person,
                                interest,
                                pathOfImageProfile,
                                infoTargetLanguage,
                                preferredTopicsToDiscuss)
                            {
                                AuthStudentId = reader.IsDBNull(reader.GetOrdinal("auth_student_id"))
                                    ? null : reader.GetInt64(reader.GetOrdinal("auth_student_id"))
                            };

                            return true;
                        }
                    }
                }
            }
            return false;

        }

        public static bool DeleteStudentById(long id)
        {
            using (var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
            {
                connection.Open();

                using (var transaction = connection.BeginTransaction())
                {
                    try
                    {
                        GetStudentById(id, out StudentDTO? student);
                        if (student == null)
                        {
                            transaction.Rollback();
                            return false;
                        }
                        string deleteStudentQuery = @"
                        DELETE FROM student
                        WHERE id = @id;
                    ";

                        using (var command = new NpgsqlCommand(deleteStudentQuery, connection, transaction))
                        {
                            command.Parameters.AddWithValue("@id", id);
                            int rowsAffected = command.ExecuteNonQuery();

                            if (rowsAffected == 0)
                            {
                                transaction.Rollback();
                                return false;
                            }
                        }
                        long infoTargetLanguageId = student.infoTargetLanguage?.Id ?? throw new InvalidOperationException("Info target language cannot be null.");
                        if (!InfoTargetLanguage.DeleteInfoTargetLanguageById(infoTargetLanguageId, transaction, connection))
                        {
                            transaction.Rollback();
                            return false;
                        }
                        long personId = student.Person?.id ?? throw new InvalidOperationException("Person cannot be null.");
                        if (!Person.DeletePersonById(personId, transaction, connection))
                        {
                            transaction.Rollback();
                            return false;
                        }




                        transaction.Commit();
                        return true;
                    }
                    catch  //(Exception ex)
                    {
                        transaction.Rollback();
                        // Con(ex);
                        return false;

                    }
                }
            }
        }









    }
}

