using System;
using Npgsql;
using DataAccessLayerSetting;

namespace DataAccesLayer
{
    public class MatchInteractions
    {



        public static bool GetMatchInteractionsById(long id, out MatchInteractionsDTO? matchInteraction)
        {
            matchInteraction = null;

            try
            {
                using var connection =
                    new NpgsqlConnection(
                        SettingDataAccessConnectionString.ConnectionString);

                connection.Open();

                string query = @"
                    SELECT id, fr_pair1, fr_pair2, date_matched
                    FROM public.match_interactions
                    WHERE id = @id;
                ";

                using var command = new NpgsqlCommand(query, connection);

                command.Parameters.AddWithValue("@id", id);

                using var reader = command.ExecuteReader();

                if (reader.Read())
                {
                    long matchId = reader.GetInt64(0);
                    long studentId = reader.GetInt64(1);
                    long matchedStudentId = reader.GetInt64(2);

                    matchInteraction =
                        new MatchInteractionsDTO(
                            matchId,
                            studentId,
                            matchedStudentId,
                            reader.GetDateTime(3));

                    return true;
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine(
                    $"Error retrieving MatchInteractions by ID: {ex.Message}");
            }

            return false;
        }

        public static bool DeleteMatchInteractions(long studentID,long partnerStudentID)
        {
            try
            {
                using var connection =
                    new NpgsqlConnection(
                        SettingDataAccessConnectionString.ConnectionString);

                connection.Open();

                string query = @"
                    DELETE FROM public.match_interactions
                    WHERE (fr_pair1 = @studentID AND fr_pair2 = @partnerStudentID)
                       OR (fr_pair1 = @partnerStudentID AND fr_pair2 = @studentID);
                ";

                using var command = new NpgsqlCommand(query, connection);

                command.Parameters.AddWithValue("@studentID", studentID);
                command.Parameters.AddWithValue("@partnerStudentID", partnerStudentID);

                int rowsAffected = command.ExecuteNonQuery();

                return rowsAffected > 0;
            }
            catch (Exception ex)
            {
                Console.WriteLine(
                    $"Error deleting MatchInteractions: {ex.Message}");
                return false;
            }
        }

        public static bool GetIDByStudentIds(long studentId, long matchedStudentId, out long matchInteractionId)
        {
            matchInteractionId = -1;

            try
            {
                using var connection =
                    new NpgsqlConnection(
                        SettingDataAccessConnectionString.ConnectionString);

                connection.Open();

                string query = @"
                    SELECT id
                    FROM public.match_interactions
                    WHERE
                        (fr_pair1 = @studentId
                         AND fr_pair2 = @matchedStudentId)
                        OR
                        (fr_pair1 = @matchedStudentId
                         AND fr_pair2 = @studentId);
                ";

                using var command = new NpgsqlCommand(query, connection);

                command.Parameters.AddWithValue(
                    "@studentId",
                    studentId);

                command.Parameters.AddWithValue(
                    "@matchedStudentId",
                    matchedStudentId);

                using var reader = command.ExecuteReader();

                if (reader.Read())
                {
                    matchInteractionId = reader.GetInt64(0);
                    return true;
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine(
                    $"Error retrieving MatchInteractions ID by Student IDs: {ex.Message}");
            }

            return false;
        }

        public static bool Delete_MatchInteractionsDTO(long id)
        {
            try
            {
                using var connection =
                    new NpgsqlConnection(
                        SettingDataAccessConnectionString.ConnectionString);

                connection.Open();

                string query = @"
                    DELETE FROM public.match_interactions
                    WHERE id = @id;
                ";

                using var command = new NpgsqlCommand(query, connection);

                command.Parameters.AddWithValue("@id", id);

                int rowsAffected = command.ExecuteNonQuery();

                return rowsAffected > 0;
            }
            catch (Exception ex)
            {
                Console.WriteLine(
                    $"Error deleting MatchInteractionsDTO: {ex.Message}");

                return false;
            }
        }

        public static bool AddMatchInteractions(MatchInteractionsDTO matchInteraction) 
        {
            try
            {
                using var connection =
                    new NpgsqlConnection(
                        SettingDataAccessConnectionString.ConnectionString);

                connection.Open();

                string query = @"
                    INSERT INTO public.match_interactions
                        (fr_pair1, fr_pair2, date_matched)
                    VALUES
                        (@studentId, @matchedStudentId, @dateMatched)
                    RETURNING id;
                ";

                using var command = new NpgsqlCommand(query, connection);

                command.Parameters.AddWithValue(
                    "@studentId",
                    matchInteraction.StudentId);

                command.Parameters.AddWithValue(
                    "@matchedStudentId",
                    matchInteraction.PartnerStudentId);
                command.Parameters.AddWithValue(
                    "@dateMatched",
                    matchInteraction.DateMatched);

                object? result = command.ExecuteScalar();

                if (result != null &&
                    long.TryParse(
                        result.ToString(),
                        out long newId))
                {
                    matchInteraction.Id = newId;
                    return true;
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine(
                    $"Error adding MatchInteractionsDTO: {ex.Message}");
            }

            return false;
        }

        public static bool GetRecentMatchInteractionsByStudentId(long studentId, int NumberOfMatched, out List<MatchInteractionsDTO>? matchInteractions)
        {
            matchInteractions = new List<MatchInteractionsDTO>();

            try
            {
                using var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString);

                connection.Open();
                            string query = @"
                        SELECT id, fr_pair1, fr_pair2, date_matched
                        FROM (
                            SELECT DISTINCT ON (fr_pair2) 
                                id,
                                fr_pair1,
                                fr_pair2,
                                date_matched
                            FROM public.match_interactions
                            WHERE fr_pair1 = @studentId
                            ORDER BY fr_pair2, date_matched DESC, id DESC
                        ) AS unique_matches
                        ORDER BY date_matched DESC, id DESC;
                    ";
                

                using var command = new NpgsqlCommand(query, connection);

                command.Parameters.AddWithValue("@studentId", studentId);

                using var reader = command.ExecuteReader();
                int count = 0;
                while (reader.Read())
                {
                    long matchId = reader.GetInt64(0);
                    long student1Id = reader.GetInt64(1);
                    long HostStudentId = reader.GetInt64(2);
                    DateTime dateMatched = reader.GetDateTime(3);
               

                    MatchInteractionsDTO matchInteraction = new MatchInteractionsDTO(
                        matchId,
                        student1Id,
                        HostStudentId,
                        dateMatched);
                    matchInteractions.Add(matchInteraction);
                    count++;
                    if (count >= NumberOfMatched)
                        break;
                }

                return true;
            }
            catch (Exception ex)
            {
                Console.WriteLine(
                    $"Error retrieving recent MatchInteractions by Student ID: {ex.Message}");
            }

            return false;
        }

        public static bool IsExistingMatchInteractions(long studentId, long matchedStudentId)
        {
            
            try
            {
                using var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString);

                connection.Open();
                        string query = @"
                            SELECT Count(*) FROM (
                                SELECT 1
                                FROM public.match_interactions
                                WHERE
                                    (fr_pair1 = @studentId AND fr_pair2 = @matchedStudentId)
                                    OR
                                    (fr_pair1 = @matchedStudentId AND fr_pair2 = @studentId)
                            );
                        ";
            

                using var command = new NpgsqlCommand(query, connection);

                command.Parameters.AddWithValue("@studentId", studentId);
                command.Parameters.AddWithValue("@matchedStudentId", matchedStudentId);

                object? result = command.ExecuteScalar();

                if (result != null && long.TryParse(result.ToString(), out long count))
                {
                    return count > 0;
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error checking existing MatchInteractions: {ex.Message}");
            }

            return false;
        }

        public static bool CountAllMatchInteractionsByStudentId(long studentId, out long count)
        {
            count = 0;

            try
            {
                using var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString);

                connection.Open();
 
                string query = @"
                    SELECT COUNT(*) AS total_count FROM match_interactions
                    WHERE fr_pair1 = @studentId;
                    ";

                using var command = new NpgsqlCommand(query, connection);

                command.Parameters.AddWithValue("@studentId", studentId);

                object? result = command.ExecuteScalar();

                if (result != null && long.TryParse(result.ToString(), out long totalCount))
                {
                    count = totalCount;
                    return true;
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error counting MatchInteractions by Student ID: {ex.Message}");
            }

            return false;
        }


        public static bool CountAllPArtnerMatchedByStudentId(long studentId, out long count)
        {
            count = 0;

           try
            {
                using var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString);

                connection.Open();
 
                string query = @"
                    SELECT COUNT(DISTINCT fr_pair2) AS total_count
                    FROM public.match_interactions
                    WHERE fr_pair1 = @studentId;
                    ";

                using var command = new NpgsqlCommand(query, connection);

                command.Parameters.AddWithValue("@studentId", studentId);

                object? result = command.ExecuteScalar();

                if (result != null && long.TryParse(result.ToString(), out long totalCount))
                {
                    count = totalCount;
                    return true;
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error counting MatchInteractions by Student ID: {ex.Message}");
            }

            return false;
        }

         public static bool GetMatchInteractionsByStudentId(long studentId,int page,int pageSize,out List<MatchInteractionsDTO>? matchInteractions)
        {
            matchInteractions = new List<MatchInteractionsDTO>();

            if (page < 1 || pageSize < 1)
                return false;

            try
            {
                using var connection = new NpgsqlConnection(
                    SettingDataAccessConnectionString.ConnectionString);

                connection.Open();

                string query = @"
                    SELECT id, fr_pair1, fr_pair2, date_matched
                    FROM (
                        SELECT DISTINCT ON (fr_pair2)
                            id,
                            fr_pair1,
                            fr_pair2,
                            date_matched
                        FROM public.match_interactions
                        WHERE fr_pair1 = @studentId
                        ORDER BY fr_pair2, date_matched DESC, id DESC
                    ) AS unique_matches
                    ORDER BY date_matched DESC, id DESC
                    LIMIT @pageSize OFFSET @offset;
                ";

                using var command = new NpgsqlCommand(query, connection);

                long offset = ((long)page - 1) * pageSize;

                command.Parameters.AddWithValue("@studentId", studentId);
                command.Parameters.AddWithValue("@pageSize", pageSize);
                command.Parameters.AddWithValue("@offset", offset);

                using var reader = command.ExecuteReader();
                if (!reader.HasRows)
                {
                    return false;
                }

                while (reader.Read())
                {
                    long matchId = reader.GetInt64(0);
                    long student1Id = reader.GetInt64(1);
                    long HostStudentId = reader.GetInt64(2);
                    DateTime dateMatched = reader.GetDateTime(3);



                    MatchInteractionsDTO matchInteraction =
                        new MatchInteractionsDTO(
                            matchId,
                            student1Id,
                            HostStudentId,
                            dateMatched);

                    matchInteractions.Add(matchInteraction);
                }

                return true;
            }
            catch (Exception ex)
            {
                Console.WriteLine(
                    $"Error retrieving match interactions: {ex.Message}");
            }

            return false;
        }
    

        public static bool GetAllPartnersIDByStudentId(long studentId, out List<long>? partnerIds)
        {
            partnerIds = new List<long>();

            try
            {
                using var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString);

                connection.Open();

                             string query = @"
                        SELECT id, fr_pair1, fr_pair2, date_matched
                        FROM (
                            SELECT DISTINCT ON (fr_pair2) 
                                id,
                                fr_pair1,
                                fr_pair2,
                                date_matched
                            FROM public.match_interactions
                            WHERE fr_pair1 = @studentId
                            ORDER BY fr_pair2, date_matched DESC, id DESC
                        ) AS unique_matches
                        ORDER BY date_matched DESC, id DESC;
                    ";

                using var command = new NpgsqlCommand(query, connection);

                command.Parameters.AddWithValue("@studentId", studentId);

                using var reader = command.ExecuteReader();

                while (reader.Read())
                {
                    long partnerId = reader.GetInt64(reader.GetOrdinal("fr_pair2"));
                    partnerIds.Add(partnerId);
                }

                return true;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error retrieving partner IDs: {ex.Message}");
            }

            return false;
        }

    }
}
