using System;
using System.Collections.Generic;
using DataAccesLayer;

class Program
{
    static void Main(string[] args)
    {
        Console.WriteLine("===== AI SUGGESTION SUBJECT TEST =====");

        // ==========================================
        // 1. GET MATCH INTERACTION
        // ==========================================

        long matchInteractionId = 1;

        bool matchFound = MatchInteractions.GetMatchInteractionsById(matchInteractionId, out MatchInteractionsDTO? matchInteraction);

        if (!matchFound || matchInteraction == null)
        {
            Console.WriteLine($"Match interaction with ID {matchInteractionId} was not found.");
            return;
        }

        Console.WriteLine("\n===== MATCH INTERACTION FOUND =====");
        Console.WriteLine($"ID: {matchInteraction.Id}");
        Console.WriteLine($"Student ID: {matchInteraction.StudentId}");
        Console.WriteLine($"Matched Student ID: {matchInteraction.MatchedStudentId}");


        // ==========================================
        // 2. ADD AI SUGGESTION SUBJECT
        // ==========================================

        AI_Suggestion_SubjectDTO? newSubject = new AI_Suggestion_SubjectDTO(-1, "Learning English Together", DateTime.Now, matchInteraction);

        bool added = AI_Suggestion_Subject.Add_AI_Suggestion_SubjectDTO(ref newSubject);

        if (!added || newSubject == null)
        {
            Console.WriteLine("\nFailed to add AI suggestion subject.");
            return;
        }

        Console.WriteLine("\n===== AI SUGGESTION SUBJECT ADDED =====");

        Console.WriteLine($"ID: {newSubject.Id}");
        Console.WriteLine($"Subject: {newSubject.SubjectName}");
        Console.WriteLine($"Interaction Date: {newSubject.InteractionDate}");

        if (newSubject.MatchInteraction != null)
        {
            Console.WriteLine($"Match Interaction ID: {newSubject.MatchInteraction.Id}");
            Console.WriteLine($"Student ID: {newSubject.MatchInteraction.StudentId}");
            Console.WriteLine($"Matched Student ID: {newSubject.MatchInteraction.MatchedStudentId}");
        }


        // ==========================================
        // 3. UPDATE
        // ==========================================

        newSubject.SubjectName = "Practicing French Conversation";
        newSubject.InteractionDate = DateTime.Now.AddDays(1);

        bool updated = AI_Suggestion_Subject.Update_AI_Suggestion_SubjectDTO(newSubject);

        if (updated)
        {
            Console.WriteLine("\n===== AI SUGGESTION SUBJECT UPDATED =====");

            Console.WriteLine($"ID: {newSubject.Id}");
            Console.WriteLine($"New Subject: {newSubject.SubjectName}");
            Console.WriteLine($"New Interaction Date: {newSubject.InteractionDate}");
        }
        else
        {
            Console.WriteLine("\nFailed to update AI suggestion subject.");
        }


        // ==========================================
        // 4. GET BY MATCH INTERACTION ID
        // ==========================================

        bool found = AI_Suggestion_Subject.Get_AI_Suggestion_SubjectDTO_MatchInteractions_Id(matchInteractionId, out List<AI_Suggestion_SubjectDTO>? subjects);

        if (found && subjects != null)
        {
            Console.WriteLine("\n===== AI SUGGESTION SUBJECTS =====");

            if (subjects.Count == 0)
            {
                Console.WriteLine("No subjects found for this match interaction.");
            }
            else
            {
                foreach (AI_Suggestion_SubjectDTO subject in subjects)
                {
                    Console.WriteLine("------------------------------");
                    Console.WriteLine($"ID: {subject.Id}");
                    Console.WriteLine($"Subject: {subject.SubjectName}");
                    Console.WriteLine($"Interaction Date: {subject.InteractionDate}");

                    if (subject.MatchInteraction != null)
                    {
                        Console.WriteLine($"Match Interaction ID: {subject.MatchInteraction.Id}");
                        Console.WriteLine($"Student ID: {subject.MatchInteraction.StudentId}");
                        Console.WriteLine($"Matched Student ID: {subject.MatchInteraction.MatchedStudentId}");
                    }
                }
            }
        }
        else
        {
            Console.WriteLine("\nFailed to retrieve AI suggestion subjects.");
        }


        // ==========================================
        // 5. DELETE
        // ==========================================

        bool deleted = AI_Suggestion_Subject.Delete_AI_Suggestion_SubjectDTO(newSubject.Id);

        if (deleted)
        {
            Console.WriteLine("\n===== AI SUGGESTION SUBJECT DELETED =====");
            Console.WriteLine($"Subject with ID {newSubject.Id} was deleted successfully.");
        }
        else
        {
            Console.WriteLine("\nFailed to delete AI suggestion subject.");
        }


        // ==========================================
        // FINISHED
        // ==========================================

        Console.WriteLine("\n===== TEST FINISHED =====");
    }
}
