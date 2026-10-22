using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using AuthService.Busniss.DTOs;
using AuthService.Busniss.Settings;

namespace AuthService.Busniss.Services
{
    public class ProfileRegistrationClient
    {
        private static readonly HttpClient client = new HttpClient(new SocketsHttpHandler
        {
            PooledConnectionLifetime = TimeSpan.FromMinutes(2)
        })
        {
            Timeout = TimeSpan.FromSeconds(10)
        };

        public static async Task<long> CreateAsync(RegisterRequest registration, string serviceToken)
        {
            string url = AuthSettings.ProfileServiceBaseUrl.TrimEnd('/') + "/internal/profiles";

            using (HttpRequestMessage request = new HttpRequestMessage(HttpMethod.Post, url))
            {
                request.Content = JsonContent.Create(new
                {
                    registration.FirstName,
                    registration.LastName,
                    registration.DateOfBirth,
                    registration.NativeLanguage,
                    registration.TargetLanguage,
                    registration.LevelTargetLanguage,
                    registration.Nationality,
                    registration.PhoneNumber,
                    registration.Interest,
                    registration.PathToProfileImage,
                    registration.PreferredTopicsToDiscuss
                });
                request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", serviceToken);

                try
                {
                    
                    using (HttpResponseMessage response = await client.SendAsync(request))
                    {
                        if (response.StatusCode == HttpStatusCode.BadRequest || response.StatusCode == HttpStatusCode.Conflict)
                        {
                            ProfileError? error = await response.Content.ReadFromJsonAsync<ProfileError>();
                            string message = "The supplied profile data is invalid.";

                            if (error != null && error.Error != null)
                            {
                                message = error.Error;
                            }

                            throw new RegistrationException((int)response.StatusCode, message);
                        }

                        if (!response.IsSuccessStatusCode)
                        {
                            Console.Error.WriteLine("Profile creation failed with status " + (int)response.StatusCode + ".");
                            throw Unavailable();
                        }

                        ProfileResponse? profile = await response.Content.ReadFromJsonAsync<ProfileResponse>();

                        if (profile == null || profile.Id <= 0)
                        {
                            throw Unavailable();
                        }

                        return profile.Id;
                    }
                }
                catch (Exception error) when (error is HttpRequestException || error is OperationCanceledException || error is JsonException)
                {
                    Console.Error.WriteLine("Profile creation could not be confirmed: " + error.GetType().Name + ".");
                    throw Unavailable();
                }
            }
        }

        private static RegistrationException Unavailable()
        {
            return new RegistrationException(503,
                "Profile creation could not be confirmed. Retry registration with the same email and password.");
        }

        private class ProfileResponse
        {
            public ProfileResponse() { }
            public long Id { get; set; }
        }

        private class ProfileError
        {
            public ProfileError() { }
            public string? Error { get; set; }
        }
    }
}
