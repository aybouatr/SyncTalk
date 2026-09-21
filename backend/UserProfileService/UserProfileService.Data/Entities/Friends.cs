using System;
using Npgsql;
using DataAccessLayerSetting;

namespace DataAccesLayer
{

//     id
// fr_student1
// fr_student2

    public class FriendsDTO
    {
        public long Id { get; set; }
        public long Student1Id { get; set; }
        public long Student2Id { get; set; }

        public FriendsDTO(long id, long student1Id, long student2Id)
        {
            Id = id;
            Student1Id = student1Id;
            Student2Id = student2Id;
        }
    }
 
    public class Friends
    {
        public static bool AddFriend(long fr_student1, long fr_student2)
        {
            try
            {
                using (var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
                {
                    connection.Open();

                    string query = @"
                        INSERT INTO public.friends (fr_student1, fr_student2)
                        VALUES (@fr_student1, @fr_student2);
                    ";

                    using (var command = new NpgsqlCommand(query, connection))
                    {
                        command.Parameters.AddWithValue("@fr_student1", fr_student1);
                        command.Parameters.AddWithValue("@fr_student2", fr_student2);

                        int rowsAffected = command.ExecuteNonQuery();
                        return rowsAffected > 0;
                    }
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error adding friend: {ex.Message}");
                return false;
            }
        }
    
        public static bool GetFriendsById(long id, out FriendsDTO? friend)
        {
            friend = null;
            try
            {
                using (var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
                {
                    connection.Open();

                    string query = @"
                        SELECT id, fr_student1, fr_student2
                        FROM public.friends
                        WHERE id = @id;
                    ";

                    using (var command = new NpgsqlCommand(query, connection))
                    {
                        command.Parameters.AddWithValue("@id", id);

                        using (var reader = command.ExecuteReader())
                        {
                            if (reader.Read())
                            {
                                long friendId = reader.GetInt64(0);
                                long student1Id = reader.GetInt64(1);
                                long student2Id = reader.GetInt64(2);

                                friend = new FriendsDTO(friendId, student1Id, student2Id);
                                return true;
                            }
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error retrieving friend: {ex.Message}");
            }

            return false;
        }
    
        public static bool GetAllFriends(long FK_friend, out List<FriendsDTO> friendsList)
        {
            friendsList = new List<FriendsDTO>();

            try
            {
                using (var connection = new NpgsqlConnection(
                    SettingDataAccessConnectionString.ConnectionString))
                {
                    connection.Open();

                    string query = @"
                        SELECT id, fr_student1, fr_student2
                        FROM public.friends
                        WHERE fr_student1 = @fkFriend
                           OR fr_student2 = @fkFriend;
                    ";

                    using (var command = new NpgsqlCommand(query, connection))
                    {
                        command.Parameters.AddWithValue("@fkFriend", FK_friend);

                        using (var reader = command.ExecuteReader())
                        {
                            while (reader.Read())
                            {
                                long friendId = reader.GetInt64(0);
                                long student1Id = reader.GetInt64(1);
                                long student2Id = reader.GetInt64(2);

                                FriendsDTO friend =
                                    new FriendsDTO(
                                        friendId,
                                        student1Id,
                                        student2Id
                                    );

                                friendsList.Add(friend);
                            }
                        }
                    }
                }

                return true;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error retrieving friends: {ex.Message}");
                return false;
            }
        }
        public static bool DeleteFriend(long id)
        {
            try
            {
                using (var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
                {
                    connection.Open();

                    string query = @"
                        DELETE FROM public.friends
                        WHERE id = @id;
                    ";

                    using (var command = new NpgsqlCommand(query, connection))
                    {
                        command.Parameters.AddWithValue("@id", id);

                        int rowsAffected = command.ExecuteNonQuery();
                        return rowsAffected > 0;
                    }
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error deleting friend: {ex.Message}");
                return false;
            }
        }

        public static bool IsExistingFriendWithSomeOne(long Fk_Student1, long Fk_Student2)
        {
            try
            {
                using (var connection = new NpgsqlConnection(SettingDataAccessConnectionString.ConnectionString))
                {
                    connection.Open();

                    string query = @"
                        SELECT COUNT(*)
                        FROM public.friends
                        WHERE (fr_student1 = @Fk_Student1 AND fr_student2 = @Fk_Student2)
                           OR (fr_student1 = @Fk_Student2 AND fr_student2 = @Fk_Student1);
                    ";

                    using (var command = new NpgsqlCommand(query, connection))
                    {
                        command.Parameters.AddWithValue("@Fk_Student1", Fk_Student1);
                        command.Parameters.AddWithValue("@Fk_Student2", Fk_Student2);

                        long count = Convert.ToInt64(command.ExecuteScalar());
                        return count > 0;
                    }
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error checking if friend exists: {ex.Message}");
                return false;
            }
        }
        

    }

}