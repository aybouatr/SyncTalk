using System.Collections;
using System.Reflection;
using System.Security.Cryptography;
using Google.Apis.Auth;

namespace GoogleAuthTestHost
{
    // Only this test executable trusts fixture keys. The production API has no test-key setting.
    public class Program
    {
        public static void Main(string[] args)
        {
            if (args.Length != 1)
            {
                throw new ArgumentException("Provide the temporary Google fixture public-key file.");
            }

            RSA publicKey = RSA.Create();
            publicKey.ImportFromPem(File.ReadAllText(args[0]));

            Assembly google = typeof(GoogleJsonWebSignature).Assembly;
            Type verification = google.GetType("Google.Apis.Auth.SignedTokenVerification", true)!;
            object cache = verification.GetField("s_certificateCache", BindingFlags.NonPublic | BindingFlags.Static)!.GetValue(null)!;
            Type cacheBase = cache.GetType().BaseType!;
            IDictionary entries = (IDictionary)cacheBase.GetField("_cache", BindingFlags.NonPublic | BindingFlags.Instance)!.GetValue(cache)!;
            Type cachedType = cacheBase.GetNestedType("CachedCertificates", BindingFlags.NonPublic)!;
            object cached = Activator.CreateInstance(cachedType, new object[]
            {
                new AsymmetricAlgorithm[] { publicKey }, DateTimeOffset.UtcNow
            })!;
            Type constants = google.GetType("Google.Apis.Auth.OAuth2.GoogleAuthConsts", true)!;
            string certificatesUrl = (string)constants.GetField("JsonWebKeySetUrl",
                BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.Static)!.GetValue(null)!;
            entries[certificatesUrl] = cached;

            Environment.SetEnvironmentVariable("ASPNETCORE_APPLICATIONNAME", "AuthService.Api");
            AuthService.Api.Program.Main(Array.Empty<string>());
        }
    }
}
