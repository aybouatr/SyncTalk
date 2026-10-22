namespace DataAccesLayer
{
    public class LanguageDTO
    {
        public long? Id { get; set; }
        public string? Name { get; set; }

        public LanguageDTO(long id, string? name)
        {
            Id = id;
            Name = name;
        }
    }
}