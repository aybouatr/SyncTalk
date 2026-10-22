namespace DataAccesLayer
{
    public class LevelLanguageDTO
    {
        public long Id { get; set; }
        public string? LevelName { get; set; }

        public LevelLanguageDTO(long id, string? levelName)
        {
            Id = id;
            LevelName = levelName;
        }
    }
}