/* Lighter content sets for Level 1, Level 3 and Alpine Trainer.
   Add new items at the END of a list (see levels.js). */

addCards("L1", "skiing", [
  ["What does Precision Skiing 101 prepare you for?", "The Alpine Level 1 Certification: skiing activities, basic movement analysis and teaching beginner and novice skiers.", "p7"],
  ["Which turns are used to explore the Indicators of Integration at Level 1?", "Wedge Turns and Wedge Christies.", "p8"],
  ["Name the six Indicators of Integration (26/27 wording).", "Both skis on the snow; similar lower-leg forward angles; both skis guided to begin the turn; counter visible through the transition; independent leg flexion and extension; stable torso with legs moving freely.", "p3-4"],
  ["What terrain must you be able to ski for Precision Skiing 101?", "All groomed and ungroomed green and blue terrain, safely, in a group.", "p7"],
  ["Which safety code must you know and apply?", "The NSAA Responsibility Code.", "p7"],
]);
addCards("L1", "ma", [
  ["What skiing task do you analyze at Level 1?", "A peer skiing Wedge Turns.", "p8"],
  ["What do you use to analyze a Wedge Turn?", "The Skiing Fundamentals, and body and ski cause-and-effect relationships.", "p8"],
  ["What strategies does the guide discuss for analysis?", "Observations, prioritizing a fundamental, cause and effect, turn phases, speed, turn shape, turn size and ski-snow interaction.", "p8"],
  ["After analyzing, what do you provide?", "A prescription for change.", "p8"],
]);
addCards("L1", "teaching", [
  ["Which students are the focus at Level 1?", "Beginner and novice skiers.", "p7"],
  ["Which cycle do you use to teach a peer in the beginner zone?", "The Teaching/Learning Cycle.", "p8"],
  ["Which document provides lesson content for practice teaching?", "The PSIA-RM Level 1 Teaching Progression Examples.", "p8"],
  ["Where should you learn non-technique topics like equipment and riding lifts?", "The Teaching Manual, the “Delivering the Beginner Experience” e-learning course, and new hire training.", "p8"],
]);
addQuestions("L1", "skiing", [
  ["Total recommended certification training for Level 1 is about:", "25 hours", ["80 hours", "110 hours", "5 hours"], "It’s the guide’s general guideline.", "p2"],
  ["Precision Skiing 101 lasts:", "2 days", ["1 day", "5 days", "2 hours"], "2 days, for 12 CEUs.", "p7"],
  ["Which is required for Precision Skiing 101?", "Current PSIA-AASI membership", ["Level 2 certification", "A race license", "Alpine touring boots"], "Touring boots are not recommended.", "p7-9"],
]);
addQuestions("L1", "ma", [
  ["At Level 1, you analyze a peer skiing:", "Wedge Turns", ["Dynamic Parallel turns", "Bumps", "Javelin turns"], "It’s the Level 1 analysis task.", "p8"],
  ["Cause and effect in analysis links:", "Body and ski performance", ["Weather and crowds", "Height and weight", "Lift and lodge"], "That is the relationship you look for.", "p8"],
]);
addQuestions("L1", "teaching", [
  ["Practice teaching in Precision Skiing 101 uses:", "2 peers in a group lesson format", ["A full class of children", "Only written lesson plans", "Video-only feedback"], "With content from the progression examples.", "p8"],
  ["Which topic will NOT be covered in the clinic’s teaching discussion?", "How to ride lifts safely", ["Teaching strategies for beginners", "Teaching novice skiers", "Using the Teaching/Learning Cycle"], "Non-technique topics are covered elsewhere.", "p8"],
]);
addScenarios("L1", "teaching", [
  {
    title: "First-timer nerves", student: "Beginner adult",
    situation: "Jo is afraid of sliding and keeps looking at the lift. You’re on gentle terrain.",
    best: ["Start with short, successful slides on the gentlest terrain, then ask how it felt.", "Yes. Small wins build trust and the cycle continues from there."],
    others: [["Take Jo up the lift to get it over with.", "This raises the challenge too soon."], ["Explain the wedge in detail first.", "Too much talking delays the first success."]],
    points: ["Assess the student’s feelings", "Small, successful steps", "Check understanding"], src: "p8",
  },
]);

