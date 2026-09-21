using System;
using System.Collections.Generic;
using Npgsql;
using DataAccessLayerSetting;

namespace DataAccesLayer
{
    public class AI_Suggestion_SubjectDTO
    {
        public long Id { get; set; }
        public string? SubjectName { get; set; }
        public MatchInteractionsDTO? MatchInteraction { get; set; }
        public DateTime? InteractionDate { get; set; } 

        public AI_Suggestion_SubjectDTO(long id, string? subjectName, DateTime? interactionDate, MatchInteractionsDTO matchInteractions)
        {
            Id = id;
            SubjectName = subjectName;
            InteractionDate = interactionDate;
            MatchInteraction = matchInteractions;
        }
    }

    public class AI_Suggestion_Subject
    {
        public static bool Add_AI_Suggestion_SubjectDTO(ref AI_Suggestion_SubjectDTO? aiSuggestionSubject)
        {
            if (aiSuggestionSubject == null)
            {
                return false;
            }

            try
            {
                using (var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
                {
                    connection.Open();

                    string query = @"
                        INSERT INTO public.ai_suggestion_subject (
                            suggested_subject,
                            interactiondate,
                            fr_match_interactions
                        )
                        VALUES (
                            @subjectName,
                            @interactionDate,
                            @matchInteractionId
                        )
                        RETURNING id;
                    ";

                    using (var command = new NpgsqlCommand(query, connection))
                    {
                        command.Parameters.AddWithValue("@subjectName", aiSuggestionSubject.SubjectName ?? (object)DBNull.Value);
                        command.Parameters.AddWithValue("@interactionDate", aiSuggestionSubject.InteractionDate ?? (object)DBNull.Value);
                        command.Parameters.AddWithValue("@matchInteractionId", aiSuggestionSubject.MatchInteraction?.Id ?? (object)DBNull.Value);

                        object? result = command.ExecuteScalar();

                        if (result != null && long.TryParse(result.ToString(), out long newId))
                        {
                            aiSuggestionSubject.Id = newId;
                            return true;
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error adding AI_Suggestion_SubjectDTO: {ex.Message}");
            }

            return false;
        }

        public static bool Update_AI_Suggestion_SubjectDTO(AI_Suggestion_SubjectDTO aiSuggestionSubject)
        {
            try
            {
                using (var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
                {
                    connection.Open();

                    string query = @"
                        UPDATE public.ai_suggestion_subject
                        SET
                            suggested_subject = @subjectName,
                            interactiondate = @interactionDate,
                            fr_match_interactions = @matchInteractionId
                        WHERE id = @id;
                    ";

                    using (var command = new NpgsqlCommand(query, connection))
                    {
                        command.Parameters.AddWithValue("@id", aiSuggestionSubject.Id);
                        command.Parameters.AddWithValue("@subjectName", aiSuggestionSubject.SubjectName ?? (object)DBNull.Value);
                        command.Parameters.AddWithValue("@interactionDate", aiSuggestionSubject.InteractionDate ?? (object)DBNull.Value);
                        command.Parameters.AddWithValue("@matchInteractionId", aiSuggestionSubject.MatchInteraction?.Id ?? (object)DBNull.Value);

                        int rowsAffected = command.ExecuteNonQuery();

                        return rowsAffected > 0;
                    }
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error updating AI_Suggestion_SubjectDTO: {ex.Message}");
            }

            return false;
        }

        public static bool Delete_AI_Suggestion_SubjectDTO(long id)
        {
            try
            {
                using (var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
                {
                    connection.Open();

                    string query = @"
                        DELETE FROM public.ai_suggestion_subject
                        WHERE id = @id;
                    ";

                    using (var command = new NpgsqlCommand(query, connection))
                    {
                        command.Parameters.AddWithValue("@id", id);

                        int rowsAffected = command.ExecuteNonQuery();

                        return rowsAffected > 0;
                    }
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error deleting AI_Suggestion_SubjectDTO: {ex.Message}");
            }

            return false;
        }

        public static bool Get_AI_Suggestion_SubjectDTO_MatchInteractions_Id(long matchInteractionsId, out List<AI_Suggestion_SubjectDTO>? aiSuggestionSubjects)
        {
            aiSuggestionSubjects = new List<AI_Suggestion_SubjectDTO>();

            try
            {
                using (var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
                {
                    connection.Open();

                    if (!MatchInteractions.GetMatchInteractionsById(matchInteractionsId, out MatchInteractionsDTO? matchInteraction) || matchInteraction == null)
                    {
                        Console.WriteLine($"Match interaction with ID {matchInteractionsId} not found.");
                        return false;
                    }

                    string query = @"
                        SELECT id, suggested_subject, interactiondate
                        FROM public.ai_suggestion_subject
                        WHERE fr_match_interactions = @id;
                    ";

                    using (var command = new NpgsqlCommand(query, connection))
                    {
                        command.Parameters.AddWithValue("@id", matchInteractionsId);

                        using (var reader = command.ExecuteReader())
                        {
                            while (reader.Read())
                            {
                                long id = reader.GetInt64(reader.GetOrdinal("id"));

                                string? subjectName = reader.IsDBNull(reader.GetOrdinal("suggested_subject"))
                                    ? null
                                    : reader.GetString(reader.GetOrdinal("suggested_subject"));

                                DateTime? interactionDate = reader.IsDBNull(reader.GetOrdinal("interactiondate"))
                                    ? null
                                    : reader.GetDateTime(reader.GetOrdinal("interactiondate"));

                                AI_Suggestion_SubjectDTO aiSuggestionSubject = new AI_Suggestion_SubjectDTO(id, subjectName, interactionDate, matchInteraction);

                                aiSuggestionSubjects.Add(aiSuggestionSubject);
                            }
                        }
                    }
                }

                return true;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error retrieving AI_Suggestion_SubjectDTO by Match Interaction ID: {ex.Message}");
            }

            return false;
        }
    

    }
}