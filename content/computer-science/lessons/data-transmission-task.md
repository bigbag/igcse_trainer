## Task

A monitoring device sends short readings to a control centre across a long cable. The centre may also send occasional configuration data back, but not while a reading is being sent. Compare suitable transmission methods and recommend a combination. Explain one drawback.

## Model

Use serial transmission because one bit follows another on a link that needs fewer data wires; parallel transmission sends several bits at once and differences in arrival times can cause skew over a long cable. Use half-duplex because both ends can transmit but only one at a time. Simplex cannot carry the configuration data back, while full-duplex allows both directions at once and is not needed for this requirement. Half-duplex may delay a configuration message until a reading finishes; its suitability depends on how urgent the messages are.

## Criteria

Distinguish the number of simultaneous bit channels from the permitted direction of traffic. Apply both distinctions to the scenario, give a reason for the chosen methods and include a relevant limitation. Accept a justified alternative if it addresses both directions and the cable's requirements.
