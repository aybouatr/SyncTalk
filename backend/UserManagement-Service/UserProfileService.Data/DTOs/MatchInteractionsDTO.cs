using System;

namespace DataAccesLayer
{
    public class MatchInteractionsDTO
    {
        public long Id { get; set; }
        public long StudentId { get; set; }
        public long HostStudentId { get; set; }
        public DateTime DateMatched { get; set; }

        public MatchInteractionsDTO(long id, long studentId, long hostStudentId, DateTime? dateMatched = null)
        {
            Id = id;
            StudentId = studentId;
            HostStudentId = hostStudentId;
            DateMatched = dateMatched ?? DateTime.UtcNow;
        }

        public MatchInteractionsDTO()
        {
            Id = -1;
            StudentId = -1;
            HostStudentId = -1;
            DateMatched = DateTime.UtcNow;
        }
    }
}