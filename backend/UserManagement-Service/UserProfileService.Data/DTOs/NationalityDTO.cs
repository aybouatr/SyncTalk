namespace DataAccesLayer
{
    public class NationalityDTO
    {
        public long Id { get; set; }
        public string? Name { get; set; }

        public NationalityDTO(long id, string? name)
        {
            Id = id;
            Name = name;
        }
    }
}