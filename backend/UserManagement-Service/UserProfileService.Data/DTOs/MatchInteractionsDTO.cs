using System;

namespace DataAccesLayer
{
    public class MatchInteractionsDTO
    {
        public long Id { get; set; }
        public long StudentId { get; set; }
        public long PartnerStudentId { get; set; }
        public DateTime DateMatched { get; set; }

        public MatchInteractionsDTO(long id, long studentId, long PartnerStudentId, DateTime? dateMatched = null)
        {
            Id = id;
            StudentId = studentId;
            this.PartnerStudentId = PartnerStudentId;
            DateMatched = dateMatched ?? DateTime.UtcNow;
        }

        public MatchInteractionsDTO()  
        {
            Id = -1;
            StudentId = -1;
            PartnerStudentId = -1;
            DateMatched = DateTime.UtcNow;
        }
    }
}