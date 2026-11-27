## Task

1. A CPU is about to execute the instruction at address 64. Describe how the instruction reaches the CPU and how the CPU decodes and executes it. Identify the registers and buses involved.
2. A field worker needs access to maps without a network connection and wants another team to receive updates when a connection is available. Compare local and cloud storage and recommend an arrangement with a reason and a limitation.

## Model

1. The PC holds 64. The CPU copies that address to the MAR and sends it over the address bus. A read signal travels on the control bus. The instruction at that address returns on the data bus to the MDR and is copied into the CIR. The PC is advanced to the next instruction. The control unit decodes the CIR and sends control signals for execution; the ALU performs any required arithmetic or logical operation, using the accumulator for intermediate results where appropriate. The next instruction can then be fetched.
2. A local copy is available offline, but may be outdated and must be backed up. Cloud storage allows an online team to share updates, but depends on a network and the provider's availability. Keep a local copy for the field worker and synchronise with the shared cloud copy when connected. Resolve conflicting changes deliberately; a shared copy does not eliminate the need for backups.

## Criteria

For the cycle, identify the roles of PC, MAR, MDR, CIR, address, data and control buses, control unit and ALU. Do not describe the PC as holding the instruction itself. For storage, explain both an advantage and a limitation in the stated context and support the recommendation with the offline requirement.
