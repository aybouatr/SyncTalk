using System;
using System.Collections.Generic;

namespace BusinessLogicLayer
{
    public class MatchInteractionsPartnerDTO
    {
        public StudentResponseDTO? PartnerStudent { get; set; }
        public DateTime DateMatched { get; set; }
    }

    public class MatchInteractionsResponseDTO
    {
        public long Id { get; set; }
        public long HostStudentId { get; set; } 
        public List<StudentPartnerDTO> AllStudentMatched { get; set; } = new List<StudentPartnerDTO>();
    }
}