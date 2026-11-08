namespace DataAccesLayer
{
    public class InterestsDTO
    {
        public long? Id { get; set; }
        public string? Name { get; set; }
        public long ValueToExtractInterests { get; set; }
        public string? Description { get; set; }
        public string? Icon { get; set; }

        public InterestsDTO(long id, long valueToExtractInterests, string? name,
            string? description, string? icon)
        {
            Id = id;
            ValueToExtractInterests = valueToExtractInterests;
            Name = name;
            Description = description;
            Icon = icon;
        }
    }
}