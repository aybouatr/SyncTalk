using System;
using System.Data;
using Npgsql;

namespace DataAccessLayerSetting
{
    public static class SettingDataAccessConnectionString
    {
        // for API 
        public static string ConnectionString =
            "Host=postgres;Port=5432;Database=userprofiledb;Username=postgres;Password=REDACTED_DB_PASSWORD";

            


        // for manual test
        // public static string ConnectionString =
        //     "Host=localhost;Port=5433;Database=userprofiledb;Username=postgres;Password=REDACTED_DB_PASSWORD";

    }
}
