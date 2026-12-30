using LeadHub.Ports.Output;

namespace LeadHub.Infra.SpamAnalysis;

/// <summary>
/// Flags submissions whose company is exactly "google", the filler value a family of form bots
/// always sends. Case-sensitive on purpose: the bots write it in lower case, while someone who
/// really works there would most likely write "Google".
/// </summary>
public class BotCompanyRule : ISpamRule
{
    private const string BotCompany = "google";

    public SpamRuleHit? Evaluate(Submission submission) =>
        PayloadFields.ValuesForKeysContaining(submission, "company").Any(company => company.Trim() == BotCompany)
            ? new SpamRuleHit(20, "bot_company")
            : null;
}
