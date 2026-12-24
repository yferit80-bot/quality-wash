using Entities.Enums;

namespace Entities;

// Defect definition. IsDefect = false means "not a real defect" (for example "Okay").
public class Defect : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public bool IsDefect { get; set; } = true;
    public int SortOrder { get; set; }
    public Section Section { get; set; }
    public string ColorCode { get; set; } = "#ffffff"; // for example #ff8800
}
