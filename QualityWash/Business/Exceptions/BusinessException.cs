namespace Business.Exceptions;

// Thrown when a business rule is broken. The API turns it into a 400 response with the message.
public class BusinessException : Exception
{
    public BusinessException(string message) : base(message) { }
}
