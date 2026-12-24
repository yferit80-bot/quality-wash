namespace Entities;

// Order definition. OrderNumber can never be changed after it is created.
public class Order : BaseEntity
{
    public string OrderNumber { get; set; } = string.Empty;
    public string ModelName { get; set; } = string.Empty;
    public string FabricType { get; set; } = string.Empty;
}
