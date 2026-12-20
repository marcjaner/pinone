const chapters = [
  "Electricity",
  "Circuits",
  "Components",
  "The workbench",
  "Signals",
];
const lessons = [
  {
    id: "charge",
    title: "Electric charge",
    definition:
      "Electric charge is a property of matter that can make objects pull toward each other or push apart. Its SI unit is the coulomb (C).",
    heading: "A charge imbalance",
    concept:
      "Protons carry positive charge. Electrons carry negative charge of equal magnitude. An object with equal numbers of both is electrically neutral.",
    figure: "transfer",
    caption:
      "Each electron that leaves the left object adds one negative charge to the right. The dashed circles show where those electrons started.",
    theory: "Counting electrons",
    rule: "Q = −ne",
    explanation:
      "An electron carries charge −e. The elementary charge e is exactly 1.602 176 634 × 10⁻¹⁹ C. If an initially neutral object gains five electrons, its charge becomes approximately −8.01 × 10⁻¹⁹ C.",
    practical:
      "When a balloon rubs against hair, electrons can move between the two materials. The material that loses electrons becomes positive. The protons stay bound in their nuclei.",
    question:
      "Two isolated neutral objects exchange 12 electrons. What is the combined charge?",
    answer:
      "Zero. One object loses 12 negative charges and the other gains them. Charge moves between the objects and the total is conserved.",
    refs: {
      definition: ["coreCharge"],
      explanation: ["coreConstant"],
    },
    derivation:
      "Start with equal numbers of protons and electrons. Their charges cancel in pairs. Each extra electron contributes −e, so n excess electrons contribute Q = −ne. Losing n electrons instead gives Q = +ne.",
  },
  {
    id: "current",
    title: "Electric current",
    definition:
      "Electric current is how much charge passes a point in a circuit each second. One ampere (A) means one coulomb per second.",
    heading: "Counting charge in a wire",
    concept:
      "Imagine drawing a line across a wire. Count the net charge that crosses the line during a measured interval. A shorter interval for the same charge means a larger average current.",
    figure: "flow",
    caption:
      "Six packets of 1 C each cross the dashed line. On the time axis, each tall mark records a crossing. Double the interval from 3 s to 6 s and the average current halves.",
    theory: "Average current",
    rule: "I = ΔQ / Δt",
    explanation:
      "ΔQ is the net charge transferred and Δt is the elapsed time. The symbol Δ means a change in a quantity. If 6 C crosses the line in 3 s, the average current is 6 C / 3 s = 2 A.",
    practical:
      "Conventional current points in the direction positive charge would move. In a metal the moving electrons drift in the opposite direction. In a steady single loop, the current is the same on both sides of a lamp.",
    question:
      "A sensor draws a constant 2 mA for 10 seconds. How much charge passes through it?",
    answer:
      "Multiply current by time. 0.002 A × 10 s = 0.020 C, or 20 mC. The sensor transfers energy while the charge continues around the loop.",
    refs: {
      definition: ["coreCurrent"],
      practical: ["coreCurrent"],
    },
    derivation:
      "For a steady current I, each second carries I coulombs past the counting point. In Δt seconds the total is ΔQ = I × Δt. Divide by Δt to find the constant current that would carry the same charge in the same interval. This is the average, even if the actual rate varies.",
  },
  {
    id: "voltage",
    title: "Voltage",
    definition:
      "Think of voltage as the electrical push between two points. Its precise name is electric potential difference. One volt (V) corresponds to one joule of energy per coulomb of charge.",
    heading: "Choosing a reference",
    concept:
      "A voltmeter compares the potential at its positive probe with the potential at its negative probe. Call these points A and B. With both potentials measured relative to the same reference, subtract B from A.",
    figure: "potential",
    caption:
      "Set A and B to the same potential. The meter reads zero even when both points are above the reference.",
    theory: "Energy per charge",
    rule: "V = ΔE / Q",
    explanation:
      "Here ΔE is the change in electric potential energy of charge Q. Moving +2 C through a rise of 3 V increases its potential energy by 6 J.",
    practical:
      "A disconnected battery maintains a voltage between its terminals while no current flows through an external circuit. Closing a path through a resistor allows charge to circulate and energy to transfer to the resistor.",
    question:
      "A is at 1 V and B is at 4 V. What happens when you swap the probes?",
    answer:
      "The initial reading is 1 V − 4 V = −3 V. Reversing the probes gives +3 V. Only the order of the measurement changed.",
    refs: {
      definition: ["corePotential"],
      concept: ["coreMeters"],
    },
    derivation:
      "At each point, divide the potential energy of the same nonzero test charge by its charge Q. Subtract the potential at B from the potential at A. Since Q is constant, the result is the change in energy from B to A divided by Q, or ΔE / Q.",
  },
  {
    id: "resistance",
    title: "Resistance and Ohm’s law",
    definition:
      "With the same voltage, a higher resistance means less current. At a nonzero current, the resistance of a component is the ratio of the voltage across it to the current through it. Its unit is the ohm (Ω).",
    heading: "A resistor in a loop",
    concept:
      "For an ohmic resistor at constant temperature, doubling the voltage doubles the current. Keep the resistance fixed and compare two supply voltages below.",
    figure: "ohm",
    caption:
      "The dot marks the operating point. A higher resistance makes the current–voltage line less steep.",
    theory: "Calculating current",
    rule: "I = V / R",
    explanation:
      "V is the potential difference in volts and R is the resistance in ohms. The prefix k means 1,000 and m means one thousandth. A 3 V supply across 1 kΩ gives 3 V / 1,000 Ω = 0.003 A, or 3 mA.",
    practical:
      "A fixed resistor can limit current in a circuit. An LED has a curved current–voltage relationship, so one constant resistance cannot describe it over its full range.",
    question: "How can you double the voltage and keep the same current?",
    answer:
      "Double the resistance as well. At 6 V and 2 kΩ the current is still 3 mA. The power dissipated by the resistor doubles.",
    refs: {
      definition: ["coreResistance"],
      concept: ["coreOhm"],
    },
    derivation:
      "For an ohmic resistor the ratio V / I stays constant as you change the voltage. Call that constant R. Multiply by I to get V = IR, then divide by the positive resistance R to get I = V / R.",
  },
  {
    id: "power",
    title: "Power and energy",
    definition:
      "Power tells you how quickly energy moves or changes form. One watt (W) is one joule per second.",
    heading: "Heating a resistor",
    concept:
      "Each coulomb passing through a resistor transfers energy to it. Raising the voltage across a fixed resistor increases both the energy per coulomb and the number of coulombs passing each second.",
    figure: "power",
    caption:
      "Double the voltage and watch the power increase by a factor of four. The curve assumes constant resistance.",
    theory: "From watts to joules",
    rule: "P = VI = V² / R",
    explanation:
      "For steady direct current (DC), multiply the voltage drop V by the current I to find absorbed power P. At 5 V across 100 Ω the current is 50 mA, so the resistor dissipates 5 V × 0.050 A = 0.25 W.",
    practical:
      "Energy equals power multiplied by time for a constant load. A device drawing 2 W for 3 hours uses 6 Wh. Multiplying by 3,600 seconds per hour gives 21,600 J.",
    question:
      "Two devices both use 10 J. One takes 2 s and the other 5 s. Which draws more average power?",
    answer:
      "The first averages 5 W and the second 2 W. Equal amounts of energy can be transferred at different rates.",
    refs: {
      definition: ["corePower"],
      derivation: ["corePower"],
    },
    derivation:
      "A voltage drop V transfers V joules per coulomb. A current I carries I coulombs per second. Their product VI is energy per second, or power. For a resistor, substitute I = V / R to get V² / R, or substitute V = IR to get I²R.",
  },
  {
    id: "schematics",
    title: "Reading schematics",
    definition:
      "A schematic is a drawing that uses symbols for parts and lines for wires to describe the electrical connections in a circuit.",
    heading: "Following a path",
    concept:
      "Start at the longer line of the cell symbol, its positive terminal. Follow the wire through the switch and resistor, then back to the shorter line. A gap at the switch interrupts the path.",
    figure: "switch",
    caption:
      "Close the switch to complete the loop. The rectangle represents a resistor and the arrow indicates conventional current when the loop is closed.",
    theory: "Recognizing a node",
    rule: "V(A) − V(B) = 0 V",
    explanation:
      "A node consists of points connected by ideal wire. A and B on one uninterrupted wire have the same potential, even if the drawing places them far apart.",
    practical:
      "Redraw the loop with the resistor on the opposite side of the page. Match each component terminal to its original node. If the connections are unchanged, the drawings describe the same circuit.",
    question: "Does an open switch always have zero voltage across it?",
    answer:
      "No. In this open loop the current is zero, so the resistor drops zero volts. The full cell voltage appears across the switch.",
    refs: {
      definition: ["coreSchematic"],
      explanation: ["coreNodes"],
    },
    derivation:
      "Model the wire from A to B as a resistor of zero ohms. With any finite current, the voltage drop I × 0 Ω is zero. This argument applies along the wire and stops at a component or an open switch.",
  },
  {
    id: "series",
    title: "Series circuits",
    definition:
      "Components are in series when they sit one after the other on a single path, so the same current passes through each.",
    heading: "One path for charge",
    concept:
      "In steady operation, charge cannot accumulate at the junction between two series resistors. The same current passes through both, so the larger resistance has the larger voltage drop.",
    figure: "series",
    caption:
      "Change one resistor. Both voltage drops change because the current through the entire loop changes.",
    theory: "Equivalent resistance",
    rule: "R = R₁ + R₂",
    explanation:
      "A 1 kΩ resistor and a 2 kΩ resistor in series present 3 kΩ to the supply. With 6 V applied, the loop current is 2 mA. The drops are 2 V and 4 V.",
    practical:
      "A chain of identical resistors divides the supply voltage equally if nothing else draws current from the junctions. For example, three equal resistors split a 6 V supply into three 2 V drops.",
    question:
      "What happens to the current if you add a third 3 kΩ resistor in series?",
    answer:
      "The total rises to 6 kΩ. The 6 V supply now drives 1 mA, half the original current.",
    refs: {
      definition: ["coreSeries"],
      derivation: ["coreLaws"],
    },
    derivation:
      "Around the loop the supply voltage equals the two drops added together. Both resistors carry I, so V = IR₁ + IR₂ = I(R₁ + R₂). A single resistor must give the same V at the same I. Its resistance is R₁ + R₂.",
  },
  {
    id: "parallel",
    title: "Parallel circuits",
    definition:
      "Components are in parallel when both ends of each component connect to the same pair of electrical points, called nodes. Each branch has the same voltage across it.",
    heading: "One voltage across two paths",
    concept:
      "Each branch sees the full supply voltage. At a fixed voltage the lower resistance draws the greater current. The supply delivers the sum of the two branch currents.",
    figure: "parallel",
    caption:
      "Change the second branch. With an ideal supply, the current in the first branch stays constant.",
    theory: "Equivalent resistance",
    rule: "1 / R = 1 / R₁ + 1 / R₂",
    explanation:
      "Two 2 kΩ resistors in parallel each draw 3 mA from 6 V. The combined 6 mA corresponds to a single 1 kΩ resistor.",
    practical:
      "For a fixed supply voltage, adding a branch increases the total current. Check your calculation against the smaller resistor. For two positive finite resistances, the parallel combination must be smaller than either.",
    question:
      "What happens if one of two equal parallel branches is disconnected?",
    answer:
      "The remaining branch still sees the supply voltage. Its current stays the same and the total current halves.",
    refs: {
      definition: ["coreSeries"],
      derivation: ["coreLaws"],
    },
    derivation:
      "The supply current is the sum of the branch currents. With the same voltage V across both branches, V / R = V / R₁ + V / R₂. Divide by a nonzero V. For two resistors, combining fractions also gives R = R₁R₂ / (R₁ + R₂).",
  },
  {
    id: "kirchhoff",
    title: "Kirchhoff’s laws",
    definition:
      "Follow the wires to a point where a path splits or joins another. This point is a junction. Kirchhoff’s current law states that the total current entering a junction equals the total leaving it when charge does not accumulate there.",
    heading: "Checking a junction",
    concept:
      "A junction with two outgoing paths splits the incoming current between them. The split depends on the branches. Counting arrows alone cannot tell you the size of each current.",
    figure: "junction",
    caption:
      "Set the upper path to 2 mA. The lower path carries the remaining 3 mA. Increase the upper current by 1 mA and the lower current falls by exactly 1 mA.",
    theory: "Checking a loop",
    rule: "Σ ΔV = 0",
    explanation:
      "Kirchhoff’s voltage law says the signed voltage changes around a closed loop add to zero in these DC circuits. Count a rise as positive and a drop as negative. The symbol Σ means to add all the terms.",
    practical:
      "Walk around a loop with a 9 V source and two resistor drops of 4 V and 5 V. The sum is +9 − 4 − 5 = 0 V. Walking in reverse flips all three signs and still gives zero.",
    question:
      "You assume 4 mA enters a junction, 6 mA leaves, and an unknown current also leaves. What is the unknown current?",
    answer:
      "4 = 6 + I gives I = −2 mA. The minus sign tells you that 2 mA actually enters the junction.",
    refs: {
      definition: ["coreLaws"],
      explanation: ["coreLaws"],
    },
    derivation:
      "Walk from A to B to C and back to A. Add the three changes in potential. In (V₂ − V₁) + (V₃ − V₂) + (V₁ − V₃), each potential occurs once with each sign, so the sum vanishes. Here V₁, V₂ and V₃ are the potentials at A, B and C.",
  },
  {
    id: "divider",
    title: "Voltage dividers",
    definition:
      "Two resistors in a row share the supply voltage. Measure across just one to get a fraction of the total. This arrangement is a voltage divider.",
    heading: "Taking an output from the midpoint",
    concept:
      "Measure the junction relative to the bottom terminal. The result is the voltage across the lower resistor R₂. Raising R₂ increases its share of the total resistance.",
    figure: "divider",
    caption:
      "Set both resistors to the same value. The midpoint sits at half the input voltage regardless of their common resistance.",
    theory: "The unloaded divider",
    rule: "Vₒ = Vᵢ × R₂ / (R₁ + R₂)",
    explanation:
      "Vᵢ is the input voltage. Vₒ is the output measured across R₂. With a 6 V input, 1 kΩ above and 2 kΩ below, the output is 6 V × 2 / (1 + 2) = 4 V. It must lie between 0 V and 6 V.",
    practical:
      "Connecting a 2 kΩ load across the lower 2 kΩ resistor reduces the lower equivalent resistance to 1 kΩ. The output falls to 3 V. This is called loading.",
    question:
      "How would you obtain one quarter of the input voltage with an unloaded divider?",
    answer:
      "Choose R₁ three times as large as R₂. For instance, 3 kΩ above and 1 kΩ below give 1.5 V from 6 V.",
    refs: {
      definition: ["coreDivider"],
      practical: ["coreSeries"],
    },
    derivation:
      "The input drives a current I = Vᵢ / (R₁ + R₂). If the output draws no current, this entire current flows through R₂. Its voltage drop Vₒ = IR₂ gives Vₒ = VᵢR₂ / (R₁ + R₂).",
  },
  {
    id: "resistors",
    title: "Resistors and tolerance",
    definition:
      "A resistor is a component made to provide a specified resistance. Its tolerance tells you how far its initial resistance may be from the marked value under the stated conditions.",
    heading: "Reading a four-band resistor",
    concept:
      "Read from the end opposite the separated tolerance band. The first two bands give digits and the third gives a multiplier. Brown means 1, black means 0, and red as a multiplier means ×100.",
    figure: "bands",
    caption:
      "The gold band allows ±5% around 1 kΩ. Move the measured value from 1,050 Ω to 1,055 Ω. The first is on the boundary of the shaded range and the second is outside it.",
    theory: "Finding the limits",
    rule: "ΔR = R × t",
    explanation:
      "Multiply the nominal resistance R by the fractional tolerance t. For 1 kΩ at 5%, the allowed difference is 1,000 Ω × 0.05 = 50 Ω. The range is 950 Ω to 1,050 Ω.",
    practical:
      "In a timing circuit, two nominally identical resistors can produce different delays. To estimate the spread, substitute each limit into the timing equation while keeping other values fixed.",
    question:
      "Is 2.15 kΩ within the range of a 2.2 kΩ resistor with 1% tolerance?",
    answer:
      "No. The allowed difference is 22 Ω, so the minimum is 2,178 Ω. The measured value is 2,150 Ω.",
    refs: {
      definition: ["coreBands"],
      concept: ["coreBands"],
    },
    derivation:
      "Tolerance t is the largest permitted difference divided by the nominal value. Rearrange t = ΔR / R to obtain ΔR = Rt. Subtract this allowance for the lower limit and add it for the upper limit.",
  },
  {
    id: "capacitors",
    title: "Capacitors",
    definition:
      "A capacitor stores energy in an electric field between two conducting surfaces separated by a material that stops charge from crossing directly. Capacitance is measured in farads (F).",
    heading: "Charge on the plates",
    concept:
      "A source moves electrons onto one plate and away from the other through the external circuit. Equal and opposite charge builds up on the plates. The insulating gap prevents steady conduction through an ideal capacitor.",
    figure: "plates",
    caption:
      "Each mark represents 10 µC. Increase the voltage by 1 V and one more pair of opposite marks appears. The electric field points from the positive plate to the negative plate.",
    theory: "Capacitance",
    rule: "Q = CV",
    explanation:
      "The prefix µ means one millionth. At 3 V, a 10 µF capacitor has +30 µC on one plate and −30 µC on the other. The total charge on the pair is zero, even though the electric field stores energy.",
    practical:
      "A capacitor across a supply can provide current during a short increase in demand. If it delivers 10 µC, the voltage across a 100 µF capacitor falls by 0.1 V.",
    question:
      "Two capacitors are in parallel across a 2 V source. One is 10 µF and one is 20 µF. What is the combined capacitance?",
    answer:
      "The positive plates hold 20 µC and 40 µC. Divide their sum by 2 V to obtain 30 µF. Parallel capacitances add.",
    refs: {
      definition: ["coreEnergy"],
      explanation: ["coreCapacitance"],
      answer: ["coreCapacitors"],
    },
    derivation:
      "Capacitance C describes how much charge appears on one plate per volt across the capacitor. From C = Q / V, multiply by V to get Q = CV. The units confirm that one farad times one volt equals one coulomb.",
  },
  {
    id: "rc",
    title: "RC timing",
    definition:
      "A resistor limits how fast charge reaches a capacitor. Together the resistor (R) and capacitor (C) set how quickly the voltage changes. This is an RC circuit.",
    heading: "Charging through a resistor",
    concept:
      "Connect an initially uncharged capacitor to a constant 5 V source through a resistor. At first the resistor has the full 5 V across it. As capacitor voltage rises, resistor voltage and charging current fall.",
    figure: "rc",
    caption:
      "The dot marks one time constant. At this instant the capacitor has reached about 63% of its final voltage.",
    theory: "The time constant",
    rule: "τ = RC",
    explanation:
      "With R = 10 kΩ and C = 10 µF, τ = 10,000 Ω × 0.000 010 F = 0.1 s. The ideal charging voltage at time t is 5 V × (1 − exp(−t/τ)). At t = τ, exp(−1) is about 0.368, so the capacitor reaches 5 V × 0.632 ≈ 3.16 V.",
    practical:
      "After five time constants the capacitor has reached about 99.3% of the final voltage. A circuit waiting for this threshold would wait about 0.5 s in the example.",
    question:
      "If you double R and halve C, what happens to the curve and the initial current?",
    answer:
      "The product RC stays constant, so the voltage curve is unchanged. The initial current is 5 V divided by R, so it halves.",
    refs: {
      definition: ["coreRC"],
      derivation: ["coreRC"],
    },
    derivation:
      "Call the remaining voltage across the resistor u. The current is u / R. Over a very short time Δt, charge increases by about (u / R)Δt. Divide by C to get the rise in capacitor voltage. The remaining voltage therefore falls by a fraction Δt / (RC). Repeating this in the limit of very small intervals gives exponential decay with time constant RC.",
  },
  {
    id: "inductors",
    title: "Inductors",
    definition:
      "A coil of wire resists sudden changes in current. This part, called an inductor, stores energy in a magnetic field when current flows through it. Inductance is measured in henries (H).",
    heading: "Changing current",
    concept:
      "An ideal inductor requires a voltage across it for its current to change. Apply a constant positive voltage and current rises at a constant rate, taking current as entering the positive terminal.",
    figure: "ramp",
    caption:
      "At 1 V, the current through this 10 mH inductor rises by 100 mA in 1 ms. Double the voltage to double the slope. The model starts with zero current.",
    theory: "Voltage and slope",
    rule: "V = L × ΔI / Δt",
    explanation:
      "For a linear current ramp, multiply inductance L by the change in current ΔI divided by the time interval Δt. Here 0.010 H × 0.100 A / 0.001 s = 1 V.",
    practical:
      "A real coil has winding resistance. As current increases, more source voltage drops across that resistance, so the current rises more slowly than the ideal ramp predicts.",
    question:
      "Can an ideal inductor carry current while the voltage across it is zero?",
    answer:
      "Yes. Zero voltage means zero rate of change. A current already flowing remains constant in the ideal model.",
    refs: {
      definition: ["coreMagnetic"],
      derivation: ["coreInductance"],
      practical: ["coreRL"],
    },
    derivation:
      "For a linear inductor, the magnetic flux linked by all the turns is proportional to current, with constant L. A current change ΔI changes that linkage by LΔI. Faraday’s law gives an opposing induced voltage. The applied terminal voltage that balances it during a linear ramp is LΔI / Δt.",
  },
  {
    id: "led",
    title: "Light-emitting diodes",
    definition:
      "A light-emitting diode (LED) is a semiconductor that lights up when current flows through it in the forward direction, from anode to cathode.",
    heading: "Polarity and current",
    concept:
      "In forward operation conventional current enters the anode and leaves the cathode. The bar marks the cathode and the two outward arrows represent light. A small change in forward voltage can produce a large change in current, so the series resistor limits that current.",
    figure: "led",
    caption:
      "This model approximates the forward voltage as 2 V. With a 5 V supply the resistor drops the remaining 3 V.",
    theory: "Choosing a series resistor",
    rule: "R = (Vs − Vf) / I",
    explanation:
      "Subtract the estimated forward voltage from the supply voltage. Divide by the desired current in amperes. For 5 V, 2 V and 5 mA, the result is 3 V / 0.005 A = 600 Ω.",
    practical:
      "A nearby 680 Ω resistor gives about 4.4 mA in this model. Real forward voltage varies with the LED, current and temperature. Compare the estimate against the current–voltage curve in the part’s datasheet.",
    question:
      "Two LEDs have forward voltages of 2 V and 3 V. With separate 1 kΩ resistors on a 5 V supply, which draws more current?",
    answer:
      "The 2 V LED leaves 3 V across its resistor and draws about 3 mA. The 3 V LED leaves 2 V and draws about 2 mA. Current alone does not determine perceived brightness across different LEDs.",
    refs: {
      definition: ["coreLEDIntro"],
      explanation: ["coreLED"],
      derivation: ["coreLaws"],
    },
    derivation:
      "The supply voltage Vs equals the resistor drop IR plus the LED forward voltage Vf. Subtract Vf and divide by I. This calculation assumes a supply above Vf and uses the forward voltage at the intended current.",
  },
  {
    id: "breadboard",
    title: "Breadboard connections",
    definition:
      "Push the wire ends of parts into a breadboard and hidden metal clips hold them together. Holes on the same clip form one electrical node.",
    heading: "Seeing the hidden connections",
    concept:
      "This cutaway shows three numbered rows on a typical terminal strip. Each clip joins five holes. A channel separates the two groups in the same row.",
    figure: "board",
    caption:
      "Select a hole in row 2. The shaded strip shows every hole connected to it. Move from E to F to cross the channel.",
    theory: "Tracing a node",
    rule: "V(2A) = V(2E)",
    explanation:
      "Points 2A and 2E share a conductor. In the ideal wire model their voltage difference is zero. Point 2F belongs to a different node, so its potential depends on the rest of the circuit.",
    practical:
      "A resistor placed between 2A and 2E has both leads on one clip. Moving the second lead to 3E gives the resistor two distinct nodes. Draw those nodes before adding the next component.",
    question:
      "How many independent nodes appear in the cutaway before any jumpers are added?",
    answer:
      "Six. Each of the three rows has two independent groups of five holes. Real boards can also have separate power rails with different connection patterns.",
    refs: {
      definition: ["coreBoard"],
      explanation: ["coreNodes"],
    },
    derivation:
      "Follow the metal clip from 2A to 2E. In the ideal wire model its resistance is zero, so its voltage drop is zero. The channel breaks this connection before 2F. A shared row number alone cannot tell you whether two holes share a node.",
  },
  {
    id: "meter",
    title: "Measuring voltage",
    definition:
      "A voltmeter compares two points. It tells you how far above or below the common probe the positive probe sits in voltage. Its reading is measured in volts.",
    heading: "Comparing two nodes",
    concept:
      "Two equal resistors split a 6 V supply into two 3 V drops. In the simulation the bottom node C is the reference. Choose A, B or C for each probe and predict the sign before you move it.",
    figure: "probes",
    caption:
      "Swap the two probes. The sign reverses because the order of subtraction changes. Both probes on one node give zero.",
    theory: "A voltmeter in parallel",
    rule: "V = V(+) − V(COM)",
    explanation:
      "A is at 6 V, B at 3 V and C at 0 V. With the positive probe on B and common on A, the meter reads 3 − 6 = −3 V.",
    practical:
      "An ideal voltmeter draws zero current. A real meter has finite input resistance, so it adds a parallel path. In a high-resistance divider this can lower the voltage being measured.",
    question:
      "Can a meter show zero across a wire while current flows through it?",
    answer:
      "Yes. The ends of an ideal wire share a potential. A steady current through it requires no voltage drop across the wire itself.",
    refs: {
      definition: ["coreMeters"],
      practical: ["coreMeters"],
    },
    derivation:
      "Both node potentials use the same zero. Change that reference by 1 V and both potentials shift equally. The shifts cancel in the subtraction. Reversing the probe order instead changes the sign of the reading.",
  },
  {
    id: "ammeter",
    title: "Measuring current",
    definition:
      "To measure current, the charge you want to count must pass through the meter. An ammeter measures that flow. In a circuit diagram it sits in series with the path being measured.",
    heading: "Choosing a branch",
    concept:
      "A 6 V source drives two parallel branches. The 1 kΩ branch carries 6 mA and the 2 kΩ branch carries 3 mA. Choose a meter position to see which currents pass through it.",
    figure: "branches",
    caption:
      "Before the split, both branch currents pass through the meter. After the split, the meter reads only the selected branch.",
    theory: "The current balance",
    rule: "Iₜ = I₁ + I₂",
    explanation:
      "In this model the meter has zero resistance. At the split, the incoming 9 mA equals the outgoing 6 mA plus 3 mA. Each branch has the same 6 V across it.",
    practical:
      "The simulation places the meter in the path automatically. A real ammeter adds a small resistance. Its voltage drop, called burden voltage, can change the current being measured.",
    question:
      "What would a meter read in the return wire after the branches rejoin?",
    answer:
      "9 mA in the direction back to the source. All the charge passing through either branch must return through the common wire.",
    refs: {
      definition: ["coreMeters"],
      derivation: ["coreLaws"],
      practical: ["coreBurden"],
    },
    derivation:
      "Over the same interval Δt, charge entering the junction equals charge leaving through both branches. Divide each amount by Δt. The three rates are the total current and the two branch currents.",
  },
  {
    id: "scope",
    title: "Reading an oscilloscope",
    definition:
      "Read an oscilloscope trace from left to right to see how voltage changes over time. Height shows voltage. Its grid divides each axis into intervals called divisions.",
    heading: "Reading the grid",
    concept:
      "The simulated signal repeats every 2 ms and swings between −2 V and +2 V. Change the horizontal scale to see how many divisions fit between successive peaks.",
    figure: "scopeTrace",
    caption:
      "At 0.5 ms per division, adjacent peaks are four divisions apart. Doubling the time per division fits twice as many cycles on screen.",
    theory: "Converting divisions to time",
    rule: "T = N × time per division",
    explanation:
      "N counts horizontal divisions per cycle. Four divisions at 0.5 ms per division give 2 ms. The frequency is 1 / 0.002 s = 500 Hz.",
    practical:
      "The vertical scale is 1 V per division. The signal spans four divisions from trough to peak, so its peak-to-peak voltage is 4 V. Changing the horizontal scale leaves that height unchanged.",
    question:
      "At 1 ms per division, how many cycles fit across eight divisions?",
    answer:
      "Eight divisions cover 8 ms. Divide by the 2 ms period to obtain four cycles. The signal itself still oscillates at 500 Hz.",
    refs: {
      definition: ["coreScope"],
      explanation: ["coreFrequency"],
    },
    derivation:
      "Multiply a distance measured in divisions by the time represented by one division. The divisions cancel, leaving time. For a closer estimate, measure several cycles together and divide the elapsed time by the number of cycles.",
  },
  {
    id: "fault",
    title: "Finding an open circuit",
    definition:
      "Current needs a complete path back to the supply. A break in that path is an open circuit. In an ideal series loop a single break stops the current everywhere.",
    heading: "Locating the voltage drop",
    concept:
      "Two equal resistors are connected in series across 6 V. In the intact circuit the midpoint sits at 3 V. Open one resistor in the model and watch the midpoint move.",
    figure: "faultPath",
    caption:
      "When the upper path opens, the lower resistor holds the midpoint at 0 V. Opening the lower path instead leaves the midpoint at 6 V.",
    theory: "Using the remaining connection",
    rule: "V = IR",
    explanation:
      "With no current, the intact resistor drops 0 V. Its two ends therefore sit at the same potential. The full supply voltage appears across the break.",
    practical:
      "A midpoint reading alone can fit several faults. An open upper path and a shorted lower resistor both give 0 V here. Only the second case still draws current through the upper resistor.",
    question:
      "If both paths open, can you predict the midpoint voltage from the supply?",
    answer:
      "No. The midpoint floats because it has no conducting connection to either terminal. The simple DC model no longer sets its potential.",
    refs: {
      definition: ["coreBreak"],
      derivation: ["coreOhm"],
    },
    derivation:
      "An open path sets the loop current to zero. Apply V = IR to the intact resistor, whose resistance is finite. Its voltage drop is zero, so the other element must account for the entire 6 V supply. Applying the same multiplication to the break would be invalid because the ideal break has no finite resistance.",
  },
  {
    id: "wave",
    title: "AC and DC signals",
    definition:
      "A repeating voltage can swing up and down around a steady level. Its average over one full repeat is the DC component. The AC component is the variation left after subtracting that average.",
    heading: "Moving the center line",
    concept:
      "Imagine a sensor that adds a sine wave to a steady voltage. Its output can vary without ever becoming negative. Move the DC offset while keeping the sine amplitude at 1 V.",
    figure: "offsetWave",
    caption:
      "The dashed line follows the average. At a 2 V offset the signal ranges from 1 V to 3 V, so its peak-to-peak voltage remains 2 V.",
    theory: "Separating the components",
    rule: "v(t) = Vdc + vac(t)",
    explanation:
      "Vdc is the cycle average. To isolate the varying part vac(t), subtract Vdc from the sample v(t). If the average is 2 V and a sample measures 1.4 V, the AC component at that instant is −0.6 V.",
    practical:
      "A microphone circuit can center a small audio signal on a positive bias voltage. Subtracting the average from the recorded samples centers the waveform around zero.",
    question:
      "A sine wave varies between −1 V and +3 V. What is its DC component?",
    answer:
      "The sine wave is symmetric about its midpoint. Its average is (−1 V + 3 V) / 2 = 1 V. The variation has a peak amplitude of 2 V.",
    refs: {
      definition: ["coreWave"],
    },
    derivation:
      "Take the average over one full period. A constant averages to itself. Subtracting that average from every point leaves a waveform with zero average. For a sine wave, the area above the center line exactly balances the area below it.",
  },
  {
    id: "frequency",
    title: "Frequency and period",
    definition:
      "Each full repeat of a pattern is a cycle. Frequency counts complete cycles per second. Its unit is the hertz (Hz). Period is the time taken for one complete cycle.",
    heading: "Counting repeats",
    concept:
      "Pick a zero crossing where the trace is rising. Follow the wave to the next rising zero crossing. This span is one period. The falling crossing in between marks only half a cycle for this sine wave.",
    figure: "periodWave",
    caption:
      "The bracket spans one period. Increase the frequency and the bracket shortens while more cycles fit into the same 8 ms window.",
    theory: "Taking the reciprocal",
    rule: "f = 1 / T",
    explanation:
      "Use seconds for period T to obtain frequency f in hertz. A 2 ms period is 0.002 s, so f = 1 / 0.002 s = 500 Hz.",
    practical:
      "A timer that toggles its output every millisecond spends 1 ms high and 1 ms low. One full cycle takes two toggles, giving a frequency of 500 Hz.",
    question: "How many cycles of a 750 Hz signal fit into 8 ms?",
    answer:
      "Multiply 750 cycles per second by 0.008 seconds. The window contains six complete cycles.",
    refs: {
      definition: ["coreFrequency"],
    },
    derivation:
      "If N cycles take time t, the frequency is N / t and the period is t / N. Multiply the two expressions to obtain fT = 1. Dividing by T gives f = 1 / T.",
  },
  {
    id: "phase",
    title: "Phase and delay",
    definition:
      "Two waves can repeat at the same speed but reach their peaks at different times. Phase describes position within a repeating cycle. A complete turn corresponds to 360° or 2π radians.",
    heading: "Following the same peak",
    concept:
      "Compare two sine waves of the same frequency. A peak that occurs later in time belongs to the delayed wave. Measure the horizontal separation as a fraction of the common period.",
    figure: "phaseWave",
    caption:
      "The solid trace lags the dashed reference. At 90° its peak arrives a quarter of a cycle later. At 180° each peak aligns with a trough.",
    theory: "Converting delay to angle",
    rule: "φ = 360° × Δt / T",
    explanation:
      "Here φ is the magnitude of the lag and Δt is the delay. A 500 Hz wave has a 2 ms period. A delay of 0.5 ms corresponds to 360° × 0.5 / 2 = 90°.",
    practical:
      "Adding two equal sine waves with a 180° phase difference gives zero at every instant. Small differences in amplitude or timing leave a residual signal.",
    question:
      "What happens to the phase lag if the frequency doubles and the delay stays at 0.5 ms?",
    answer:
      "The period halves to 1 ms. The same 0.5 ms delay now spans half a cycle, so the lag becomes 180°.",
    refs: {
      definition: ["corePhaseIntro"],
      explanation: ["corePhase"],
    },
    derivation:
      "A delay of Δt spans a fraction Δt / T of a cycle. Multiply this fraction by 360° to get the lag angle. A full-period delay adds 360° and produces the same repeating trace, so the trace alone cannot reveal extra whole cycles.",
  },
  {
    id: "reactance",
    title: "Capacitive reactance",
    definition:
      "Make a voltage rise and fall faster and more current flows through the same capacitor. For a sine wave, divide the peak voltage by the peak current to find the magnitude of capacitive reactance. It is measured in ohms.",
    heading: "Changing voltage faster",
    concept:
      "For the same voltage swing a capacitor moves the same amount of charge on and off each plate per half cycle. Increasing frequency shortens the available time, so current amplitude rises.",
    figure: "reactanceCurve",
    caption:
      "Double the frequency from 100 Hz to 200 Hz. The reactance of this 1 µF capacitor falls from about 1,592 Ω to 796 Ω.",
    theory: "Opposition to sinusoidal current",
    rule: "Xc = 1 / (2πfC)",
    explanation:
      "Use frequency f in hertz and capacitance C in farads. At 1 kHz and 1 µF, the reactance magnitude is about 159 Ω. A peak voltage of 1 V produces a peak current of about 6.28 mA.",
    practical:
      "In an ideal capacitor the current leads the voltage by 90°. The capacitor stores energy and returns it to the circuit over a cycle. Its average absorbed power is zero.",
    question:
      "What happens to the reactance if you double both frequency and capacitance?",
    answer:
      "The product fC quadruples. The reactance magnitude falls to one quarter of its original value.",
    refs: {
      definition: ["coreReactance"],
      derivation: ["coreReactance"],
    },
    derivation:
      "Charge is Q = Cv. Current is the rate of change of charge, so its peak equals C times the steepest voltage slope. A sine wave with peak voltage V and frequency f has maximum slope 2πfV. Its peak current is therefore 2πfCV. Divide peak voltage by peak current to get Xc.",
  },
  {
    id: "filter",
    title: "RC low-pass filters",
    definition:
      "A low-pass filter passes slow variations more strongly than fast ones. Compare the height of the wave that comes out with the height of the wave that went in. That ratio of amplitudes is the gain.",
    heading: "Taking the output across a capacitor",
    concept:
      "Connect a resistor in series with a source and a capacitor from the output node to the return. With no load on the output, the same current passes through both parts. At low frequencies the capacitor has high reactance and most of the input appears across it.",
    figure: "filterWave",
    caption:
      "The dashed trace is a 1 V peak input. The solid output becomes smaller and lags further as frequency rises. The time axis covers two input cycles.",
    theory: "Finding the cutoff",
    rule: "fc = 1 / (2πRC)",
    explanation:
      "At the cutoff frequency the output amplitude is about 70.7% of the input. With R = 1 kΩ and C = 1 µF, the time constant is 1 ms and the cutoff is about 159 Hz.",
    practical:
      "A sensor may carry a slow temperature signal plus faster interference. A cutoff between the two frequencies can reduce the interference. A single RC stage attenuates gradually, so some interference remains.",
    question: "What changes if you replace the 1 kΩ resistor with 2 kΩ?",
    answer:
      "The time constant doubles to 2 ms and the cutoff falls to about 79.6 Hz. At the original cutoff frequency the new filter passes less of the signal.",
    refs: {
      definition: ["coreFilter"],
      explanation: ["coreFilter"],
      derivation: ["coreReactance"],
    },
    derivation:
      "The resistor and capacitor voltages are a quarter cycle apart. Their amplitudes combine like perpendicular sides of a triangle. At cutoff the two sides are equal, so the capacitor voltage is 1 / √2 of the input. The same current passes through both parts. Equal voltage amplitudes therefore require R = Xc. Substitute Xc = 1 / (2πfC) and solve for f.",
  },
];

// Each chapter uses a familiar symbol from its lessons.
const chapterSymbols = [
  "M2 14h10m0-10v20m6-16v12m0-6h12M4 5h5M6.5 2.5v5M22 5h5",
  "M3 19V7h6l2-4 4 8 4-8 3 4h7v14H18m-5 0H3v-2m10-4v12m5-9v6",
  "M2 14h6m16 0h6M8 9h16v10H8zM11 9v10m4-10v10m6-10v10",
  "M5 3h22v22H5zM10 7h12v5H10zM13 19a3 3 0 1 0 6 0a3 3 0 1 0-6 0m3 0 2-2",
  "M1 14h30M1 14C6 0 11 0 16 14s10 14 15 0",
  "M2 14h8V6l12 8-12 8v-8m12-8v16m0-8h8",
  "M8 3v22l18-11zM1 9h7m-7 10h7m18-5h5M11 10h4m-2-2v4m-2 6h4",
  "M8 5h8a9 9 0 0 1 0 18H8zM1 10h7m-7 8h7m17-4h6",
];