addCards("L3", "skiing", [
  ["Which four turns are the Level 3 Integrated activities?", "Wedge, Wedge Christie, Basic Parallel and Dynamic Parallel.", "p64"],
  ["What must you explain about those four demonstrations?", "How the duration, intensity, rate and timing change without changing the balance of skill blending and application of fundamentals.", "p42"],
  ["What standard do Versatility demonstrations need at Level 3?", "A refined, intentional adaptation of fundamentals, skill blends and tactics from the Center Line, varying turn shape, size and line as prescribed.", "p47"],
  ["What does Precision Skiing 302 ask you to identify?", "Activities to practice for skill development and activities to practice for improving demonstrations.", "p45"],
  ["At Level 3 camp, what quality joins “accurate” demonstrations?", "“Inspiring” demonstrations.", "p67"],
  ["What terrain must you ski for Precision Skiing 303?", "Green, blue, black and double black trails, safely.", "p46"],
]);
addCards("L3", "ma", [
  ["Which skier zone does the Level 3 analysis focus on?", "Advanced and expert skiers.", "p49"],
  ["What is the key step up from Level 2 analysis?", "Relating multiple fundamentals and how they affect each other.", "p50"],
  ["What do Level 3 camp analyses evaluate?", "A skill-to-skill relationship between fundamentals relative to an outcome, with a specific prescribed change.", "p68"],
  ["What do you compare in advanced/expert video?", "Differences in speed, turn shape and momentum against expert demonstrators.", "p50"],
]);
addCards("L3", "tu", [
  ["What does Technical Understanding 301 add to the 201 chain?", "A continuous feedback loop: body movements, ski performance, ski-snow interaction, external forces and motion each shape the next.", "p54-55"],
  ["Why is “Pressure should peak at the apex of the turn” incomplete?", "Changing line, speed, turn shape, edge and pressure timing changes where forces develop, and that affects the movements needed next.", "p55"],
  ["Why is “The skier should always move forward into the new turn” incomplete?", "Fore/aft and lateral movements are interrelated and continually adapt to terrain, speed, turn shape, intent and the paths of the skis and center of mass.", "p55"],
  ["Why is “Short turns require quicker leg rotation” incomplete?", "Rotation interacts with edge angle, pressure, release, ski rebound and the paths of the skis and center of mass, and it varies with size, tempo and speed.", "p55"],
  ["What’s the question behind “Lighten the outside ski to change edges”?", "Whether a pressure change is an intended action or an outcome of other changes.", "p55-56"],
]);
addCards("L3", "teaching", [
  ["Which student levels does the Level 3 Teaching assessment focus on?", "Levels 8–9, advanced and expert.", "p57"],
  ["How do Level 3 plans differ from Level 2?", "They incorporate each student’s individual motivations and personalize activity parameters to individual goals.", "p58-61"],
  ["What’s an easy way to remember the Teaching 301 and 302 split?", "301 plans experiences with collaboration and goal alignment. 302 creates breakthrough learning environments.", "p57-60"],
]);
addQuestions("L3", "skiing", [
  ["Which turn is in the Level 3 Integrated activities but not the Level 2 focus list?", "Dynamic Parallel", ["Wedge", "Wedge Christie", "Basic Parallel"], "Level 3 adds Dynamic Parallel to the demonstrations.", "p42"],
  ["In the Level 3 Integrated demos, what stays constant?", "The balance of skill blending and application of fundamentals", ["The DIRT of the movements", "The speed", "The turn size"], "The DIRT changes while the balance stays.", "p42"],
  ["Recommended Level 3 training beyond Level 2 is about:", "110 hours", ["25 hours", "80 hours", "200 hours"], "It’s the guide’s general guideline.", "p2"],
]);
addQuestions("L3", "ma", [
  ["Level 3 analysis should relate:", "Multiple fundamentals and how they affect each other", ["One fundamental at a time only", "Equipment only", "Ski tuning only"], "That is the MA 301 focus.", "p50"],
  ["Level 3 videos of potential students show which skiers?", "Advanced and expert", ["Beginners", "Novices", "First-timers"], "They represent potential ski school students.", "p50"],
]);
addQuestions("L3", "tu", [
  ["Technical Understanding 301 describes the relationships as:", "A continuous feedback loop", ["A one-way chain", "A fixed checklist", "A single movement"], "Each one shapes the next.", "p54-55"],
  ["“The skis should flatten after the apex” belongs to which investigation?", "Edge and pressure release", ["Equipment tuning", "Group management", "Lesson pacing"], "It is paired with “Lighten the outside ski to change edges.”", "p55"],
  ["“Pressure should peak at the apex of the turn” should be treated as:", "A plausible but incomplete claim to test", ["A rule for all turns", "A rule for bumps only", "A false statement about gravity"], "The clinic tests it by varying line, speed and shape.", "p55"],
]);
addQuestions("L3", "teaching", [
  ["Level 3 Teaching focuses on students at:", "Levels 8–9", ["Levels 1–3", "Levels 5–7", "Levels 3–5"], "Advanced and expert.", "p57"],
  ["At Level 3, activity parameters should be personalized toward:", "The individual goals of each student", ["The group’s average", "The instructor’s preference", "The easiest terrain"], "Teaching 302 adds individualization.", "p61"],
]);
addScenarios("L3", "teaching", [
  {
    title: "The expert who has plateaued", student: "Level 8 adult",
    situation: "Rae skis everything but says, “My turns fall apart when it gets steep and firm.”",
    best: ["Explore how fundamentals shift with pitch, then personalize a task that addresses Rae’s specific breakdown.", "Yes. It starts from the student’s motivation and individualizes the task."],
    others: [["Run the standard short-turn drill.", "It may not address Rae’s individual goal."], ["Tell Rae to stay off firm steeps.", "It avoids the goal rather than teaching toward it."]],
    points: ["Individual motivation", "Application changes with terrain", "Personalized parameters"], src: "p58-61",
  },
]);

