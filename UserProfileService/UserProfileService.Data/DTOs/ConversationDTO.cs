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
}