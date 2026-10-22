using System;
using Npgsql;
using DataAccessLayerSetting;

namespace DataAccesLayer
{

    public class FeedbackForStudent
    {
        public static bool GetFeedbackByStudentId(int studentId, out FeedbackDTO? feedback)
        {
            feedback = null;

            using (NpgsqlConnection connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
            {
                connection.Open();

                string query = @"
                    SELECT content
                    FROM public.feedbackforstudent
                    WHERE student_id = @student_id;
                ";

                using (NpgsqlCommand command = new NpgsqlCommand(query, connection))
                {
                    command.Parameters.AddWithValue("@student_id", studentId);

                    using (NpgsqlDataReader reader = command.ExecuteReader())
                    {
                        if (reader.Read())
                        {
                            int contentColumn = reader.GetOrdinal("content");
                            string? content = null;

                            if (!reader.IsDBNull(contentColumn))
                            {
                                content = reader.GetString(contentColumn);
                            }

                            feedback = new FeedbackDTO(content);
                            return true;
                        }
                    }
                }
            }

            return false;
        }

        public static bool SaveFeedback(int studentId, string content)
        {
            try
            {
                using (var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
                {
                    connection.Open();

                    string query = @"
                        INSERT INTO public.feedbackforstudent (student_id, content)
                        VALUES (@student_id, @content)
                        ON CONFLICT (student_id)
                        DO UPDATE SET content = EXCLUDED.content;
                    ";

                    using (var command = new NpgsqlCommand(query, connection))
                    {
                        command.Parameters.AddWithValue("@student_id", studentId);
                        command.Parameters.AddWithValue("@content", content);

                        int rowsAffected = command.ExecuteNonQuery();

                        return rowsAffected > 0;
                    }
                }
            }
            catch (Exception ex)
            {
                Console.Error.WriteLine($"Error saving feedback: {ex.Message}");
                return false;
            }
        }
    }

}
