## Task

1. A greenhouse uses a temperature sensor and motorised vent. Explain how the system controls temperature and evaluate one advantage and one disadvantage.
2. A hospital considers a robot for moving supplies between wards. Describe the robot's necessary characteristics and evaluate its use in this setting.
3. A plant-care system holds observations and the rules `dry AND drooping → check water` and `wet AND drooping → check drainage`. Explain the roles of its knowledge base, rule base, inference engine and interface. What result follows for wet soil and drooping leaves? Compare this with machine learning and give a limitation.

## Model

1. The sensor measures temperature; a processor compares the input to a threshold and signals an actuator to move the vent. It can respond throughout the night without a person present. A failed sensor could produce an incorrect response, so the system needs maintenance and monitoring.
2. A robot has a programmable controller, mechanical structure and electrical components including sensors and actuators. It can repeat a delivery route without staff carrying each load, but its route must remain safe around people and an obstruction or malfunction may prevent delivery. Staff must supervise and maintain it.
3. The interface receives the user's observations and presents a result. The knowledge base holds facts about plant conditions; the rule base holds the two expert rules. The inference engine applies the rules to the observations. Wet soil and drooping leaves select `check drainage`. A machine-learning model instead adjusts its model from training examples; for example, a classifier can learn from labelled leaf images. In either approach incomplete knowledge or unrepresentative examples can produce a poor recommendation, so human checking is important.

## Criteria

Connect each sensor, processor and actuator to its role, then give an advantage and a relevant limitation. For the robot, link characteristics to the delivery task and evaluate rather than simply naming benefits. For the expert system, distinguish all four components and apply the correct rule. The machine-learning comparison must state the role of data and a defensible limitation.
