# Data representation

Computers store and process text, numbers, pictures and sound as bits. Logic gates process the bits and registers hold them. Binary is base 2, denary base 10 and hexadecimal base 16. A hexadecimal digit represents exactly four bits, which makes long binary identifiers easier to read. For example, `1010 0111` is `A7`. Hexadecimal appears in MAC addresses and colour codes.

## Integers

The place values of an 8-bit unsigned number are 128, 64, 32, 16, 8, 4, 2, 1. Thus `00101101` is 32 + 8 + 4 + 1 = 45. Add binary from right to left and carry where necessary. If the result needs a ninth bit, an eight-bit unsigned register overflows. For instance `11111111 + 00000001` leaves `00000000` and loses the carry.

A logical shift moves every bit and inserts zeros at the vacant end. Bits leaving the register are lost. `00010110` shifted left twice becomes `01011000`, four times 22. A right shift divides an unsigned integer by powers of two, discarding the remainder. This arithmetic relation fails for left shifts if significant bits are lost.

In eight-bit two's complement the first place has value −128 and the remaining places have their ordinary positive values. To encode −13, write positive 13 as `00001101`, invert each bit to `11110010`, then add one: `11110011`. Check by place values: −128 + 64 + 32 + 16 + 2 + 1 = −13. The range is −128 to +127.

## Text, image and sound

A character set maps each character to a numerical code. ASCII has a smaller range than Unicode; Unicode represents characters from many languages. An image is a grid of pixels. Resolution is the number of pixels; colour depth is the bits per pixel. A 256 × 128 image at 16 bits per pixel needs 524288 bits, or 64 KiB, before metadata. Higher resolution and colour depth can improve detail and colour but increase file size.

A sound wave is sampled at intervals. Sample rate is samples per second; sample resolution is bits per sample. Increasing either gives a more accurate representation but requires more storage. A mono, uncompressed 8-second recording at 8192 samples per second and 8 bits per sample takes 524288 bits or 64 KiB before metadata.

Four bits make a nibble and eight bits make a byte. Each step from KiB to MiB, GiB, TiB, PiB and EiB is 1024 times the previous unit. Convert bits to bytes before converting bytes to KiB.

## Compression

Compression reduces file size, which can reduce storage, bandwidth and transmission time. Lossy compression removes information permanently: reducing image resolution is one example. It can suit photographs when a small file matters, but it cannot reproduce the original exactly. Lossless compression preserves all information: run-length encoding records a value and the length of each run. `AAAAABB` can be represented as `5A2B`; it works well for long repeated runs but can increase size where values change frequently.
