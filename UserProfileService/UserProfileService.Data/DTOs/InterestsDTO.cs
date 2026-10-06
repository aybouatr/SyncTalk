namespace DataAccesLayer
{
    public class InterestsDTO
    {
        public long? Id { get; set; }
        public string? Name { get; set; }
        public long ValueToExtractInterests { get; set; }

        public InterestsDTO(long id, long valueToExtractInterests, string? name)
        {
            Id = id;
            ValueToExtractInterests = valueToExtractInterests;
            Name = name;
        }
    }
}