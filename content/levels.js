/* Level structure, plus shared helpers for the content files.
   IDs are built from each item's position, so ALWAYS ADD NEW ITEMS AT THE END of
   a list. Inserting in the middle would attach saved progress to the wrong item.

   Sources: "p24" = page in the 26/27 PSIA-RM Alpine Curriculum Guide.
            "v:..." = general PSIA knowledge not in the guide; check it. */
window.CONTENT = {
  levels: {
    L1: {
      name: "Level 1", series: "100 series", sign: "green", hours: 25, zone: "Beginner and novice skiers",
      modules: [
        { id: "skiing", name: "Skiing", short: "Skiing" },
        { id: "ma", name: "Movement Analysis", short: "Analysis" },
        { id: "teaching", name: "Teaching", short: "Teaching" },
      ],
    },
    L2: {
      name: "Level 2", series: "200 series", sign: "blue", hours: 80, zone: "Intermediate skiers (levels 5–7)",
      modules: [
        { id: "integrated", name: "Skiing: Integrated", short: "Integrated" },
        { id: "individual", name: "Skiing: Individual", short: "Individual" },
        { id: "versatility", name: "Skiing: Versatility", short: "Versatility" },
        { id: "ma", name: "Movement Analysis", short: "Analysis" },
        { id: "tu", name: "Technical Understanding", short: "Technical" },
        { id: "teaching", name: "Teaching", short: "Teaching" },
      ],
    },
    L3: {
      name: "Level 3", series: "300 series", sign: "black", hours: 110, zone: "Advanced and expert skiers (levels 8–9)",
      modules: [
        { id: "skiing", name: "Skiing", short: "Skiing" },
        { id: "ma", name: "Movement Analysis", short: "Analysis" },
        { id: "tu", name: "Technical Understanding", short: "Technical" },
        { id: "teaching", name: "Teaching", short: "Teaching" },
      ],
    },
    AT: {
      name: "Alpine Trainer", series: "400 series", sign: "double", hours: null, zone: "Skiers of any level, and other instructors",
      modules: [
        { id: "skiing", name: "Demonstrations", short: "Demos" },
        { id: "ma", name: "Analysis & Technical", short: "Analysis" },
        { id: "clinic", name: "Clinic Leading", short: "Clinics" },
      ],
    },
  },
  cards: [],
  questions: [],
  scenarios: [],
  clinics: {
    L1: [["Precision Skiing 101", "2 days · 12 CEUs", 7]],
    L2: [
      ["Precision Skiing 201 (Integrated)", "1 day · 6 CEUs", 10],
      ["Precision Skiing 202 (Individual)", "1 day · 6 CEUs", 13],
      ["Precision Skiing 203 (Versatility)", "1 day · 6 CEUs", 15],
      ["Movement Analysis 201 Online", "2 sessions · 6 CEUs", 17],
      ["Movement Analysis 201 On-Snow", "1 day · 6 CEUs", 20],
      ["Technical Understanding 201", "1 day · 6 CEUs", 23],
      ["Teaching 201", "1 day · 6 CEUs", 26],
      ["Teaching 202", "1 day · 6 CEUs", 29],
      ["Alpine Level 2 Certification Camp", "5 days · 30 CEUs", 31],
      ["Technical Foundations (recommended prep)", "Online 6 CEUs, or 1 day on snow", 86],
    ],
    L3: [
      ["Precision Skiing 301 (Integrated)", "1 day · 6 CEUs", 41],
      ["Precision Skiing 302 (Individual)", "1 day · 6 CEUs", 44],
      ["Precision Skiing 303 (Versatility)", "1 day · 6 CEUs", 46],
      ["Movement Analysis 301 Online", "2 sessions · 6 CEUs", 49],
      ["Movement Analysis 301 On-Snow", "1 day · 6 CEUs", 52],
      ["Technical Understanding 301", "1 day · 6 CEUs", 54],
      ["Teaching 301", "1 day · 6 CEUs", 57],
      ["Teaching 302", "1 day · 6 CEUs", 60],
      ["Alpine Level 3 Certification Camp", "5 days · 30 CEUs", 62],
    ],
    AT: [
      ["Precision Skiing 401", "1 day · 6 CEUs", 74],
      ["Precision Skiing 402", "1 day · 6 CEUs", 77],
      ["Movement Analysis 401 On-Snow", "1 day · 6 CEUs", 80],
      ["Clinic Leading 401", "2 days · 12 CEUs", 82],
      ["Clinic Leading 402: Ski the Conversation", "2 days · 12 CEUs", 84],
    ],
  },
  practice: {
    L1: [
      ["Practice the Level 1 activities from the National Assessment Activity List", 8],
      ["Analyze a peer’s Wedge Turns and link a body movement to a ski result", 8],
      ["Teach two peers in a group format using the Teaching/Learning Cycle", 8],
    ],
    L2: [
      ["Get video of at least one Integrated activity and match it to how it felt", 33],
      ["Write down the turn size, speed and ski performance for each Integrated activity", 33],
      ["Say out loud how your own run compared to the ideal", 34],
      ["Find your personal cue for each Integrated activity", 33],
      ["Pick the Individual activities you most need to clarify or practice", 14],
      ["Ski a Versatility activity on groomed and on ungroomed snow, then compare your tactics", 35],
      ["Choose an Individual or Integrated activity that builds a blend you need for Versatility", 35],
      ["Observe a peer and describe cause and effect for at least two fundamentals", 35],
      ["Give a peer a specific prescription for change", 36],
      ["Settle on your preferred format for delivering an analysis", 36],
      ["Plan a lesson that ties a student’s big-picture goal to at least one fundamental", 27],
      ["Find a roller, a ridge, a concave feature, a flat and a steeper pitch to teach on", 30],
      ["Set up an activity with a demonstration and as few words as possible", 39],
      ["Practice pacing reflection time so a student can notice and apply a new skill", 39],
    ],
    L3: [
      ["Video one Integrated activity and match it to how it felt", 64],
      ["Describe cause and effect across multiple fundamentals for a peer", 66],
      ["Analyze a peer on ungroomed terrain and prescribe a specific change", 68],
      ["Plan a lesson around the individual motivations of a level 8–9 student", 70],
    ],
    AT: [
      ["Set measurable accuracy parameters: line, turn size, corridor, number of turns", 75],
      ["Self-assess your demos against those parameters", 75],
      ["Analyze one skier at the Cert 1 standard, then expand to Cert 2 and Cert 3", 81],
      ["Build learning experiences from a written clinic outline’s outcomes", 83],
    ],
  },
};

window.addCards = function (level, moduleId, rows) {
  rows.forEach(([front, back, src], i) => {
    window.CONTENT.cards.push({ id: `${level}-${moduleId}-c${i + 1}`, kind: "card", level, module: moduleId, front, back, src });
  });
};

/* Row: [question, correct answer, [wrong answers], explanation, source] */
window.addQuestions = function (level, moduleId, rows) {
  rows.forEach(([q, correct, wrong, why, src], i) => {
    window.CONTENT.questions.push({ id: `${level}-${moduleId}-q${i + 1}`, kind: "question", level, module: moduleId, q, correct, wrong, why, src });
  });
};

/* Scenario: { title, student, situation, best: [text, feedback],
               others: [[text, feedback], ...], points: [...], src } */
window.addScenarios = function (level, moduleId, rows) {
  rows.forEach((row, i) => {
    window.CONTENT.scenarios.push({ ...row, id: `${level}-${moduleId}-s${i + 1}`, kind: "scenario", level, module: moduleId });
  });
};
