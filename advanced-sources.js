{
  const textbook = (path, title, section) => ({
    author: "All About Circuits",
    title,
    section,
    url: "https://www.allaboutcircuits.com/textbook/" + path + "/",
  });
  const physics = (chapter, slug, topic) => ({
    author: "OpenStax",
    title: "University Physics Volume 3",
    section: chapter + " · " + topic,
    url:
      "https://openstax.org/books/university-physics-volume-3/pages/" +
      chapter.replace(".", "-") +
      "-" +
      slug,
  });
  Object.assign(sources, {
    advHole: textbook(
      "semiconductors/chpt-2/electrons-and-holes",
      "Electrons and holes",
      "Semiconductors, chapter 2",
    ),
    advPn: textbook(
      "semiconductors/chpt-2/the-p-n-junction",
      "The P-N Junction",
      "Semiconductors, chapter 2",
    ),
    advFeedback: textbook(
      "semiconductors/chpt-8/negative-feedback",
      "Negative Feedback",
      "Semiconductors, chapter 8",
    ),
    advDivided: textbook(
      "semiconductors/chpt-8/divided-feedback",
      "Divided Feedback",
      "Semiconductors, chapter 8",
    ),
    advDoping: physics(
      "9.6",
      "semiconductors-and-doping",
      "Semiconductors and Doping",
    ),
    advDevices: physics(
      "9.7",
      "semiconductor-devices",
      "Semiconductor Devices",
    ),
    advDiode: textbook(
      "semiconductors/chpt-3/introduction-to-diodes-and-rectifiers",
      "Introduction to Diodes and Rectifiers",
      "Semiconductors, chapter 3",
    ),
    advBjt: textbook(
      "semiconductors/chpt-4/active-mode-operation-bjt",
      "Active-mode Operation (BJT)",
      "Semiconductors, chapter 4",
    ),
    advSwitch: {
      author: "MIT OpenCourseWare",
      title: "Computation Structures",
      section: "3.1 · MOSFET switches",
      url: "https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c3/c3s1/",
    },
    advGain: textbook(
      "semiconductors/chpt-1/amplifier-gain",
      "Amplifier Gain",
      "Semiconductors, chapter 1",
    ),
    advClip: {
      author: "Robert Keim",
      title: "Understanding Output Signal Swing in Op Amps",
      section: "Figure 1 and Output Swing vs. Load Current",
      url: "https://www.allaboutcircuits.com/technical-articles/understanding-output-signal-swing-in-op-amps/",
    },
    advOpamps: {
      author: "Texas Instruments",
      title: "Handbook of Operational Amplifier Applications",
      section: "SBOA092B, p. 15 · Figures 11 and 12",
      url: "https://www.ti.com/lit/an/sboa092b/sboa092b.pdf#page=15",
    },
    advBinary: textbook(
      "digital/chpt-1/systems-of-numeration",
      "Systems of Numeration",
      "Digital, chapter 1 · Binary Numeration",
    ),
    advGates: textbook(
      "digital/chpt-3/multiple-input-gates",
      "Multiple-input Gates",
      "Digital, chapter 3 · AND, OR and exclusive-OR",
    ),
    advAdder: textbook(
      "digital/chpt-9/half-adder",
      "Half-Adder",
      "Digital, chapter 9",
    ),
    advLatch: textbook(
      "digital/chpt-10/d-latch",
      "The D Latch",
      "Digital, chapter 10",
    ),
    advSequential: {
      author: "Computation Structures",
      title: "Sequential Logic",
      section: "D latch timing",
      url: "https://computationstructures.org/notes/sequential_logic/notes.html",
    },
  });
}
