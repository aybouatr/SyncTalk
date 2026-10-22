using AuthService.Data.DTOs;
using Npgsql;

namespace AuthService.Data.Entities
{
    // The pending row is durable before contacting the profile service. This lock
    // serializes retries; disposing an incomplete operation keeps that row pending.
    public class PendingRegistration : IAsyncDisposable
    {
        private readonly NpgsqlConnection _connection;
        private readonly NpgsqlTransaction _transaction;

        public AuthStudentDTO Student { get; }

        public PendingRegistration(AuthStudentDTO student, NpgsqlConnection connection, NpgsqlTransaction transaction)
        {
            Student = student;
            _connection = connection;
            _transaction = transaction;
        }

        public async Task CompleteAsync()
        {
            string sql = "UPDATE auth_student SET registration_completed = TRUE WHERE id = @id;";

            await using (NpgsqlCommand command = new NpgsqlCommand(sql, _connection, _transaction))
            {
                command.Parameters.AddWithValue("id", Student.Id);
                await command.ExecuteNonQueryAsync();
            }

            await _transaction.CommitAsync();
        }

        public async ValueTask DisposeAsync()
        {
            try
            {
                await _transaction.DisposeAsync();
            }
            finally
            {
                await _connection.DisposeAsync();
            }
        }
    }
}
