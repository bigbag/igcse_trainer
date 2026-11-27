## Task

### Paper 1: Computer Systems

Time: 1 hour 45 minutes. Total: 75 marks. Answer all questions on paper. Do not use a calculator. This original practice paper is not a Cambridge paper. The interactive mock gives a separate one-point score and is not marked out of 75.

1. Data (15 marks)
   a. Convert denary 45 to eight-bit binary and hexadecimal. (3)
   b. Write −13 in eight-bit two's complement. Show your method. (3)
   c. Add 11110000 and 00110000 in an eight-bit register. Give the stored result and explain overflow. (3)
   d. An uncompressed image has 256 × 128 pixels, each with 16 bits of colour. Calculate its size in KiB, excluding metadata. (3)
   e. Compare lossy and lossless compression and give a suitable use of each. (3)
2. Transmission (15 marks)
   a. Describe a packet header, payload and trailer. Give two header fields. (4)
   b. Explain how a message can arrive correctly when packets follow different routes. (3)
   c. An even-parity byte has data 1011010 followed by a parity bit. Find the parity bit and explain a limitation of parity. (3)
   d. Explain acknowledgement and timeout in automatic repeat query. (2)
   e. Compare symmetric and asymmetric encryption and identify the keys involved. (3)
3. Hardware (15 marks)
   a. Describe the roles of PC, MAR, MDR and CIR in fetch. (4)
   b. Explain the role of the control unit and ALU. (2)
   c. Explain why additional RAM can reduce use of virtual memory. (2)
   d. Compare magnetic and solid-state storage in a portable device. Include one advantage and one limitation of each. (4)
   e. Explain the roles of a router, NIC and IP address. (3)
4. Software (15 marks)
   a. Distinguish system software and application software, with an example of each. (4)
   b. Describe how the processor handles an interrupt and resumes its prior task. (3)
   c. Compare compilation with interpretation, including when errors are reported. (4)
   d. Give two IDE tools and explain how each helps development. (4)
5. Internet, security and automation (15 marks)
   a. Describe how a browser uses DNS and a web server to show a page after a URL is entered. (4)
   b. A false message asks a user to open a payment link. Identify the threat and explain two defensive checks. (3)
   c. A greenhouse opens a vent when its measured temperature exceeds a threshold. Identify sensor, processor and actuator roles. (3)
   d. Compare an expert system with a machine-learning system. Name two expert-system components and state a limitation of an automated decision. (5)

## Model

1. a. 00101101; 2D. b. 13 = 00001101; invert to 11110010 and add one: 11110011. c. 00100000 is stored; the ninth carry is outside the eight-bit register, so the sum 288 cannot be represented. d. 256 × 128 × 16 = 524288 bits = 65536 bytes = 64 KiB. e. Lossy discards information permanently, useful for a photograph when a smaller file matters; lossless restores the exact original, useful for program text.
2. a. Header carries routing information including source and destination addresses or sequence number; payload contains data; trailer contains checking information. b. The sender splits and numbers packets. Routers select paths. The receiver checks and reorders them and requests missing data where the protocol provides this. c. Four data bits are one, so parity bit 0 gives an even total. An even number of changed bits can go undetected. d. The receiver acknowledges correct receipt. If acknowledgement does not arrive before timeout, the sender retransmits. e. Symmetric encryption uses one shared secret key. Asymmetric encryption uses a public and a private key; data encrypted for confidentiality with the recipient's public key is decrypted with that recipient's private key.
3. a. PC holds the address of the next instruction; MAR receives it; MDR holds the instruction fetched from memory; CIR holds the current instruction for decoding. b. CU controls and coordinates execution; ALU performs arithmetic and logic. c. More data can remain in RAM, so fewer pages need transfer to the slower backing store. d. Magnetic disks can offer large capacity at low cost but moving parts can be damaged by shocks. Solid-state storage has no moving parts and resists shocks, but may cost more per unit capacity. e. NIC connects a device to a network; IP identifies its network location; a router forwards packets between networks toward the destination.
4. a. System software supports operation of the computer, for example an operating system. Application software carries out a user's task, for example a spreadsheet. b. The processor finishes the current instruction, saves its state and executes the relevant interrupt service routine; it restores state and continues. c. A compiler translates the entire program before execution and reports detected errors; an interpreter translates and runs statements as it goes and stops when it encounters an error. d. A syntax-aware editor identifies or highlights errors while typing; a debugger with breakpoints lets the programmer inspect variable values while execution is paused.
5. a. Browser extracts the domain from the URL; DNS provides its IP address; the browser requests the resource from the server; the server sends HTML and the browser renders it. b. Phishing. Check the link destination and the message's spelling and tone; independently contact the supposed sender using a trusted channel. c. A temperature sensor measures conditions; the microprocessor compares the reading with the threshold; an actuator moves the vent. d. An expert system uses a knowledge base and rule base, with an inference engine and interface, to apply rules to supplied facts. Machine learning adjusts a model using data rather than relying only on explicit expert rules. A flawed rule or unrepresentative data may produce a wrong decision, so human review is useful.

## Criteria

Award the stated marks for distinct correct steps or points, up to each part's allocation. Accept equivalent accurate explanations. For calculations, award method marks even when a subsequent arithmetic slip occurs. For comparisons require a distinction, not two unrelated assertions. In 5(d), credit the two approaches, two named expert-system components and one relevant limitation. Maximum 75 marks.
