chapters.push("Semiconductors", "Analog electronics", "Digital electronics");
lessons.push(
  {
    id: "carriers",
    title: "Electrons and holes",
    definition:
      "When an electron moves into an empty spot, the vacancy moves the other way. This vacancy is called a hole. In a solid it is an empty electron state in a nearly full band of states. It behaves like a mobile positive charge.",
    heading: "Following a vacancy",
    concept:
      "Imagine five neighboring sites with one missing electron. An electron moves into the empty site from the right. The vacancy now sits one place farther right, even though the electron moved left.",
    figure: "holeSteps",
    caption:
      "Advance one step at a time. The filled circles show electrons. Each step shifts the outlined hole to the right while the electron count stays at four.",
    theory: "Counting missing electrons",
    rule: "Q = +ne",
    explanation:
      "Here n counts holes relative to a filled band and e is the magnitude of the electron charge. Two holes contribute +2e, about +3.20 × 10⁻¹⁹ C, to the mobile charge.",
    derivation:
      "Removing one electron subtracts its charge of −e. The change is 0 − (−e) = +e. Repeating this n times gives +ne.",
    practical:
      "Adding selected impurities to silicon is called doping. Donors supply extra electrons in n-type material. Acceptors create holes in p-type material. Fixed ion charges balance the mobile charge in neutral bulk material.",
    question:
      "After four steps, has one electron traveled all the way across the row?",
    answer:
      "No. Four different electrons each moved one site left. Following the vacancy lets us describe those four moves as one hole traveling four sites right.",
    refs: { definition: ["advHole"], practical: ["advDoping"] },
  },
  {
    id: "junction",
    title: "The p–n junction",
    definition:
      "One side of a semiconductor has many mobile holes (p-type). The other has many mobile electrons (n-type). The boundary where they meet is a p–n junction. A region with few mobile carriers forms around the boundary.",
    heading: "Changing the barrier",
    concept:
      "Near the boundary, electrons diffuse into the p side and holes diffuse into the n side. Recombination leaves a region of exposed fixed ions. Their electric field opposes further diffusion.",
    figure: "pnBias",
    caption:
      "The shaded band marks the depletion region. Forward bias narrows it and reverse bias widens it. The widths illustrate the direction of change only.",
    theory: "Bias polarity",
    rule: "Vᴅ = Vₚ − Vₙ",
    explanation:
      "Bias is the externally applied voltage. If the p side is at 1.0 V and the n side is at 0.4 V, the applied voltage is +0.6 V. This forward bias lowers the barrier to carrier injection.",
    derivation:
      "Choose the n contact as the reference. Subtract its potential from both contact potentials. The n contact becomes zero, and the p contact reads Vₚ − Vₙ.",
    practical:
      "At zero applied voltage the internal field still exists. Current caused by the field balances current caused by diffusion, so the net current at equilibrium is zero.",
    question: "If both contacts rise by 2 V, what happens to the bias?",
    answer:
      "The difference remains 0.6 V. Raising both contacts by the same amount leaves the junction bias unchanged.",
    refs: {
      definition: ["advDevices"],
      concept: ["advPn"],
      practical: ["advDevices"],
    },
  },
  {
    id: "diode",
    title: "Diodes and forward voltage",
    definition:
      "A diode has two connections. It lets current pass much more easily one way than the other. Forward conventional current runs from anode to cathode.",
    heading: "Estimating the current",
    concept:
      "A simple silicon diode model assumes a 0.7 V drop while conducting and zero current below that drop. The model omits leakage and reverse breakdown. A real diode has a gradual transition.",
    figure: "diodeDrop",
    caption:
      "Raise the input Vᵢ past 0.7 V. The diode drop Vᴅ stays at 0.7 V. The remaining voltage Vᵣ across resistor R drives current I in the direction of the arrow.",
    theory: "A constant-drop model",
    rule: "I = (Vᵢ − 0.7 V) / R",
    explanation:
      "Above 0.7 V, subtract the diode drop Vᴅ from the input Vᵢ to find Vᵣ. Divide Vᵣ by R to get the current I. At or below 0.7 V, the diode takes the whole input and I = 0.",
    derivation:
      "The input equals the diode drop plus the resistor drop. Substitute 0.7 V and IR to obtain Vᵢ = 0.7 V + IR. Subtract 0.7 V and divide by R.",
    practical:
      "A datasheet gives forward voltage at a specified current and temperature. For a more accurate estimate, find the point on its current–voltage curve that also satisfies the resistor equation.",
    question: "At an input of 0.5 V, should the model predict −0.2 mA?",
    answer:
      "No. The conducting equation does not apply there. The model gives zero current, so the resistor drops zero volts and the diode takes the full 0.5 V.",
    refs: {
      definition: ["advDevices"],
      concept: ["advDiode"],
      practical: ["advDiode"],
    },
  },
  {
    id: "bjt",
    title: "Bipolar junction transistors",
    definition:
      "A bipolar junction transistor (BJT) has three terminals called the base, collector and emitter. A small change in base current can produce a much larger change in collector current. In the forward-active range the two currents are approximately proportional.",
    heading: "Accounting for all three currents",
    concept:
      "In the NPN example, conventional current enters the collector and base and leaves the emitter. Assume an external circuit maintains forward-active operation. Change the base current and follow both larger currents.",
    figure: "npnCurrents",
    caption:
      "The emitter arrow points out of the NPN transistor. The emitter carries the collector current plus the smaller base current.",
    theory: "DC current gain",
    rule: "I꜀ ≈ βIʙ",
    explanation:
      "β is the ratio of collector to base current at an operating point. For β = 100 and a base current of 20 µA, the collector current is 2 mA. The emitter carries 2.02 mA.",
    derivation:
      "Multiply β = I꜀ / Iʙ by the base current. Then apply current conservation. The outgoing emitter current equals the two incoming currents, so Iₑ = (β + 1)Iʙ.",
    practical:
      "Gain varies between devices and with operating conditions. If a load limits the current below the predicted value, the transistor can enter saturation and the fixed-gain estimate fails.",
    question:
      "A transistor carries 1.5 mA at the collector and 15 µA at the base. What is the emitter current?",
    answer:
      "Convert 15 µA to 0.015 mA. The emitter carries 1.5 mA + 0.015 mA = 1.515 mA.",
    refs: { definition: ["advDevices", "advBjt"], explanation: ["advBjt"] },
  },
  {
    id: "mosfet",
    title: "MOSFETs as switches",
    definition:
      "Think of a MOSFET as a switch with three connections. The voltage between the gate and source controls how easily current passes between drain and source. An enhancement-mode n-channel MOSFET can act as a switch to ground.",
    heading: "Pulling an output low",
    concept:
      "A pull-up resistor connects the drain to 3 V. The source sits at 0 V. Model the transistor as an open switch at 0 V gate drive and an ideal closed switch at 3 V gate drive.",
    figure: "fetPull",
    caption:
      "With the switch open, no current flows and the output rises to 3 V. Closing the switch pulls the output to 0 V and puts 3 V across the resistor.",
    theory: "The gate reference",
    rule: "Vɢꜱ = Vɢ − Vꜱ",
    explanation:
      "The controlling voltage is the gate potential relative to the source. In the closed state of this model the gate-to-source voltage is 3 V, and 3 V / 1 kΩ = 3 mA flows through the resistor.",
    derivation:
      "Measure gate and source relative to the same ground. Subtract the source reading from the gate reading to obtain the voltage across the gate and source terminals.",
    practical:
      "A real conducting MOSFET has finite resistance. The threshold indicates the onset of conduction. To estimate voltage drop, use an on-resistance specified at the actual gate drive.",
    question:
      "If the gate stays at 3 V and the source rises to 2 V, what gate-to-source voltage remains?",
    answer:
      "Only 1 V remains. The two-state example gives no prediction for how strongly a real device conducts at that voltage.",
    refs: { definition: ["advSwitch"], concept: ["advSwitch"] },
  },
  {
    id: "gain",
    title: "Voltage gain",
    definition:
      "If the input rises by one volt and the output rises by three, the voltage gain is three. Divide the output change by the input change to find it. A linear amplifier scales a signal by the same factor throughout its operating range.",
    heading: "Comparing two amplitudes",
    concept:
      "The dashed input has a peak amplitude of 0.5 V. The solid output is an amplified copy. The model assumes positive gain, zero offset and enough output range for the whole waveform.",
    figure: "ampSignal",
    caption:
      "Change gain while watching the peaks. The height changes, but corresponding zero crossings stay aligned because this model introduces no delay.",
    theory: "A ratio without units",
    rule: "A = ΔVₒ / ΔVᵢ",
    explanation:
      "With a 0.5 V peak input and a 2 V peak output, gain is 2 V / 0.5 V = 4. Both quantities use volts, so the units cancel. Engineers also write 4 V/V.",
    derivation:
      "If a linear stage obeys Vₒ = A × Vᵢ + B, subtract two measurements. The constant offset B cancels. This leaves ΔVₒ = A × ΔVᵢ.",
    practical:
      "A sensor changes by 20 mV per degree. A stage with gain 5 changes the output by 100 mV per degree. The amplifier draws the energy needed to drive its load from a power supply.",
    question:
      "Can you use peak-to-peak values to find the gain of these sine waves?",
    answer:
      "Yes. The same factor of two converts each peak amplitude to peak-to-peak amplitude. Here 4 V divided by 1 V still gives 4.",
    refs: { definition: ["advGain"], explanation: ["advGain"] },
  },
  {
    id: "clipping",
    title: "Clipping and output swing",
    definition:
      "When an amplifier reaches its limit, the tops or bottoms of the wave flatten. This is clipping. Output swing describes the range of voltages the output can deliver under specified conditions.",
    heading: "Finding the first flat peak",
    concept:
      "This model has a voltage gain of 3 and hard output limits of −3 V and +3 V. The dashed curve shows the output a perfectly linear amplifier would produce. The solid trace stops at each limit.",
    figure: "ampLimit",
    caption:
      "Increase the input above 1 V peak. The flat sections get longer even though the output peak cannot rise above 3 V.",
    theory: "Largest undistorted input",
    rule: "Vᵢ,ₘₐₓ = Vₗᵢₘ / |A|",
    explanation:
      "For a centered sine wave and equal positive and negative limits, divide the output amplitude limit by the gain magnitude. Here 3 V / 3 = 1 V peak.",
    derivation:
      "A sine wave with peak input B requests a peak output of |A| × B. At the onset of clipping that value equals the output limit. Divide both sides by |A|.",
    practical:
      "A real amplifier may reach different positive and negative limits. Load current can reduce the available swing. Check the output swing specification at the intended load.",
    question:
      "A stage can swing from −2 V to +4 V. What is the largest zero-centered sine wave it can deliver?",
    answer:
      "2 V peak. A larger symmetric wave would reach the negative limit first. Shifting the center to +1 V would allow 3 V peak.",
    refs: { definition: ["advClip"], practical: ["advClip"] },
  },
  {
    id: "follower",
    title: "The voltage follower",
    definition:
      "A voltage follower copies the input voltage at its output. It uses an operational amplifier with voltage gain close to one. It can supply current to a load while drawing very little current from its signal source.",
    heading: "Returning the output to the input",
    concept:
      "An operational amplifier, or op-amp, amplifies the voltage at its + input relative to its − input. Connecting the output back to the − input creates negative feedback. If the output rises too far, the input difference drives it back down.",
    figure: "ampBuffer",
    caption:
      "Reduce the load resistance. The ideal output stays at 2 V while the amplifier supplies more current. Its power connections are omitted.",
    theory: "Unity gain",
    rule: "Vₒ ≈ Vᵢ",
    explanation:
      "Assume a stable follower operating within its input, output and current limits. A 2 V input then gives about 2 V across a 2 kΩ load. The load draws 1 mA from the amplifier.",
    derivation:
      "Let A be the op-amp gain before feedback. The follower obeys Vₒ = A(Vᵢ − Vₒ). Collecting output terms gives Vₒ / Vᵢ = A / (1 + A), which approaches one for large positive A.",
    practical:
      "A sensor with appreciable source resistance can lose voltage when connected directly to a load. An ideal follower draws zero input current, eliminating the extra drop across the source resistance.",
    question:
      "How much current does a 500 Ω load draw at a follower output of 2 V?",
    answer:
      "2 V / 500 Ω = 4 mA. The follower can maintain 2 V only if it can supply that current.",
    refs: {
      definition: ["advOpamps"],
      concept: ["advFeedback"],
      practical: ["advFeedback"],
    },
  },
  {
    id: "noninverting",
    title: "Noninverting amplifiers",
    definition:
      "When the input rises, the output rises with it. A noninverting op-amp circuit applies the signal to the + input and feeds a fraction of the output back to the − input. Its output follows the input polarity.",
    heading: "Choosing the feedback fraction",
    concept:
      "The 1 kΩ resistor and the feedback resistor Rf form a voltage divider. Negative feedback drives the output until the midpoint nearly matches the 0.5 V signal, assuming stable linear operation and negligible input current.",
    figure: "ampPositive",
    caption:
      "Raise Rf. The divider returns a smaller fraction of the output, so the amplifier must raise its output to keep the − input at 0.5 V.",
    theory: "Closed-loop gain",
    rule: "A = 1 + Rf / Rg",
    explanation:
      "Rg connects the − input to ground. With Rg = 1 kΩ and Rf = 3 kΩ, the gain is 4. A 0.5 V input produces 2 V. One quarter of 2 V returns to the − input.",
    derivation:
      "The divider gives V₋ = Vₒ × Rg / (Rf + Rg). Set V₋ equal to Vᵢ in the ideal feedback model. Rearranging gives Vₒ / Vᵢ = (Rf + Rg) / Rg.",
    practical:
      "A direct wire in place of Rf returns all the output to the − input. The formula then gives unity gain, just like the voltage follower.",
    question: "What Rf gives a gain of 6 with Rg = 1 kΩ?",
    answer:
      "Subtract one from the desired gain, then multiply by Rg. Rf = 5 × 1 kΩ = 5 kΩ.",
    refs: {
      definition: ["advOpamps"],
      concept: ["advDivided"],
      explanation: ["advOpamps"],
    },
  },
  {
    id: "inverting",
    title: "Inverting amplifiers",
    definition:
      "When the input rises, the output falls. An inverting amplifier feeds a signal through a resistor to the − input of an op-amp.",
    heading: "Following the resistor current",
    concept:
      "The + input is grounded. With stable negative feedback in the linear range, the − input sits near 0 V. This node is called a virtual ground. Negligible current enters the op-amp input, so the resistor currents must balance.",
    figure: "ampNegative",
    caption:
      "Change the input sign. The output changes sign too, keeping the junction between the two resistors near 0 V. The model assumes a supply that permits both polarities.",
    theory: "A negative gain",
    rule: "A = −Rf / Ri",
    explanation:
      "Ri is the input resistor and Rf is the feedback resistor. With Ri = 1 kΩ and Rf = 3 kΩ, a +0.5 V signal produces −1.5 V. The current through each resistor is 0.5 mA.",
    derivation:
      "Current into the junction through Ri is Vᵢ / Ri. Current leaving through Rf is (0 − Vₒ) / Rf. Set them equal and rearrange to obtain Vₒ = −Vᵢ × Rf / Ri.",
    practical:
      "The source sees Ri leading to a node held near zero. This stage therefore draws signal current from its source even though the ideal op-amp input itself draws none.",
    question:
      "If both resistor values double, what changes at an input of +0.5 V?",
    answer:
      "The ratio stays at 3, so the output remains −1.5 V. Doubling the input resistance halves the current to 0.25 mA.",
    refs: {
      definition: ["advOpamps"],
      concept: ["advFeedback"],
      explanation: ["advOpamps"],
    },
  },
  {
    id: "binary",
    title: "Binary place values",
    definition:
      "Binary is a base-two number system. Each digit, or bit, has the value 0 or 1. For whole numbers starting at zero, read the places from right to left as ones, twos, fours, eights and so on.",
    heading: "Building a four-bit number",
    concept:
      "Start at the right with the ones place. The next three places count twos, fours and eights. A 1 includes the weight in the sum and a 0 leaves it out.",
    figure: "binaryPlaces",
    caption:
      "Change the value from 7 to 8. Three low bits turn off as the eights bit turns on. The number increases by just one.",
    theory: "Weighted sum",
    rule: "N = 8b₃ + 4b₂ + 2b₁ + b₀",
    explanation:
      "The bits b₃ through b₀ represent the four places from left to right. For 1011₂ the sum is 8 + 0 + 2 + 1 = 11 in decimal.",
    derivation:
      "Two ones make one two. Two twos make one four, and two fours make one eight. Weighting each digit by 2 raised to its position gives 1, 2, 4 and 8, counting from position zero.",
    practical:
      "A four-bit unsigned field has 16 possible patterns. Zero uses one of those patterns, so the largest value is 15. The next number, 16, needs a fifth bit.",
    question: "Which bits represent decimal 13?",
    answer:
      "Choose 8, leaving 5. Choose 4, leaving 1. Skip 2 and choose 1. The four bits are 1101₂.",
    refs: { definition: ["advBinary"], explanation: ["advBinary"] },
  },
  {
    id: "gates",
    title: "AND and OR gates",
    definition:
      "A logic gate follows a rule to turn one or more input bits into a single answer, 0 or 1. A two-input AND gate gives 1 only when both inputs are 1. An OR gate gives 1 when at least one input is 1.",
    heading: "Reading a truth table",
    concept:
      "A truth table lists one row for every possible input combination. For two inputs A and B, each can take two values, giving four rows. Compare the output columns for the same pair of inputs.",
    figure: "logicPair",
    caption:
      "Set only one input to 1. The OR output is 1 while the AND output is 0. With equal inputs these two gates agree.",
    theory: "Counting combinations",
    rule: "Rows = 2ⁿ",
    explanation:
      "With n independent input bits, the first bit has two possible values. For each of those, the second offers another two. A third bit doubles four rows to eight.",
    derivation:
      "Start with one empty pattern. Appending a bit creates two extensions of every pattern, one ending in 0 and one ending in 1. Repeating n times gives 2ⁿ patterns.",
    practical:
      "Suppose an indicator should light when either of two buttons is pressed, including when both are pressed. Assign 1 to a pressed button and combine the two inputs with OR.",
    question:
      "Which gate lights the indicator only while both buttons are pressed?",
    answer: "AND. Only the row A = 1, B = 1 has a high AND output.",
    refs: { definition: ["advGates"], concept: ["advGates"] },
  },
  {
    id: "xor",
    title: "Exclusive OR and inversion",
    definition:
      "An exclusive OR gate (XOR) tests whether two bits are different. If they differ, the answer is 1. If they match, it is 0. A NOT gate inverts a single bit, turning 0 into 1 and 1 into 0.",
    heading: "Making inversion optional",
    concept:
      "Treat A as a data bit and B as a control bit. First hold B at 0 and change A. Then hold B at 1 and repeat. Compare the selected input with the XOR output.",
    figure: "logicXor",
    caption:
      "B = 0 passes A through unchanged. B = 1 inverts A. In the last row, inclusive OR and exclusive OR give different answers.",
    theory: "Detecting a mismatch",
    rule: "Y = A ⊕ B",
    explanation:
      "The symbol ⊕ denotes XOR. For A = 1 and B = 1 the inputs match, so Y = 0. For A = 0 and B = 1 they differ, giving Y = 1.",
    derivation:
      "There are two ways to differ. Either A is 1 and B is 0, or A is 0 and B is 1. Combining those two cases with OR gives the four rows of XOR.",
    practical:
      "Apply XOR to corresponding bits of two words. Comparing 1010₂ with 1001₂ gives 0011₂. The two 1s mark exactly the positions that differ.",
    question: "What happens if you XOR a bit with 1 twice?",
    answer:
      "The original bit returns. The first operation flips the bit and the second flips it back.",
    refs: { definition: ["advGates"], practical: ["advGates"] },
  },
  {
    id: "adder",
    title: "A one-bit half-adder",
    definition:
      "In binary, 1 plus 1 is written 10. A half-adder produces both digits. The right digit is the sum bit S and the left digit is the carry bit C. It has no input for a carry from a previous column.",
    heading: "Splitting a result into two bits",
    concept:
      "The largest result is 1 + 1 = 2. In binary, 2 is written 10₂. A circuit needs two output wires to distinguish this result from zero and one.",
    figure: "logicSum",
    caption:
      "Set both inputs to 1. The carry goes high and the sum falls to zero. Read the carry first to form the two-bit result.",
    theory: "Checking the arithmetic",
    rule: "A + B = 2C + S",
    explanation:
      "XOR produces the low bit S. AND produces the carry C. With A = 1 and B = 1, the result has C = 1 and S = 0, giving 2 × 1 + 0 = 2.",
    derivation:
      "The sum bit is 1 for an odd total. Among 0, 1 and 2, only 1 is odd, which occurs when the inputs differ. The carry marks totals of at least two, possible only when both bits are 1.",
    practical:
      "In a longer addition, each higher column must also accept the previous column’s carry. A circuit that adds those three bits is called a full adder.",
    question: "Could OR replace XOR if we kept the carry output?",
    answer:
      "No. Adding 1 and 1 would give C = 1 and S = 1. That encodes 3, one more than the correct total.",
    refs: { definition: ["advAdder"], explanation: ["advAdder"] },
  },
  {
    id: "latch",
    title: "Storing a bit with a D latch",
    definition:
      "A D latch is a tiny memory with room for one bit. Its enable input controls when that memory can change. While enable E is 1 the output Q follows the data input D. While E is 0 the latch holds its previous output.",
    heading: "Reading a timing diagram",
    concept:
      "Read the three traces from left to right. The model starts with Q = 0. Each shaded interval shows when the latch is transparent and D can change Q. The dashed cursor samples the middle of one interval.",
    figure: "latchTime",
    caption:
      "Compare steps 3 and 4. Data falls to 0 while enable stays low. The output holds 1 until the latch opens again.",
    theory: "State depends on history",
    rule: "Qₙₑₓₜ = E·D + (¬E)·Q",
    explanation:
      "Here a dot means AND, the plus sign means OR and ¬ means NOT. At step 4, E = 0 and D = 0. The stored Q is 1, so the next output is also 1.",
    derivation:
      "When E = 1, the term E·D passes D and the second term is zero. When E = 0, the first term is zero and the second passes the previous Q.",
    practical:
      "An ideal timing diagram omits propagation delays. Real latches require data to be stable for specified intervals around the closing transition. These intervals are called setup time and hold time.",
    question:
      "Can two latches with identical current inputs have different outputs?",
    answer:
      "Yes. When both are disabled, one can retain a previous 0 and the other a previous 1. Their histories determine their outputs.",
    refs: { definition: ["advLatch"], practical: ["advSequential"] },
  },
);
