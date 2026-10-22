using DataAccesLayer;

namespace BusinessLogicLayer
{
    public class FeedbackService
    {
        public static FeedbackDTO? GetFeedbackByStudentId(int studentId)
        {
            if (studentId <= 0)
            {
                return null;
            }

            if (FeedbackForStudent.GetFeedbackByStudentId(studentId, out FeedbackDTO? feedback))
            {
                return feedback;
            }

            return null;
        }

        public static bool SaveFeedback(int studentId, string content)
        {
            if (studentId <= 0 || string.IsNullOrWhiteSpace(content))
            {
                return false;
            }

            return FeedbackForStudent.SaveFeedback(studentId, content);
        }
    }
}
