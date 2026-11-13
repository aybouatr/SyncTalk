using System;
using DataAccesLayer;
using System.Collections.Generic;


namespace BusinessLogicLayer
{
    public class ServiceMatch_Interactions
    {


        private static StudentPartnerDTO SerializeToStudentPartner(StudentResponseDTO studentResponse)
        { 
            return new StudentPartnerDTO(
                studentResponse.FirstName + " " + studentResponse.LastName,
                studentResponse.NativeLanguage,
                studentResponse.TargetLanguage,
                studentResponse.LevelTargetLanguage,
                studentResponse.Nationality,
                5, // Placeholder for mutualRating
                studentResponse.PreferredTopicsToDiscuss,
                studentResponse.Interest
            );
        }

        public static bool FindAllPartnerMatchedByStudentId(long studentId, int NumberOfPartner, out MatchInteractionsResponseDTO? matchInteractionsResponse)
        {
            matchInteractionsResponse = null;

            try
            {
                if (!MatchInteractions.GetRecentMatchInteractionsByStudentId(studentId, NumberOfPartner, out List<MatchInteractionsDTO>? matchInteractionsList))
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
                        matchInteractionsResponse.AllStudentMatched.Add(SerializeToStudentPartner(matchedStudent));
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

        public static long CountAllPartnerMatchedByStudentId(long studentId)
        {
            try
            {
                if (!MatchInteractions.CountAllMatchInteractionsByStudentId(studentId, out long count))
                {
                    return 0;
                }

                return count;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error in CountAllPartnerMatchedByStudentId: {ex.Message}");
                return 0;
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

                if (MatchInteractions.IsExistingMatchInteractions(studentId, HostStudentId))
                {
                    return true; // Interaction already exists, no need to add again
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

       public static bool GetMatchInteractionsByStudentId(long studentId,int page,int pageSize,out MatchInteractionsResponseDTO? matchInteractionsResponse)
        {
            matchInteractionsResponse = null;

            if (page < 1 || pageSize < 1)
            {
                return false;
            }

            if (!MatchInteractions.GetMatchInteractionsByStudentId(
                    studentId, page, pageSize,
                    out List<MatchInteractionsDTO>? matchInteractionsList) ||
                matchInteractionsList == null || matchInteractionsList.Count == 0)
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
                    matchInteractionsResponse.AllStudentMatched.Add(SerializeToStudentPartner(matchedStudent));
                }
            }

            return true;
        }


    }

}