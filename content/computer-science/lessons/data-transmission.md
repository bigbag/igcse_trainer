# Data transmission

A sender divides a message into packets. Each packet has a header, payload and trailer. The header can contain source and destination addresses and a sequence number. The payload contains a part of the message. The trailer can hold information for error detection. Routers select routes independently, so packets can arrive in a different order. The receiver uses sequence numbers to reassemble them and can request missing or damaged packets.

Serial transmission sends bits one after another; parallel sends multiple bits at once on separate lines. Parallel links may suffer skew over long distances. Serial links need fewer wires and are suitable over longer distances. Simplex is one direction only, such as a broadcast. Half-duplex allows both directions but only one at a time, like a walkie-talkie. Full-duplex allows both at once, like a telephone call. USB is a serial interface with a standard connector and can provide power as well as transfer data. Different USB versions and connectors can limit compatibility or speed.

## Detecting errors

Interference may change, remove or add bits in transit. An even-parity byte has an even number of ones, including the parity bit. An odd-parity byte has an odd number. Data `1011010` has four ones, so its even-parity bit is 0 and its odd-parity bit is 1. Odd and even parity detect single-bit errors, but two flipped bits can preserve parity.

A parity block adds check bits to rows and columns. Here all rows and columns have even parity:

| Row | Data bits (columns 1–4) | Row parity bit |
| --- | --- | --- |
| 1 | `1011` | 1 |
| 2 | `0110` | 0 |
| 3 | `1100` | 0 |
| Column parity | `0001` | 1 |

If the receiver reads row 2 as `0100`, row 2 and column 3 both fail. For a single changed bit, their intersection locates the error. Multiple errors may give an ambiguous result or go undetected.

A checksum is calculated from data before transmission and recalculated on receipt; a mismatch indicates an error. In an echo check, the receiver sends the received data back and the sender compares it with the original. A check digit is calculated from other digits in an identifier; it can help detect an entry error, as in ISBNs and barcodes. Detection does not guarantee correction.

In automatic repeat query (ARQ), the receiver checks each received unit and sends an acknowledgement if it arrives correctly. If the sender receives no acknowledgement before a timeout, it sends that unit again. A lost acknowledgement can therefore lead to a duplicate, which the protocol must recognise.

## Encryption

Encryption transforms plaintext into ciphertext using a key. It protects confidentiality during transmission; an authorised recipient decrypts with the appropriate key. Symmetric encryption uses the same shared secret key for encryption and decryption, so that key must be shared securely. Asymmetric encryption uses a public and a private key. For confidentiality a sender encrypts using the recipient's public key, and the recipient decrypts with the matching private key. Encryption does not by itself prove that the original data was accurate.
