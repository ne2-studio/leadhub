using LeadHub.Infra.SpamAnalysis;
using LeadHub.Ports.Output;

namespace LeadHub.Infra.Tests.SpamAnalysis;

public class BotCompanyRuleTests
{
    private readonly BotCompanyRule rule = new();

    private static Submission MakeSubmission(string key, string value) =>
        new("sub-1", "form-1", DateTimeOffset.UtcNow, "1.2.3.4", "agent",
            new Dictionary<string, object?> { [key] = value }, SubmissionStatus.PendingReview, 0, Array.Empty<string>());

    [Theory]
    [InlineData("company", "google")]
    [InlineData("company", " google ")]
    [InlineData("Company", "google")]
    public void Evaluate_ShouldReturnHit_WhenCompanyIsTheBotSignature(string key, string value)
    {
        var hit = rule.Evaluate(MakeSubmission(key, value));

        Assert.NotNull(hit);
        Assert.Equal(20, hit.Score);
        Assert.Equal("bot_company", hit.Reason);
    }

    [Theory]
    [InlineData("company", "Google")]
    [InlineData("company", "Google Spain")]
    [InlineData("company", "google partners")]
    [InlineData("company", "")]
    [InlineData("message", "google")]
    public void Evaluate_ShouldReturnNull_Otherwise(string key, string value)
    {
        Assert.Null(rule.Evaluate(MakeSubmission(key, value)));
    }
}
