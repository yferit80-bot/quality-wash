namespace Entities;

// One click on a defect box = one row = one pair of trousers
public class InspectionDefect : BaseEntity
{
    public int InspectionId { get; set; }
    public Inspection? Inspection { get; set; }
    public int DefectId { get; set; }
    public Defect? Defect { get; set; }
}