addCards("AT", "skiing", [
  ["What must you pass before the 400-series clinics?", "The PSIA-RM Alpine Trainer Entrance Assessment.", "p74"],
  ["What is the emphasis of Precision Skiing 401 and 402?", "Refining demonstrations to enhance visual communication in training settings.", "p74-77"],
  ["What three words describe the demonstrations required?", "Inspirational, consistent and accurate.", "p75"],
  ["How do you measure accuracy?", "With clear parameters: ski performance, line, turn size, corridors, number of turns.", "p75"],
  ["What self-skill is required?", "Accurately self-assessing the quality of your demonstrations.", "p75"],
]);
addCards("AT", "ma", [
  ["Who should you be able to analyze at Alpine Trainer level?", "Skiers of any level, up to Alpine Trainers.", "p80"],
  ["What must the analysis include?", "A prescription for change, combinations of fundamentals and how they interact, and supporting details in biomechanics or physics.", "p81"],
  ["How does the guide suggest practicing depth?", "Analyze one skier at the Cert 1 standard, then expand to Cert 2, then Cert 3.", "p81"],
]);
addCards("AT", "clinic", [
  ["What does Clinic Leading 401 integrate?", "The needs of organizations (home resorts, PSIA-AASI) with the needs of clinic participants.", "p82"],
  ["From what do you create learning experiences?", "Learning outcomes in a written clinic outline.", "p83"],
  ["What should feedback to participants do?", "Be timely and accurate, and effect change in understanding, movements or teaching methods.", "p83"],
  ["Name the four Safe Space System elements in the guide.", "My Truth, my experience; Track data, and be aware of meaning making; Intention and impact; Make “I” statements.", "p84"],
  ["What model is listed for Clinic Leading 402 materials?", "The Training by Objective Model.", "p85"],
]);
addQuestions("AT", "skiing", [
  ["Which assessment must be passed before Precision Skiing 401?", "The Alpine Trainer Entrance Assessment", ["The Level 2 Teaching Assessment", "An ISIA Speed Test", "A race league qualifier"], "It’s the listed prerequisite.", "p74"],
  ["Precision Skiing 401 explores Integrated and which other activities?", "Individual", ["Versatility", "Freestyle", "Race course"], "Precision Skiing 402 pairs Integrated with Versatility.", "p74"],
  ["Precision Skiing 402 explores Integrated and which other activities?", "Versatility", ["Individual", "Beginner progressions", "Telemark"], "Precision Skiing 401 pairs Integrated with Individual.", "p77"],
]);
addQuestions("AT", "ma", [
  ["The Alpine Trainer analysis must be supported by:", "Biomechanics and/or physics", ["Ski brand comparisons", "Lift statistics", "Resort rankings"], "Supporting details are required.", "p81"],
  ["At this level you analyze skiers:", "Of any level, up to Alpine Trainers", ["At the beginner level only", "At the expert level only", "Only on groomed runs"], "That’s the MA 401 outcome.", "p80"],
]);
addQuestions("AT", "clinic", [
  ["Learning priorities in clinic leading are based on:", "Participant needs and organizational needs", ["The leader’s favorite topic", "The weather forecast only", "The order of the Technical Manual"], "It’s the first listed outcome.", "p83"],
  ["Which is one Safe Space element?", "Intention and impact", ["Speed and rhythm", "Inclination and angulation", "Line and shape"], "It’s one of four named elements.", "p84"],
  ["“Make ‘I’ statements” comes from:", "Rudy Miick’s Safe Space System", ["The Alpine Technical Manual", "The NSAA Responsibility Code", "The National Assessment Activity List"], "Clinic Leading 402 uses this system.", "p84"],
]);
addScenarios("AT", "clinic", [
  {
    title: "Resort needs vs. group needs", student: "Group of Level 1–2 instructors",
    situation: "Your resort wants a clinic on the new beginner progression. The group keeps asking about their own skiing.",
    best: ["Set priorities that serve both: use their skiing to build the demonstrations needed for the progression.", "Yes. It integrates organizational and participant needs."],
    others: [["Stick to the resort’s topic and ignore the requests.", "Participant needs go unmet."], ["Drop the resort’s topic entirely.", "Organizational needs go unmet."]],
    points: ["Names both sets of needs", "Sets learning priorities", "Builds from learning outcomes"], src: "p83",
  },
]);
