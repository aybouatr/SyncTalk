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
}