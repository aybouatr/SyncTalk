namespace DataAccesLayer
{
    public class InfoTargetLanguageDTO
    {
        public long Id { get; set; }
        public LevelLanguageDTO? Level { get; set; }
        public LanguageDTO? Language { get; set; }

        public InfoTargetLanguageDTO(long id, LevelLanguageDTO? level, LanguageDTO? language)
        {
            Id = id;
            Level = level;
            Language = language;
        }
    }
}