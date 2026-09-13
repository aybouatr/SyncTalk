using System;
using System.Collections.Generic;
using Npgsql;
using DataAccessLayerSetting;

namespace DataAccesLayer
{
    public class MessagesDTO
    {
        public long Id { get; set; }
        public long SenderId { get; set; }
        public long ConversationId { get; set; }
        public string Message { get; set; } 

        public MessagesDTO(long id, long senderId, long conversationId, string message)
        {
            Id = id;
            SenderId = senderId;
            ConversationId = conversationId;
            Message = message;
        }
    }

    public class Messages
    {

        public static bool AddMessage(long fr_sender, long fr_conversation, string message)
        {
            try
            {
                using (var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
                {
                    connection.Open();

                    string query = @"
                        INSERT INTO public.messages
                        (
                            fr_sender,
                            fr_conversation,
                            message
                        )
                        VALUES
                        (
                            @fr_sender,
                            @fr_conversation,
                            @message
                        );
                    ";

                    using (var command = new NpgsqlCommand(query, connection))
                    {
                        command.Parameters.AddWithValue("@fr_sender", fr_sender);
                        command.Parameters.AddWithValue("@fr_conversation", fr_conversation);
                        command.Parameters.AddWithValue("@message", message);

                        int rowsAffected = command.ExecuteNonQuery();

                        return rowsAffected > 0;
                    }
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error adding message: {ex.Message}");
                return false;
            }
        }

        public static bool GetMessageById(long id, out MessagesDTO? message)
        {
            message = null;

            try
            {
                using (var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
                {
                    connection.Open();

                    string query = @"
                        SELECT
                            id,
                            fr_sender,
                            fr_conversation,
                            message
                        FROM public.messages
                        WHERE id = @id;
                    ";

                    using (var command = new NpgsqlCommand(query, connection))
                    {
                        command.Parameters.AddWithValue("@id", id);

                        using (var reader = command.ExecuteReader())
                        {
                            if (reader.Read())
                            {
                                long messageId = reader.GetInt64(0);
                                long senderId = reader.GetInt64(1);
                                long conversationId = reader.GetInt64(2);
                                string messageText = reader.GetString(3);

                                message = new MessagesDTO(messageId, senderId, conversationId, messageText);

                                return true;
                            }
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error retrieving message: {ex.Message}");
            }

            return false;
        }

        public static bool GetAllMessagesByConversation(long fr_conversation, out List<MessagesDTO> messagesList)
        {
            messagesList = new List<MessagesDTO>();

            try
            {
                using (var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
                {
                    connection.Open();

                    string query = @"
                        SELECT
                            id,
                            fr_sender,
                            fr_conversation,
                            message
                        FROM public.messages
                        WHERE fr_conversation = @frConversation
                        ORDER BY id;
                    ";

                    using (var command = new NpgsqlCommand(query, connection))
                    {
                        command.Parameters.AddWithValue("@frConversation", fr_conversation);

                        using (var reader = command.ExecuteReader())
                        {
                            while (reader.Read())
                            {
                                long messageId = reader.GetInt64(0);
                                long senderId = reader.GetInt64(1);
                                long conversationId = reader.GetInt64(2);
                                string messageText = reader.GetString(3);

                                MessagesDTO message = new MessagesDTO(messageId, senderId, conversationId, messageText);

                                messagesList.Add(message);
                            }
                        }
                    }
                }

                return true;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error retrieving conversation messages: {ex.Message}");
                return false;
            }
        }

        public static bool GetAllMessagesBySender(long fr_sender, out List<MessagesDTO> messagesList)
        {
            messagesList = new List<MessagesDTO>();

            try
            {
                using (var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
                {
                    connection.Open();

                    string query = @"
                        SELECT
                            id,
                            fr_sender,
                            fr_conversation,
                            message
                        FROM public.messages
                        WHERE fr_sender = @frSender
                        ORDER BY id;
                    ";

                    using (var command = new NpgsqlCommand(query, connection))
                    {
                        command.Parameters.AddWithValue("@frSender", fr_sender);

                        using (var reader = command.ExecuteReader())
                        {
                            while (reader.Read())
                            {
                                long messageId = reader.GetInt64(0);
                                long senderId = reader.GetInt64(1);
                                long conversationId = reader.GetInt64(2);
                                string messageText = reader.GetString(3);

                                MessagesDTO message = new MessagesDTO(messageId, senderId, conversationId, messageText);

                                messagesList.Add(message);
                            }
                        }
                    }
                }

                return true;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error retrieving sender messages: {ex.Message}");
                return false;
            }
        }

        public static bool UpdateMessage(long id, string message)
        {
            try
            {
                using (var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
                {
                    connection.Open();

                    string query = @"
                        UPDATE public.messages
                        SET message = @message
                        WHERE id = @id;
                    ";

                    using (var command = new NpgsqlCommand(query, connection))
                    {
                        command.Parameters.AddWithValue("@id", id);
                        command.Parameters.AddWithValue("@message", message);

                        int rowsAffected = command.ExecuteNonQuery();

                        return rowsAffected > 0;
                    }
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error updating message: {ex.Message}");
                return false;
            }
        }

        public static bool DeleteMessage(long id)
        {
            try
            {
                using (var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
                {
                    connection.Open();

                    string query = @"
                        DELETE FROM public.messages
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
                Console.WriteLine($"Error deleting message: {ex.Message}");
                return false;
            }
        }
    
    }
}

