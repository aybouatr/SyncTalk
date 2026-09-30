using System;
using DataAccesLayer;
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

        // public 
        public long HostStudentId { get; set; }
        public List<StudentResponseDTO> AllStudentMatched { get; set; } = new List<StudentResponseDTO>();

    }

    public class ServiceMatch_Interactions
    {

        public static bool FindAllPartnerMatchedByStudentId(long studentId, int NumberOfPartner, out MatchInteractionsResponseDTO? matchInteractionsResponse)
        {
            matchInteractionsResponse = null;

            try
            {
                if (!MatchInteractions.GetRecentMatchInteractionsByStudentId(  studentId, NumberOfPartner, out List<MatchInteractionsDTO>? matchInteractionsList))
                {
                    return false;
                }

                if (matchInteractionsList == null || matchInteractionsList.Count == 0)
                {
                    return false;
                }

                matchInteractionsResponse = new MatchInteractionsResponseDTO
                {
                    Id = matchInteractionsList[0].Id,
                    HostStudentId = matchInteractionsList[0].HostStudentId
                };

                foreach (var matchInteraction in matchInteractionsList)
                {
                    StudentResponseDTO? matchedStudent = StudentService.FindSTO(matchInteraction.StudentId);
                    if (matchedStudent != null)
                    {
                        matchInteractionsResponse.AllStudentMatched.Add(matchedStudent);
                    }

                }

                return true;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error in FindAllPartnerMatchedByStudentId: {ex.Message}");
                return false;
            }
        }


        public static bool AddMatchInteraction(long studentId, long HostStudentId)
        {
            try
            {
                if (!StudentService.IsExistingStudent(studentId) || !StudentService.IsExistingStudent(HostStudentId))
                {
                    Console.WriteLine("Cannot add match interaction: studentId and HostStudentId are the same or one of them does not exist.");
                    return false;
                }
                

               return MatchInteractions.AddMatchInteractions(new MatchInteractionsDTO
                {
                    StudentId = studentId,
                    HostStudentId = HostStudentId,
                    DateMatched = DateTime.UtcNow
                });
              

            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error in AddMatchInteraction: {ex.Message}");
                return false;
            }
            
        }

    }

}