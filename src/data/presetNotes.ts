import { MasterRevisionNote } from "../types";

export const ELECTRICITY_PRESET_NOTE: MasterRevisionNote = {
  chapterNumber: "Chapter 12",
  chapterTitle: "Electricity",
  subject: "Science (Physics)",
  grade: "Class 10",
  board: "CBSE / NCERT",

  introduction: {
    overview: "Electricity is the flow of electric charges (electrons) through a conductor in a closed circuit.",
    importance: "Fundamental source of energy for operating household appliances, industrial machinery, telecommunications, and digital hardware.",
    realLifeApplications: [
      "Lighting up homes, streets, and offices",
      "Powering electric heaters, geysers, irons, and kettles",
      "Running electric motors, fans, refrigerators, and electric vehicles",
      "Safety mechanisms like fuses, Circuit Breakers (MCB), and earthing"
    ]
  },

  learningObjectives: [
    "Understand electric charge, electric current, and direction of conventional current",
    "Define electric potential, potential difference, and measuring devices (Ammeter & Voltmeter)",
    "State and prove Ohm's Law and analyze V-I graphs",
    "Identify factors affecting resistance (Length, Area, Material, Temperature) and resistivity",
    "Calculate equivalent resistance for resistors in Series and Parallel combinations",
    "Explain Joule's Heating Effect and its practical applications (Fuse, MCB, appliances)",
    "Calculate Electric Power, Commercial Unit of Electrical Energy (kWh), and household electricity bills"
  ],

  importantDefinitions: [
    {
      term: "Electric Charge (Q)",
      definition: "The fundamental physical property of matter that causes it to experience a force when placed in an electromagnetic field.",
      symbol: "Q",
      siUnit: "Coulomb (C)",
      formula: "Q = I × t  or  Q = n × e",
      measuringInstrument: "Electrometer / Coulombmeter"
    },
    {
      term: "Electric Current (I)",
      definition: "The rate of flow of electric charge through a conductor.",
      symbol: "I",
      siUnit: "Ampere (A)",
      formula: "I = Q ÷ t",
      measuringInstrument: "Ammeter (Connected in Series, low resistance)"
    },
    {
      term: "Electric Potential Difference (V)",
      definition: "The work done in moving a unit positive charge from one point to another point in an electric field.",
      symbol: "V",
      siUnit: "Volt (V)",
      formula: "V = W ÷ Q",
      measuringInstrument: "Voltmeter (Connected in Parallel, high resistance)"
    },
    {
      term: "Resistance (R)",
      definition: "The opposition offered by a conductor to the flow of electric current.",
      symbol: "R",
      siUnit: "Ohm (Ω)",
      formula: "R = V ÷ I",
      measuringInstrument: "Ohmmeter"
    },
    {
      term: "Resistivity (ρ)",
      definition: "The intrinsic property of a material measuring its fundamental resistance to electric current flow.",
      symbol: "ρ (rho)",
      siUnit: "Ohm-meter (Ω m)",
      formula: "ρ = (R × A) ÷ L",
      measuringInstrument: "Standard Resistance Measurement Bridge"
    },
    {
      term: "Electric Power (P)",
      definition: "The rate at which electrical energy is consumed or dissipated in an electric circuit.",
      symbol: "P",
      siUnit: "Watt (W)",
      formula: "P = V × I = I² × R = V² ÷ R",
      measuringInstrument: "Wattmeter"
    }
  ],

  keyConcepts: [
    {
      heading: "1. Electric Charge & Current Flow",
      content: [
        "Charges move only in a closed electric circuit.",
        "Conventional Current flows from positive (+) terminal to negative (-) terminal.",
        "Electrons actually move from negative (-) terminal to positive (+) terminal.",
        "One Coulomb of charge contains approximately 6.25 × 10¹⁸ electrons.",
        "1 Ampere = 1 Coulomb ÷ 1 Second."
      ],
      examples: [
        "Current flowing in a copper wire when connected to a 1.5 V AA dry battery cell."
      ]
    },
    {
      heading: "2. Ohm's Law",
      content: [
        "Statement: At constant temperature, the current (I) flowing through a conductor is directly proportional to the potential difference (V) applied across its ends.",
        "Formula: V = I × R",
        "V-I Graph: A straight line passing through the origin (0,0). The slope of V vs I gives Resistance (R).",
        "Ohmic Conductors obey Ohm's Law (e.g. Copper, Silver, Metals). Non-Ohmic conductors do not (e.g. Diode, Filament bulb)."
      ],
      examples: [
        "Increasing battery voltage in a circuit proportionally brightens an indicator lamp."
      ]
    },
    {
      heading: "3. Factors Affecting Resistance",
      content: [
        "1. Length of Conductor (L): Resistance is directly proportional to length (R ∝ L). Longer wire → Greater resistance.",
        "2. Area of Cross-section (A): Resistance is inversely proportional to cross-sectional area (R ∝ 1 ÷ A). Thicker wire → Less resistance.",
        "3. Nature of Material: Depends on resistivity (ρ). Metals (low ρ) conduct well; insulators (high ρ) block current.",
        "4. Temperature: For pure metals, resistance increases with temperature (Temperature ↑ → Resistance ↑)."
      ],
      examples: [
        "Thick copper cables are used for heavy power transmission to minimize resistance losses."
      ]
    },
    {
      heading: "4. Combination of Resistors",
      content: [
        "A. Series Combination:",
        "Current (I) remains SAME through all resistors.",
        "Voltage (V) divides across resistors: V = V1 + V2 + V3.",
        "Formula: R_total = R1 + R2 + R3",
        "Total resistance INCREASES.",
        "Disadvantage: If one appliance breaks, the entire circuit breaks.",
        "",
        "B. Parallel Combination:",
        "Voltage (V) remains SAME across all resistors.",
        "Current (I) divides through branches: I = I1 + I2 + I3.",
        "Formula: 1 ÷ R_total = (1 ÷ R1) + (1 ÷ R2) + (1 ÷ R3)",
        "Total resistance DECREASES.",
        "Advantage: Used in household wiring so each appliance operates independently."
      ],
      examples: [
        "Series: Decorative fairy string lights.",
        "Parallel: Household electrical wiring."
      ]
    },
    {
      heading: "5. Heating Effect of Electric Current & Joule's Law",
      content: [
        "When electric current flows through a purely resistive conductor, electrical energy is converted into heat energy.",
        "Joule's Law of Heating Statement: Heat produced (H) is directly proportional to: (1) Square of current (I²), (2) Resistance (R), (3) Time (t).",
        "Formulas: H = I² × R × t = V × I × t = (V² × t) ÷ R",
        "Uses: Electric Heater, Iron, Geyser, Toaster, Electric Kettle, Fuse wire."
      ],
      examples: [
        "Heating element of a toaster glowing red hot when current passes through."
      ]
    },
    {
      heading: "6. Household Wiring & Safety Devices",
      content: [
        "Live Wire: Carries current at 220 V AC. Color: Red / Brown.",
        "Neutral Wire: Returns current to supply at 0 V. Color: Black / Blue.",
        "Earth Wire: Safety wire connected to metal body of appliances and buried in ground. Color: Green / Yellow.",
        "Electric Fuse: Safety device with low melting point connected in SERIES with Live Wire. Melts and breaks circuit during overcurrent.",
        "MCB (Miniature Circuit Breaker): Automatic electromagnetic switch that trips during overloading or short circuit; reusable and safer than fuse.",
        "Short Circuit: Occurs when Live wire directly touches Neutral wire due to damaged insulation; current suddenly becomes extremely high.",
        "Overloading: Occurs when too many electrical appliances are connected simultaneously to a single socket exceeding safe current limits."
      ],
      examples: [
        "Earthing protects users from severe electric shocks when touching a metal-bodied washing machine."
      ]
    }
  ],

  formulaSheet: [
    {
      name: "Electric Current",
      formula: "I = Q ÷ t",
      variables: [
        { name: "I", meaning: "Electric Current (in Amperes, A)" },
        { name: "Q", meaning: "Electric Charge (in Coulombs, C)" },
        { name: "t", meaning: "Time duration (in Seconds, s)" }
      ],
      siUnit: "Ampere (A)",
      conditions: "Used when charge and time duration are given."
    },
    {
      name: "Electric Potential Difference",
      formula: "V = W ÷ Q",
      variables: [
        { name: "V", meaning: "Potential Difference (in Volts, V)" },
        { name: "W", meaning: "Work Done (in Joules, J)" },
        { name: "Q", meaning: "Electric Charge (in Coulombs, C)" }
      ],
      siUnit: "Volt (V)",
      conditions: "Used to compute work done in moving charges."
    },
    {
      name: "Ohm's Law",
      formula: "V = I × R",
      variables: [
        { name: "V", meaning: "Voltage / Potential Difference (V)" },
        { name: "I", meaning: "Current (A)" },
        { name: "R", meaning: "Resistance (Ω)" }
      ],
      siUnit: "Volt (V) / Ohm (Ω)",
      conditions: "Valid for metallic conductors at constant temperature."
    },
    {
      name: "Resistivity & Resistance",
      formula: "R = ρ × (L ÷ A)",
      variables: [
        { name: "R", meaning: "Resistance (Ω)" },
        { name: "ρ", meaning: "Resistivity (Ω m)" },
        { name: "L", meaning: "Length of wire (m)" },
        { name: "A", meaning: "Cross-sectional area (m²)" }
      ],
      siUnit: "Ohm-meter (Ω m)",
      conditions: "Used when wire dimensions or material properties change."
    },
    {
      name: "Series Resistance",
      formula: "R_total = R1 + R2 + R3",
      variables: [
        { name: "R_total", meaning: "Equivalent Total Resistance (Ω)" },
        { name: "R1, R2, R3", meaning: "Individual Resistors in Series (Ω)" }
      ],
      siUnit: "Ohm (Ω)",
      conditions: "When resistors are connected end-to-end in a single loop."
    },
    {
      name: "Parallel Resistance",
      formula: "1 ÷ R_total = (1 ÷ R1) + (1 ÷ R2) + (1 ÷ R3)",
      variables: [
        { name: "R_total", meaning: "Equivalent Total Resistance (Ω)" },
        { name: "R1, R2, R3", meaning: "Individual Resistors in Parallel (Ω)" }
      ],
      siUnit: "Ohm (Ω)",
      conditions: "When resistors are connected across the same two common nodes."
    },
    {
      name: "Joule's Law of Heating",
      formula: "H = I² × R × t",
      variables: [
        { name: "H", meaning: "Heat Energy produced (Joules, J)" },
        { name: "I", meaning: "Current (A)" },
        { name: "R", meaning: "Resistance (Ω)" },
        { name: "t", meaning: "Time in seconds (s)" }
      ],
      siUnit: "Joule (J)",
      conditions: "Time must strictly be converted to seconds."
    },
    {
      name: "Electric Power",
      formula: "P = V × I = I² × R = V² ÷ R",
      variables: [
        { name: "P", meaning: "Electric Power (Watts, W)" },
        { name: "V", meaning: "Voltage (V)" },
        { name: "I", meaning: "Current (A)" },
        { name: "R", meaning: "Resistance (Ω)" }
      ],
      siUnit: "Watt (W)",
      conditions: "Choose sub-formula based on known variables."
    },
    {
      name: "Commercial Unit of Electrical Energy",
      formula: "1 kWh = 3.6 × 10⁶ Joules = 1 Unit",
      variables: [
        { name: "kWh", meaning: "Kilowatt-hour (Commercial Unit)" },
        { name: "J", meaning: "Joules (SI Unit of Energy)" }
      ],
      siUnit: "Kilowatt-hour (kWh)",
      conditions: "Energy in kWh = (Power in kW) × (Time in hours)."
    }
  ],

  siUnitsAndSymbols: [
    { quantity: "Electric Charge", symbol: "Q", siUnit: "Coulomb (C)" },
    { quantity: "Electric Current", symbol: "I", siUnit: "Ampere (A)" },
    { quantity: "Electric Potential Difference", symbol: "V", siUnit: "Volt (V)" },
    { quantity: "Resistance", symbol: "R", siUnit: "Ohm (Ω)" },
    { quantity: "Resistivity", symbol: "ρ", siUnit: "Ohm-meter (Ω m)" },
    { quantity: "Electric Power", symbol: "P", siUnit: "Watt (W)" },
    { quantity: "Electrical Energy", symbol: "E", siUnit: "Joule (J)" },
    { quantity: "Heat Energy", symbol: "H", siUnit: "Joule (J)" },
    { quantity: "Time", symbol: "t", siUnit: "Second (s)" }
  ],

  importantLaws: [
    {
      title: "Ohm's Law",
      statement: "At constant temperature, the current flowing through a metallic conductor is directly proportional to the potential difference across its ends.",
      explanation: "V = I × R. If potential difference doubles, current doubles provided resistance remains unchanged.",
      applications: [
        "Designing speed controllers for electric fans (Rheostat)",
        "Calculating current limits for electronic circuits"
      ]
    },
    {
      title: "Joule's Law of Heating",
      statement: "The heat produced in a resistor is directly proportional to: (1) Square of current for a given resistance, (2) Resistance for a given current, and (3) Time for which current flows.",
      explanation: "H = I² × R × t. Doubling the current quadruples the heat output.",
      applications: [
        "Working principle of electric iron, water heater, room heater, and electric fuse wire"
      ]
    }
  ],

  importantDiagrams: [
    {
      name: "Simple Electric Circuit Diagram",
      importance: "Extremely High (Asked almost every year in Board Exams)",
      description: "A closed circuit consisting of a battery cell, plug key (switch), ammeter in series, voltmeter in parallel across resistor R, and connecting wires."
    },
    {
      name: "V-I Graph for Ohm's Law",
      importance: "High",
      description: "Graph with Potential Difference (V) on Y-axis and Current (I) on X-axis showing a straight line passing through origin (0,0)."
    },
    {
      name: "Resistors in Series Combination",
      importance: "High",
      description: "Three resistors R1, R2, R3 joined end-to-end connected across a battery with single current path."
    },
    {
      name: "Resistors in Parallel Combination",
      importance: "High",
      description: "Three resistors R1, R2, R3 connected between two common junction points with ammeter and battery."
    },
    {
      name: "Domestic Electric Circuit Schematic",
      importance: "High",
      description: "Electricity board fuse → Electricity meter → Main switch → Distribution box → Live wire, Neutral wire, and Earth wire leading to 3-pin sockets."
    }
  ],

  importantTables: [
    {
      title: "1. Comparison between Series and Parallel Combinations of Resistors",
      headers: ["Parameter", "Series Combination", "Parallel Combination"],
      rows: [
        ["Current (I)", "Same through all resistors", "Divides across branches (I = I1 + I2 + I3)"],
        ["Voltage (V)", "Divides across resistors (V = V1 + V2 + V3)", "Same across all resistors"],
        ["Equivalent Resistance", "Increases (R_total = R1 + R2 + R3)", "Decreases (1/R_total = 1/R1 + 1/R2 + 1/R3)"],
        ["Failure Impact", "If one appliance fails, all stop working", "If one appliance fails, others continue working"],
        ["Application", "Decorative string lights", "Household electrical wiring"]
      ]
    },
    {
      title: "2. Difference between Ammeter and Voltmeter",
      headers: ["Feature", "Ammeter", "Voltmeter"],
      rows: [
        ["Function", "Measures Electric Current", "Measures Potential Difference"],
        ["Connection", "Connected in SERIES", "Connected in PARALLEL"],
        ["Internal Resistance", "Very Low (Ideal = Zero)", "Very High (Ideal = Infinite)"]
      ]
    },
    {
      title: "3. Difference between Resistance and Resistivity",
      headers: ["Feature", "Resistance (R)", "Resistivity (ρ)"],
      rows: [
        ["Definition", "Opposition offered to current flow", "Resistance of unit length and unit cross-section wire"],
        ["SI Unit", "Ohm (Ω)", "Ohm-meter (Ω m)"],
        ["Dependence", "Depends on length, area, material, and temperature", "Depends ONLY on material and temperature (Independent of L and A)"]
      ]
    }
  ],

  pointsToRemember: {
    examFacts: [
      "Silver is the best conductor of electricity due to lowest resistivity.",
      "Ammeter must always be connected in SERIES because it has very low resistance.",
      "Voltmeter must always be connected in PARALLEL because it has very high resistance.",
      "Tungsten is used for electric bulb filaments because of its very high melting point (3380 °C).",
      "Alloys (like Nichrome and Constantan) are used in heating elements because they do not oxidize (burn) easily at high temperatures."
    ],
    frequentlyAsked: [
      "Derivation of equivalent resistance for Series (R_total = R1 + R2 + R3) and Parallel (1/R = 1/R1 + 1/R2 + 1/R3).",
      "Why parallel arrangement is preferred in domestic circuits.",
      "Relation between 1 kWh and Joules (1 kWh = 3.6 × 10⁶ J).",
      "Role of Earth Wire in preventing electric shocks."
    ],
    commonMistakes: [
      "Connecting Voltmeter in series or Ammeter in parallel (Destroys meters!).",
      "Forgetting to convert time into seconds when using Joule's Law H = I²Rt.",
      "Confusing Resistance (Ω) with Resistivity (Ω m).",
      "Writing parallel formula as R_total = 1/R1 + 1/R2 instead of 1/R_total = 1/R1 + 1/R2."
    ]
  },

  ncertNotes: {
    importantLines: [
      "Electric current is expressed by the amount of charge flowing through a particular area in unit time.",
      "A continuous and closed path of an electric current is called an electric circuit.",
      "The SI unit of electric charge is Coulomb, which is equivalent to the charge contained in nearly 6 × 10¹⁸ electrons.",
      "The electric potential difference between two points in an electric circuit carrying some current is defined as the work done to move a unit charge from one point to the other.",
      "The resistivity of alloys is generally higher than that of its constituent metals."
    ],
    keywords: [
      "Electric Current", "Coulomb", "Ampere", "Volt", "Ohm's Law", "Resistance", "Resistivity", "Nichrome", "Rheostat", "Joule's Heating", "Fuse", "Kilowatt-hour"
    ],
    definitions: [
      "1 Ampere: The current produced when 1 Coulomb of charge flows through a conductor in 1 second.",
      "1 Volt: The potential difference between two points when 1 Joule of work is done to move a charge of 1 Coulomb from one point to another.",
      "1 Ohm: The resistance of a conductor when 1 Volt potential difference produces 1 Ampere current."
    ]
  },

  numericalProblems: [
    {
      id: 1,
      difficulty: "Easy",
      problem: "A current of 2 A flows through a conductor for 5 seconds. Find the electric charge that flows through the conductor.",
      given: ["Current (I) = 2 A", "Time (t) = 5 s"],
      formula: "Q = I × t",
      steps: [
        "Given I = 2 A, t = 5 s",
        "Substitute into formula: Q = 2 × 5",
        "Q = 10 C"
      ],
      answer: "10 C (Coulombs)"
    },
    {
      id: 2,
      difficulty: "Easy",
      problem: "A resistor has a resistance of 10 Ω and a current of 2 A flows through it. Find the potential difference across the resistor.",
      given: ["Resistance (R) = 10 Ω", "Current (I) = 2 A"],
      formula: "V = I × R",
      steps: [
        "Given R = 10 Ω, I = 2 A",
        "Substitute into Ohm's Law formula: V = 2 × 10",
        "V = 20 V"
      ],
      answer: "20 V (Volts)"
    },
    {
      id: 3,
      difficulty: "Medium",
      problem: "An electric bulb works at 220 V and draws a current of 0.5 A. Find its power.",
      given: ["Voltage (V) = 220 V", "Current (I) = 0.5 A"],
      formula: "P = V × I",
      steps: [
        "Given V = 220 V, I = 0.5 A",
        "Substitute into Power formula: P = 220 × 0.5",
        "P = 110 W"
      ],
      answer: "110 W (Watts)"
    },
    {
      id: 4,
      difficulty: "Medium",
      problem: "Find the electrical energy consumed in kWh (units) by a 100 W bulb operated for 5 hours daily.",
      given: ["Power (P) = 100 W", "Time (t) = 5 hours"],
      formula: "Energy (E) = Power (kW) × Time (hours)",
      steps: [
        "Convert Power to kW: P = 100 ÷ 1000 = 0.1 kW",
        "Time t = 5 h",
        "E = 0.1 kW × 5 h = 0.5 kWh",
        "Since 1 kWh = 1 Unit, Energy = 0.5 Units"
      ],
      answer: "0.5 kWh (0.5 Unit)"
    },
    {
      id: 5,
      difficulty: "Board-level",
      problem: "An electric heater has a resistance of 20 Ω and draws a current of 5 A. Find the heat produced in 2 minutes.",
      given: ["Resistance (R) = 20 Ω", "Current (I) = 5 A", "Time (t) = 2 minutes = 2 × 60 = 120 seconds"],
      formula: "H = I² × R × t",
      steps: [
        "Convert time to seconds: t = 2 × 60 = 120 s",
        "Current I = 5 A, Resistance R = 20 Ω",
        "Calculate I²: 5² = 25",
        "Substitute into formula: H = 25 × 20 × 120",
        "H = 500 × 120 = 60000 J = 60 kJ"
      ],
      answer: "60,000 Joules (or 60 kJ)"
    }
  ],

  solvedExamples: [
    {
      title: "Example 1: Resistors in Combination",
      working: [
        "Problem: Three resistors of 2 Ω, 3 Ω, and 6 Ω are connected in parallel. Find the equivalent resistance.",
        "Formula: 1 ÷ R_total = (1 ÷ R1) + (1 ÷ R2) + (1 ÷ R3)",
        "Step 1: Substitute values: 1 ÷ R_total = (1 ÷ 2) + (1 ÷ 3) + (1 ÷ 6)",
        "Step 2: Find LCM of 2, 3, 6 = 6",
        "Step 3: 1 ÷ R_total = (3 + 2 + 1) ÷ 6 = 6 ÷ 6 = 1",
        "Step 4: Reciprocate both sides: R_total = 1 Ω",
        "Conclusion: The total resistance in parallel is 1 Ω, which is smaller than the smallest individual resistor (2 Ω)."
      ]
    },
    {
      title: "Example 2: Commercial Bill Calculation",
      working: [
        "Problem: An electric refrigerator rated 400 W operates 8 hours/day and a TV rated 100 W operates 6 hours/day. Calculate the cost of electricity for 30 days at ₹ 5.00 per unit.",
        "Step 1: Refrigerator Energy = (400 W ÷ 1000) × 8 h/day × 30 days = 0.4 kW × 240 h = 96 kWh",
        "Step 2: TV Energy = (100 W ÷ 1000) × 6 h/day × 30 days = 0.1 kW × 180 h = 18 kWh",
        "Step 3: Total Energy = 96 + 18 = 114 kWh (114 Units)",
        "Step 4: Total Cost = 114 Units × ₹ 5.00 = ₹ 570.00"
      ]
    }
  ],

  faqs: [
    {
      marks: "1 Mark",
      question: "Define 1 Ampere of electric current.",
      answer: "One Ampere is the current produced when one Coulomb of charge flows through a cross-section of a conductor in one second (1 A = 1 C ÷ 1 s)."
    },
    {
      marks: "2 Marks",
      question: "Why is an ammeter connected in series and a voltmeter in parallel in a circuit?",
      answer: "An ammeter has very low resistance so connecting it in series does not alter the total circuit current. A voltmeter has very high resistance so connecting it in parallel draws negligible current while measuring full voltage across components."
    },
    {
      marks: "3 Marks",
      question: "State Ohm's Law. Draw a circuit diagram to verify Ohm's Law and sketch the expected V-I graph.",
      answer: "Ohm's Law states that at constant temperature, current I is directly proportional to potential difference V (V = IR). Circuit diagram includes battery, key, ammeter in series, voltmeter in parallel across resistor, and rheostat. The V-I graph is a straight line passing through the origin."
    },
    {
      marks: "5 Marks",
      question: "Deduce the expression for equivalent resistance of three resistors R1, R2, R3 connected in parallel. List two advantages of parallel combination in domestic circuits.",
      answer: "In parallel, total current I = I1 + I2 + I3. By Ohm's Law, I1 = V/R1, I2 = V/R2, I3 = V/R3, and total I = V/R_total. Substituting gives V/R_total = V/R1 + V/R2 + V/R3. Dividing both sides by V gives 1/R_total = 1/R1 + 1/R2 + 1/R3. Advantages: (1) Each appliance gets full mains voltage (220 V). (2) If one appliance is switched off or fails, other appliances continue operating independently."
    }
  ],

  pyqs: [
    {
      year: "CBSE 2023",
      question: "Why are coils of electric toasters and irons made of an alloy rather than a pure metal?",
      answer: "Alloys like Nichrome have higher resistivity than pure metals and do not oxidize (burn) at high temperatures, ensuring durability and high heat generation."
    },
    {
      year: "CBSE 2022",
      question: "Compute the heat generated while transferring 96000 Coulombs of charge in one hour through a potential difference of 50 V.",
      answer: "Given Q = 96000 C, V = 50 V. Heat produced H = Work Done = V × Q = 50 V × 96000 C = 4,800,000 Joules = 4.8 × 10⁶ J (or 4.8 MJ)."
    }
  ],

  hots: [
    {
      question: "Two metallic wires A and B of equal length and same material have radius r and 2r respectively. What is the ratio of their resistances?",
      answer: "Resistance R ∝ 1/Area = 1/(π r²). So R_A / R_B = (r_B / r_A)² = (2r / r)² = 4 : 1. Wire A has 4 times the resistance of wire B."
    }
  ],

  assertionReason: [
    {
      assertion: "The heating element of an electric heater glows red hot while the connecting cord does not.",
      reason: "The resistance of the heating element is much higher than that of the connecting copper wire, so heat produced (H = I²Rt) is much higher in the heating element.",
      correctOption: "A",
      explanation: "Both Assertion and Reason are true, and Reason is the correct explanation for Assertion."
    }
  ],

  caseBased: [
    {
      passage: "Rohan set up a domestic electric circuit to test safety devices. He noticed that when his mother operated a 2000 W geyser, a 1000 W microwave, and a 1500 W heater on a single multi-plug socket, the electric fuse wire melted and disconnected the supply.",
      questions: [
        {
          question: "What phenomenon caused the fuse to melt?",
          answer: "Overloading, caused by drawing current beyond the safe capacity of the socket circuit."
        },
        {
          question: "On what principle does an electric fuse operate?",
          answer: "Joule's Heating Effect of Electric Current."
        }
      ]
    }
  ],

  mindMapText: `⚡ ELECTRICITY (CHAPTER 12)
 ├── 1. Electric Current & Charge
 │     ├── Charge (Q = I × t) [SI: Coulomb (C)]
 │     └── Current (I = Q ÷ t) [SI: Ampere (A), Device: Ammeter in Series]
 ├── 2. Potential Difference (V = W ÷ Q) [SI: Volt (V), Device: Voltmeter in Parallel]
 ├── 3. Ohm's Law (V = I × R)
 │     └── Factors affecting R: Length (R ∝ L), Area (R ∝ 1/A), Temperature, Material (Resistivity ρ)
 ├── 4. Resistor Combinations
 │     ├── Series: R_total = R1 + R2 + R3 (Current same, Voltage divides)
 │     └── Parallel: 1/R_total = 1/R1 + 1/R2 + 1/R3 (Voltage same, Current divides)
 ├── 5. Joule's Heating Effect (H = I² × R × t)
 │     └── Applications: Electric Heater, Iron, Fuse, MCB
 └── 6. Electric Power & Commercial Energy
       ├── Power: P = V × I = I² × R = V² ÷ R [SI: Watt (W)]
       └── Energy: E = P × t [Commercial Unit: 1 kWh = 3.6 × 10⁶ J = 1 Unit]`,

  rapidRevisionSheet: {
    onePageSummary: "Electricity is the flow of electric charge (electrons) driven by potential difference across a closed circuit. Ohm's law defines V = IR. Resistors in series sum directly (R = R1+R2+R3) increasing total resistance, while parallel combination reciprocals sum (1/R = 1/R1+1/R2+1/R3) decreasing total resistance. Current produces heat according to Joule's law H = I²Rt. Power P = VI = I²R = V²/R. The commercial unit of electricity is Kilowatt-hour (1 kWh = 3.6 × 10⁶ J = 1 Unit). Safety wire fuse and MCB protect against overloading and short circuits.",
    keywords: ["Electric Charge", "Current", "Voltage", "Ohm's Law", "Resistance", "Resistivity", "Series", "Parallel", "Joule's Heating", "Electric Power", "kWh", "Fuse", "Earthing"],
    formulaRecap: [
      "I = Q ÷ t",
      "V = W ÷ Q",
      "V = I × R",
      "R = ρ × (L ÷ A)",
      "Series: R_total = R1 + R2 + R3",
      "Parallel: 1 ÷ R_total = (1 ÷ R1) + (1 ÷ R2) + (1 ÷ R3)",
      "H = I² × R × t",
      "P = V × I = I² × R = V² ÷ R",
      "1 kWh = 3.6 × 10⁶ J"
    ],
    definitionsRecap: [
      "1 Ampere = 1 Coulomb ÷ 1 Second",
      "1 Volt = 1 Joule ÷ 1 Coulomb",
      "1 Ohm = 1 Volt ÷ 1 Ampere"
    ],
    keyFacts: [
      "Silver is best conductor.",
      "Ammeter in Series; Voltmeter in Parallel.",
      "Parallel wiring used in homes.",
      "Fuse wire has high resistance & low melting point."
    ]
  },

  mnemonics: [
    {
      name: "VIR-gin Triangle for Ohm's Law",
      trick: "V is at the top of the triangle; I and R are at the bottom. Cover V to get I × R; cover I to get V ÷ R; cover R to get V ÷ I."
    },
    {
      name: "VIP Rule for Power",
      trick: "Power (P) Very Important Person = V × I × P → P = V × I."
    },
    {
      name: "Series vs Parallel Wire Color",
      trick: "LIVE = Red/Brown (Life blood), NEUTRAL = Blue/Black (Night sky), EARTH = Green (Grass ground)."
    }
  ],

  lastMinuteTips: [
    "Learn all formulas by heart and know when to use each one.",
    "Memorize SI units and symbols—they are frequently tested in board exams.",
    "Practice derivations of Ohm's Law and resistor combinations.",
    "Understand the difference between series and parallel circuits.",
    "Revise household wiring components (live, neutral, earth, fuse, MCB).",
    "Practice at least 10–15 numericals covering current, voltage, resistance, power, energy, and heating effect.",
    "Always write the formula, substitute values with units, calculate carefully, and write final answer with correct SI unit for full marks."
  ]
};
