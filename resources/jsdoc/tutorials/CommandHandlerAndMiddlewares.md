# Command handlers and middlewares

A {@link Program} and each of its {@link Command}s can have multiple middlewares and a single command handler.

These functions are invoked in the following way:

1. Command line is parsed and a {@link Input} instance is created and populated.
2. All middlewares from the main program are invoked, receiving the {@link Input} instance and a shared {@link Context} Map.
3. If the target endpoint is a program subcommand, invoke all middlewares of parent commands and the target command receiving the same input and context.
4. Finally, invoke the target endpoint command handler with the input and the context.

The `thisArg` context passed to middlewares and the command handler is the {@link Program} or {@link Command} that holds the function, but the primary mechanism for service sharing is the explicit `Context` Map argument.

## Context Map

The `Context` Map is passed down through the middleware chain. It is designed to hold services, configurations, and data that need to be accessed and shared between different parts of the command execution lifecycle, decoupling execution logic from service instantiation.

## Middlewares

Middlewares are used to execute side effects, validate input, or attach services to the execution flow by manipulating the `Context` Map.

***Example***

```javascript
// Middleware now accepts (input, context)
function factoryMiddleware (input, context) {
    // 1. Instantiate a service
    const logger = new LoggingService();
    
    // 2. Expose the service via the context Map
    context.set('logger', logger); 

    // Middlewares generally don't modify 'input' directly in this pattern, 
    // but they may set flags or state on the input if necessary.
}
```

## Command handler

The command handler executes the main business logic of the command. It receives the `Input` instance and the `Context` Map, allowing it to retrieve pre-initialized services or state.

```javascript
// Command handler now accepts (input, context)
function handler (input, context) {
    // Retrieve the necessary service from the context
    const logger = context.get('logger');

    // Execute the main logic using the retrieved service
    logger.log(`Executing core logic for quantity: ${input.arguments.quantity}`);

    // Example usage of services
    const calculator = context.get('calculator'); 
    if (calculator) {
        return calculator.calculate(input.arguments.quantity);
    }

    return 0; // Default exit code
}
```
