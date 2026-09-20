using System;
using System.Collections.Generic;
using DataAccesLayer;

class Program
{
    static void Main(string[] args)
    {
        Console.WriteLine("===== MESSAGES TESTS =====");

        long senderId = 1;
        long conversationId = 2;
        long messageId = 0;

        Console.WriteLine("\n--- AddMessage ---");

        bool added = Messages.AddMessage(
            senderId,
            conversationId,
            "Hello, this is a test message."
        );

        Console.WriteLine($"AddMessage result: {added}");

        if (!added)
        {
            Console.WriteLine("Failed to add message.");
            return;
        }

        Console.WriteLine("\n--- GetAllMessagesByConversation ---");

        if (Messages.GetAllMessagesByConversation(
            conversationId,
            out List<MessagesDTO> conversationMessages))
        {
            Console.WriteLine($"Found {conversationMessages.Count} message(s)");

            foreach (MessagesDTO message in conversationMessages)
            {
                Console.WriteLine(
                    $"Message ID: {message.Id}, " +
                    $"Sender: {message.SenderId}, " +
                    $"Conversation: {message.ConversationId}, " +
                    $"Message: {message.Message}"
                );
            }
        }
        else
        {
            Console.WriteLine("Failed to get conversation messages.");
        }

        Console.WriteLine("\n--- GetAllMessagesBySender ---");

        if (Messages.GetAllMessagesBySender(
            senderId,
            out List<MessagesDTO> senderMessages))
        {
            Console.WriteLine($"Found {senderMessages.Count} message(s)");

            foreach (MessagesDTO message in senderMessages)
            {
                Console.WriteLine(
                    $"Message ID: {message.Id}, " +
                    $"Sender: {message.SenderId}, " +
                    $"Conversation: {message.ConversationId}, " +
                    $"Message: {message.Message}"
                );
            }
        }
        else
        {
            Console.WriteLine("Failed to get sender messages.");
        }

        Console.WriteLine("\n--- GetMessageById ---");

        if (Messages.GetAllMessagesByConversation(
            conversationId,
            out List<MessagesDTO> messageList)
            && messageList.Count > 0)
        {
            messageId = messageList[messageList.Count - 1].Id;

            if (Messages.GetMessageById(
                messageId,
                out MessagesDTO? message))
            {
                Console.WriteLine(
                    $"Message ID: {message!.Id}, " +
                    $"Sender: {message.SenderId}, " +
                    $"Conversation: {message.ConversationId}, " +
                    $"Message: {message.Message}"
                );
            }
            else
            {
                Console.WriteLine("Message not found.");
            }

            Console.WriteLine("\n--- UpdateMessage ---");

            bool updated = Messages.UpdateMessage(
                messageId,
                "Updated test message."
            );

            Console.WriteLine($"UpdateMessage result: {updated}");

            if (updated &&
                Messages.GetMessageById(
                    messageId,
                    out MessagesDTO? updatedMessage))
            {
                Console.WriteLine(
                    $"Updated message: {updatedMessage!.Message}"
                );
            }

            Console.WriteLine("\n--- DeleteMessage ---");

            // bool deleted = Messages.DeleteMessage(messageId);

            // Console.WriteLine($"DeleteMessage result: {deleted}");

            // if (Messages.GetMessageById(
            //     messageId,
            //     out MessagesDTO? deletedMessage))
            // {
            //     Console.WriteLine("Message still exists.");
            // }
            // else
            // {
            //     Console.WriteLine("Message deleted successfully.");
            // }
        }
        else
        {
            Console.WriteLine("No message found for testing GetMessageById.");
        }

        Console.WriteLine("\n===== TESTS FINISHED =====");
    }
}

