namespace DataAccesLayer
{
    public class LanguageDTO
    {
        public long? Id { get; set; }
        public string? Name { get; set; }
        public string Flag { get; set; }

        public LanguageDTO(long id, string? name, string flag)
        {
            Id = id;
            Name = name;
            Flag = flag;
        }
    }
}
