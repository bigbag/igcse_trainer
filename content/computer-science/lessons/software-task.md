## Task

1. A developer is creating a portable stock-control program. A separate device needs direct hardware control and has little memory. Compare high-level and low-level languages and recommend one for each task.
2. Compare a compiler and an interpreter for developing and distributing the stock-control program. Include errors and at least one trade-off.

## Model

1. A high-level language is easier to read, debug and maintain and can be translated for different machines, so it fits the portable stock program. Low-level code is tied more closely to a processor but provides direct hardware control and can be compact, so it may fit the device. It is harder to maintain and move to another processor.
2. An interpreter translates and executes statements as it runs and stops at an error, which makes iterative testing convenient, although the interpreter is needed at execution. A compiler translates the program before execution and reports detected errors; the resulting executable can be distributed for its target platform without translating its source each time, but the developer must recompile after changes. Both still need testing for logical errors.

## Criteria

Contrast the languages and translators rather than listing unrelated characteristics. Connect each recommendation to portability, hardware access or development. Include error handling and one limitation of the recommendation.
