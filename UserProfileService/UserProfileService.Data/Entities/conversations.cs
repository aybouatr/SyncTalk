
using System;
using System.Collections.Generic;
using Npgsql;
using DataAccessLayerSetting;

namespace DataAccesLayer
{
    public class ConversationDTO
    {
        public long Id { get; set; }
        public long Student1Id { get; set; }
        public long Student2Id { get; set; }

        public ConversationDTO(long id, long student1Id, long student2Id)
        {
            Id = id;
            Student1Id = student1Id;
            Student2Id = student2Id;
        }
    }

    public class Conversations
    {
        public static bool AddConversation(long fr_student1, long fr_student2)
        {
            try
            {
                using (var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
                {
                    connection.Open();

                    string query = @"
                        INSERT INTO public.conversations (fr_student1, fr_student2)
                        VALUES (@fr_student1, @fr_student2);
                    ";

                    using (var command = new NpgsqlCommand(query, connection))
                    {
                        command.Parameters.AddWithValue("@fr_student1", fr_student1);
                        command.Parameters.AddWithValue("@fr_student2", fr_student2);

                        int rowsAffected = command.ExecuteNonQuery();

                        return rowsAffected > 0;
                    }
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error adding conversation: {ex.Message}");
                return false;
            }
        }

        public static bool GetConversationById(long id, out ConversationDTO? conversation)
        {
            conversation = null;

            try
            {
                using (var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
                {
                    connection.Open();

                    string query = @"
                        SELECT id, fr_student1, fr_student2
                        FROM public.conversations
                        WHERE id = @id;
                    ";

                    using (var command = new NpgsqlCommand(query, connection))
                    {
                        command.Parameters.AddWithValue("@id", id);

                        using (var reader = command.ExecuteReader())
                        {
                            if (reader.Read())
                            {
                                long conversationId = reader.GetInt64(0);
                                long student1Id = reader.GetInt64(1);
                                long student2Id = reader.GetInt64(2);

                                conversation = new ConversationDTO(conversationId, student1Id, student2Id);

                                return true;
                            }
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error retrieving conversation: {ex.Message}");
            }

            return false;
        }

        public static bool GetAllConversations(long studentId, out List<ConversationDTO> conversationsList)
        {
            conversationsList = new List<ConversationDTO>();

            try
            {
                using (var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
                {
                    connection.Open();

                    string query = @"
                        SELECT id, fr_student1, fr_student2
                        FROM public.conversations
                        WHERE fr_student1 = @studentId
                           OR fr_student2 = @studentId;
                    ";

                    using (var command = new NpgsqlCommand(query, connection))
                    {
                        command.Parameters.AddWithValue("@studentId", studentId);

                        using (var reader = command.ExecuteReader())
                        {
                            while (reader.Read())
                            {
                                long conversationId = reader.GetInt64(0);
                                long student1Id = reader.GetInt64(1);
                                long student2Id = reader.GetInt64(2);

                                ConversationDTO conversation = new ConversationDTO(conversationId, student1Id, student2Id);

                                conversationsList.Add(conversation);
                            }
                        }
                    }
                }

                return true;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error retrieving conversations: {ex.Message}");
                return false;
            }
        }

        public static bool DeleteConversation(long id)
        {
            try
            {
                using (var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
                {
                    connection.Open();

                    string query = @"
                        DELETE FROM public.conversations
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
                Console.WriteLine($"Error deleting conversation: {ex.Message}");
                return false;
            }
        }

        public static bool IsExistingConversation(long student1Id, long student2Id)
        {
            try
            {
                using (var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
                {
                    connection.Open();

                    string query = @"
                        SELECT COUNT(*)
                        FROM public.conversations
                        WHERE (fr_student1 = @student1Id AND fr_student2 = @student2Id)
                           OR (fr_student1 = @student2Id AND fr_student2 = @student1Id);
                    ";

                    using (var command = new NpgsqlCommand(query, connection))
                    {
                        command.Parameters.AddWithValue("@student1Id", student1Id);
                        command.Parameters.AddWithValue("@student2Id", student2Id);

                        long count = Convert.ToInt64(command.ExecuteScalar());

                        return count > 0;
                    }
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error checking conversation: {ex.Message}");
                return false;
            }
        }
    }
}

