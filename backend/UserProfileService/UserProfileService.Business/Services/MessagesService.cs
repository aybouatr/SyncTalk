using DataAccesLayer;
using System;
using System.Collections.Generic;



namespace BusinessLogicLayer
{

    public class Messages
    {



        public long Id { get; set; }
        public long SenderId { get; set; }
        public long ConversationId { get; set; }
        public string Message { get; set; }

        public Messages(MessagesDTO? messagesDTO)
        {
            if (messagesDTO == null)
            {
                throw new ArgumentNullException(nameof(messagesDTO));
            }

            Id = messagesDTO.Id;
            SenderId = messagesDTO.SenderId;
            ConversationId = messagesDTO.ConversationId;
            Message = messagesDTO.Message;
        }

        static public bool AddMessage(long fr_sender, long fr_conversation, string message)
        {
            return DataAccesLayer.Messages.AddMessage(fr_sender, fr_conversation, message);
        }
    }




}