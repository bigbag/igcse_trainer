# Hardware

A CPU executes machine-code instructions. A microprocessor places CPU functions on one integrated-circuit chip. In a von Neumann computer, instructions and data share memory and buses. The program counter (PC) holds the address of the next instruction. The memory address register (MAR) holds an address for a memory operation; the memory data register (MDR) holds the data or instruction transferred. The current instruction register (CIR) holds the instruction being decoded. The accumulator (ACC) holds intermediate arithmetic or logic results. The control unit coordinates operations; the arithmetic logic unit (ALU) carries out arithmetic and logical operations.

In fetch, the CPU copies the address from the PC to the MAR. The MAR supplies that address to RAM on the address bus, while the control bus carries a read signal. The instruction comes back on the data bus into the MDR. The CPU copies the instruction to the CIR and advances the PC. The control unit decodes the instruction and directs its execution. For example, the ALU can add an operand to the ACC. A CPU's instruction set lists its machine-code operations. More cores can execute independent tasks in parallel. A larger cache can reduce slow memory accesses. A faster clock can permit more cycles per second. Performance also depends on the workload. An embedded system performs dedicated functions within a larger device.

## Devices and sensors

An input device sends information to the computer. An output device presents results or changes the physical environment.

| Input device | What it detects and why it is used |
| --- | --- |
| Keyboard | Key presses enter text or commands. A microphone converts sound pressure variations to a signal from which a computer can take samples. |
| Optical mouse | A sensor compares successive images of the surface to estimate movement. |
| Barcode and QR scanners | A reader detects dark and light patterns. A linear barcode encodes data across lines; a QR code uses a grid in two directions. |
| Digital camera and 2D scanner | The camera lens focuses a scene on a light sensor. A scanner uses a controlled light source and captures a flat document or image line by line. |
| 3D scanner | Distance or multiple views provide surface coordinates for a digital model. A flat photograph alone does not give these coordinates. |
| Resistive, capacitive and infrared touchscreens | Pressure brings resistive layers into contact. A finger changes the electric field on a capacitive screen. An object breaks beams on an infrared screen. |

| Output device | What it does |
| --- | --- |
| Inkjet, laser and 3D printers | Inkjet heads spray small ink droplets. A laser printer uses an electrostatic image to place toner, which heat fixes to paper. A 3D printer builds a part in layers. |
| LED and LCD screens | LED elements can emit light directly. An LCD uses liquid crystals to control light from a backlight; some LCDs use LEDs for that backlight. |
| DLP and LCD projectors | DLP uses tiny mirrors to direct light. An LCD projector uses liquid-crystal panels to control how much light passes through. |
| Speaker and actuator | A speaker moves a cone to produce sound. An actuator changes a physical state, for example by opening a valve or moving a motor. |

A sensor measures a physical quantity. Choose the sensor that measures what the controller needs:

| Sensor | Data and example use |
| --- | --- |
| Acoustic / accelerometer | Sound level for a noise monitor; change in velocity for motion detection. |
| Flow / level | Fluid volume per unit time through a pipe; height of liquid in a tank. |
| Gas / humidity / moisture | Gas concentration in air; water vapour in air; water content of soil. |
| Infrared / light / proximity | Infrared radiation to detect a warm object; brightness for automatic lighting; presence or distance for obstacle detection. |
| Magnetic field / pH / pressure / temperature | Magnetic field near a door sensor; acidity of water; force per area in a tyre; temperature inside a fridge. |

## Storage and networks

RAM is volatile working memory. ROM is non-volatile and holds startup instructions. Secondary storage retains data without power. An HDD uses magnetised platters divided into tracks and sectors. Electromagnets in a head change or detect the magnetisation. In optical media such as CD, DVD or Blu-ray, a laser reads differences in reflection from pits and lands. A recording drive uses a laser to mark a writable layer.

SSDs, SD cards and USB flash drives use non-volatile flash memory. Flash cells use transistor structures arranged as NAND or NOR. In a floating-gate cell, a control gate controls the electrical state of the floating gate. Stored charge changes the voltage at which the transistor conducts and remains after the power is off. The controller reads that difference to recover data. There are no moving parts.

Virtual memory uses secondary storage for pages moved out of RAM. It allows more working data but is slower than RAM. Cloud storage uses physical servers accessed over a network. It enables remote access but depends on a connection and a provider. Local storage can work offline but the user must maintain backups.

A network interface card (NIC) connects a device to a network. A MAC address identifies its interface and normally includes manufacturer and device codes written in hexadecimal. An IP address identifies a network location, can be static or dynamically assigned, and lets packets be routed. IPv4 has 32 bits; IPv6 has 128 bits and a much larger address space. A router forwards packets between networks and can connect a local network to the internet and assign local IP addresses.
