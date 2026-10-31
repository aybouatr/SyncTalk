using System;
using Npgsql;
using System.Data;
using DataAccessLayerSetting;

namespace DataAccesLayer
{
    public class Language 
    {
        public static bool GetLanguageById(long id, out LanguageDTO? language)
        {
            language = null;

            using (var connection = new Npgsql.NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
            {
                connection.Open();

                string query = @"
                                    SELECT *
                                    FROM ""languages""
                                    WHERE id = @id;
                                ";

                using (var command = new Npgsql.NpgsqlCommand(query, connection))
                {
                    command.Parameters.AddWithValue("@id", id);
                    // id name
                    using (var reader = command.ExecuteReader())
                    {
                        if (reader.Read())
                        {
                            long languageId = reader.GetInt64(
                                reader.GetOrdinal("id"));

                            string languageName = reader.GetString(
                                reader.GetOrdinal("language"));

                            string flag = reader.GetString(reader.GetOrdinal("flag"));

                            language = new LanguageDTO(
                                languageId,
                                languageName,
                                flag);

                            return true;
                        }
                    }
                }
            }

            return false;
        }

        public static bool GetLanguageByName(string? name, out LanguageDTO? language)
        {
            language = null;

            using (var connection = new Npgsql.NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
            {
                connection.Open();

                string query = @"
                                    SELECT *
                                    FROM ""languages""
                                    WHERE language = @name;
                                ";

                using (var command = new Npgsql.NpgsqlCommand(query, connection))
                {
                    command.Parameters.AddWithValue("@name", name ?? (object)DBNull.Value);
                    // id name
                    using (var reader = command.ExecuteReader())
                    {
                        if (reader.Read())
                        {
                            long languageId = reader.GetInt64(
                                reader.GetOrdinal("id"));

                            string languageName = reader.GetString(
                                reader.GetOrdinal("language"));

                            string flag = reader.GetString(reader.GetOrdinal("flag"));

                            language = new LanguageDTO(
                                languageId,
                                languageName,
                                flag);

                            return true;
                        }
                    }
                }
            }

            return false;
        }

        public static bool GetAllLanguages(out List<LanguageDTO> languages)
        {
            languages = new List<LanguageDTO>();

            using (var connection = new Npgsql.NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
            {
                connection.Open();

                string query = @"
                                    SELECT *
                                    FROM ""languages"";
                                ";

                using (var command = new Npgsql.NpgsqlCommand(query, connection))
                {
                    // id name
                    using (var reader = command.ExecuteReader())
                    {
                        while (reader.Read())
                        {
                            long languageId = reader.GetInt64(
                                reader.GetOrdinal("id"));

                            string languageName = reader.GetString(
                                reader.GetOrdinal("language"));

                            string flag = reader.GetString(reader.GetOrdinal("flag"));

                            LanguageDTO language = new LanguageDTO(
                                languageId,
                                languageName,
                                flag);

                            languages.Add(language);
                        }
                    }
                }
            }

            return languages.Count > 0;
        }

        public static long AddNewLanguage(string name, string flag)
        {
            using (var connection = new Npgsql.NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
            {
                connection.Open();

                string query = @"
                            INSERT INTO ""languages"" (""language"", ""flag"")
                            VALUES (@name, @flag)
                            RETURNING id;
                        ";

                using (var command = new Npgsql.NpgsqlCommand(query, connection))
                {
                    try
                    {
                        command.Parameters.AddWithValue("@name", name);
                        command.Parameters.AddWithValue("@flag", flag);
                        long newId = Convert.ToInt64(command.ExecuteScalar());

                        return newId;
                    }
                    catch (Exception ex)
                    {
                        Console.WriteLine($"Error adding new language: {ex.Message}");
                        return -1; // Indicate failure
                    }
                }
            }
        }

        public static bool IsExistingLanguage(string name)
        {
            using (var connection = new Npgsql.NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
            {
                connection.Open();

                string query = @"
                                    SELECT COUNT(*)
                                    FROM ""languages""
                                    WHERE language = @name;
                                ";

                using (var command = new Npgsql.NpgsqlCommand(query, connection))
                {
                    command.Parameters.AddWithValue("@name", name ?? (object)DBNull.Value);
                    long count = Convert.ToInt64(command.ExecuteScalar());
                    return count > 0;
                }
            }
        }


    }

}
