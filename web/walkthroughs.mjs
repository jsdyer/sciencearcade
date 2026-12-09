// Each stop applies actual experiment controls. An omitted first setup means the
// normal opening setup. The first sentence replaces the technical introduction.
import { presets } from "./quantum.mjs";
import { dwarf } from "./galaxies.mjs";
export const walks = {
  "double-slit": [
    "Imagine sending light through two narrow openings, one tiny arrival at a time. Each arrival leaves one dot. Look for stripes as the dots add up.",
    [
      "A few dots",
      [20, 100, 100, 550],
      "With only 20 dots it’s hard to tell where the next one might land.",
    ],
    [
      "Send 3,000",
      [3000, 100, 100, 550],
      "Light can reach the screen by either opening. The two possibilities reinforce each other in some places and cancel in others. That makes stripes.",
    ],
    [
      "Record which opening",
      [3000, 0, 100, 550],
      "Both openings are still there. Now the paths leave different records, so the narrow stripes disappear. Nobody has to read the record.",
    ],
    "Interference means that combining two possible paths changes where light is likely to arrive.",
  ],
  lens: [
    "Gravity bends light. Imagine a distant light behind a heavy object. The bright shapes are different views of that one light.",
    [
      "Off centre",
      null,
      "Light reaches you around opposite sides of the object. Count the images.",
    ],
    [
      "Move almost in line",
      [0.06, 0.12],
      "The light source still looks round up close. Gravity spreads its image into a ring that is brighter on one side.",
    ],
    [
      "Line them up",
      [0, 0.12],
      "Now light can come around every side equally. You see a ring. Move back one step to break it open.",
    ],
    "An Einstein ring is an image made by gravity. A gravitational lens is anything massive enough to bend the light noticeably.",
  ],
  bell: [
    "Two players can plan together, then play in separate rooms. Each gets a red or blue card from a fair, independent draw. Each answers yes or no. They win if their answers match, except when both cards are blue. Then they must disagree.",
    [
      "See the limit",
      [0],
      "Suppose both always say yes. They win unless both cards are blue. That wins three times out of four on average. No advance plan does better. The yellow line marks that limit.",
    ],
    [
      "Turn the filters",
      [22.5],
      "Now each card tells its player which way to turn a light filter. They use linked particles of light to get their answers. At these angles they beat the limit. Real experiments have crossed it too.",
    ],
    [
      "Turn farther",
      [45],
      "The advantage disappears at this angle. What matters is the pattern across many pairs. Neither player can choose the other’s answer or send an instant message.",
    ],
    "The four short bars are the four card pairs. A and B mean red, the little marks mean blue. Each bar scores a win as +1 and a loss as −1, averaged over many rounds. The last bar already accounts for the reversed rule. In these examples a total of 0 means half the rounds are wins, 2 means three quarters and 4 means every round. Physicists call this the CHSH score.",
  ],
  clocks: [
    "You take a fast spaceship trip. A friend stays on Earth. Compare how much time passes on your two clocks during ten Earth years.",
    ["Stay home", [0], "Side by side, both clocks count ten years."],
    [
      "Fly very fast",
      [80],
      "At 80% of light speed your clock counts six years while the Earth clock counts ten. Your watch feels perfectly normal to you.",
    ],
    [
      "Go even faster",
      [99],
      "Now you experience only about 17 months. This example compares steady motion in Earth’s frame and leaves out the turn and acceleration.",
    ],
    "Time dilation means that two clocks following different paths can record different amounts of time.",
  ],
  "gravity-clock": [
    "Put one clock far from a black hole. Hold another at a fixed spot nearby. How many minutes does the nearby clock count during one distant hour?",
    ["Farther away", [10], "The nearby clock counts about 57 minutes."],
    [
      "Move closer",
      [2],
      "Now it counts about 42 minutes. Nothing feels slow beside that clock.",
    ],
    [
      "Hover near the edge",
      [1.01],
      "Only about six minutes pass there. Holding still so close would take an enormous push. A falling clock follows a different path.",
    ],
    "The horizon is the boundary beyond which light cannot escape. A distance of 2 here means twice the horizon radius from the centre.",
  ],
  polarizers: [
    "Think of each filter as letting light through along one direction. The two outside filters are turned at right angles. Can adding another filter brighten the far side?",
    [
      "Two filters",
      null,
      "The first passes one direction. The last blocks that direction. The far side is dark.",
    ],
    [
      "Add one diagonally",
      [1, 45],
      "Some light gets through the middle filter, now lined up diagonally. Part of that light can pass the final filter. One eighth of the original beam gets through.",
    ],
    [
      "Turn the middle one",
      [1, 0],
      "The middle filter now points the same way as the first. The far side goes dark again.",
    ],
    "Polarization describes the direction of the light’s electric field. A filter selects the part along its own direction.",
  ],
  circle: [
    "Imagine a tiny extra direction that loops back on itself. A wave going round must meet itself smoothly. This is a thought experiment.",
    [
      "Fit two waves",
      null,
      "Two complete waves share the loop. Look at the distance each one takes up.",
    ],
    [
      "Shrink the loop",
      [1.5, 2],
      "Half the room means each wave must be half as long.",
    ],
    [
      "Fit four waves",
      [1.5, 4],
      "Each wave gets shorter again. Very short waves can take a lot of energy to excite, one reason a tiny extra direction could be hard to notice.",
    ],
    "Wavelength is the distance between repeating peaks. There is no established observation of this extra direction.",
  ],
  orbit: [
    "Throw something sideways above a planet. Gravity keeps pulling it down. If the surface curves away fast enough, the object keeps missing the planet.",
    ["Throw slowly", [0.35], "This path hits the planet."],
    [
      "Find a circle",
      [1],
      "Now the object falls around the planet. Gravity is still pulling on it the whole time.",
    ],
    [
      "Give it more speed",
      [1.42],
      "It has enough speed to escape in this model. The path keeps going beyond the picture.",
    ],
    "A speed of 1 is the speed for a circular orbit here. The model leaves out air and other bodies.",
  ],
  chaos: [
    "Start two calculations just a millionth apart. Give them exactly the same rule. Follow the two lines from left to right.",
    [
      "Start almost together",
      null,
      "At first the lines look identical. By step 17 their values differ by more than a tenth.",
    ],
    [
      "Start even closer",
      [-9, 4],
      "Even a billionth makes a difference eventually. Knowing the rule perfectly still leaves uncertainty about the starting point.",
    ],
    [
      "Change the rule",
      [-9, 2.8],
      "Now the lines stay together. Only some rules magnify tiny differences this strongly.",
    ],
    "Chaos means that a fixed rule can be very sensitive to small differences in starting conditions.",
  ],
  warming: [
    "Imagine turning up a thermostat. The room takes time to warm. Here the oceans help explain why Earth also takes time to respond.",
    [
      "Keep CO₂ unchanged",
      [280, 3, 40],
      "The model starts in balance. With nothing changed, the temperature line stays flat.",
    ],
    [
      "Double CO₂ and hold it",
      [560, 3, 40],
      "We instantly double the amount of CO₂ in the air and hold it there. The planet keeps gaining heat for decades. This is an imaginary experiment. Stopping emissions would be a different experiment.",
    ],
    [
      "Make the response slower",
      [560, 3, 80],
      "After 50 years the warming is smaller, even though both runs head towards the same 3°C rise. This is a simplified example.",
    ],
    "ppm counts CO₂ molecules per million air molecules. The response time describes how quickly the model approaches its eventual warming.",
  ],
  charge: [
    "Imagine filling a small tank through a narrow pipe. Here electricity builds up in a part called a capacitor. A timer goes off when the rising line reaches 3 volts.",
    [
      "Start the timer",
      null,
      "The line reaches the trigger in just under one second.",
    ],
    [
      "Narrow the flow",
      [20, 100],
      "Twice the resistance slows the charging. The timer takes twice as long.",
    ],
    [
      "Double the storage too",
      [20, 200],
      "The capacitor now needs twice as much charge to reach the same voltage. The wait doubles again.",
    ],
    "Resistance limits current. Capacitance tells you how much charge is needed for a given change in voltage.",
  ],
  pi: [
    "Drop dots at random into a square with a circle inside it. Roughly three quarters land in the circle. Multiply the fraction inside by four to estimate π.",
    [
      "Drop ten dots",
      [10, 7],
      "One dot changing sides would move your answer by 0.4. Ten is a very small sample.",
    ],
    [
      "Drop 4,000",
      [4000, 7],
      "The estimate usually settles closer to 3.14 as the sample grows. An individual run can still miss.",
    ],
    [
      "Try a different scatter",
      [4000, 9],
      "Same number of dots, different answer. Try changing the random seed below to repeat the experiment.",
    ],
    "π is a circle’s distance around divided by its diameter. The circle fills π divided by four of this square’s area.",
  ],
  test: [
    "Imagine testing 10,000 people for a fictional condition. Green shows correct positive results. Gold shows false alarms. Which group is bigger?",
    [
      "Rare condition",
      null,
      "Only 100 people have it. The test spots 90 of them. It also flags 5 in every 100 people without it. That small share of 9,900 gives 495 false alarms. Look at the bottom bar.",
    ],
    [
      "Make it more common",
      [20],
      "The test works exactly as before. Now most positive results are correct because many more people have the condition.",
    ],
    [
      "Try half the group",
      [50],
      "The starting mix changes how much a positive result tells you. These numbers are invented for learning probability.",
    ],
    "A false positive is a positive result in someone without the condition. The starting share is often called prevalence.",
  ],
  detour: [
    "Cross the map from the top left to the bottom right. Each ordinary square takes one minute. Gold squares are slow spots.",
    [
      "Clear traffic",
      [1],
      "Every square costs the same time. Taking fewer steps makes sense.",
    ],
    [
      "Add traffic",
      [9],
      "Crossing the gold squares now costs nine minutes each. Look where the quickest route goes instead.",
    ],
    [
      "Make delays worse",
      [15],
      "The detour saves even more time. The map stayed the same throughout.",
    ],
    "A route planner can give every step a cost in minutes and look for the smallest total.",
  ],
  transit: [
    "A distant planet is too small to see here. Instead, watch the star’s brightness as the planet passes in front. Look for a dip in the line.",
    [
      "Before it crosses",
      [10, 0, -1.4],
      "The planet is clear of the star. All the light reaches us.",
    ],
    [
      "Move to the middle",
      [10, 0, 0],
      "A planet one tenth as wide as the star covers one hundredth of its face. The star dims by 1%.",
    ],
    [
      "Double the planet’s width",
      [20, 0, 0],
      "The dip is four times deeper. Doubling the width makes the covered area four times larger.",
    ],
    "A transit is a crossing in front of a star. Here the whole star shines equally brightly.",
  ],
  "string-duality": [
    "Imagine a string moving around a loop. It can also wrap around the loop like thread on a spool. Watch the green and gold parts of the two bars.",
    [
      "Start with a big loop",
      [4, 2, 1],
      "One bar describes a big loop. The other describes a tiny one with the motion and wrapping numbers exchanged. Both totals are 16.25.",
    ],
    [
      "Exchange their roles",
      [0.25, 1, 2],
      "The colours trade places. The total stays the same. That agreement is the interesting part.",
    ],
    [
      "Try equal sizes",
      [1, 1, 1],
      "Now even the two pictures agree. This is a mathematical feature of a proposed string model. Whether nature works this way is still open.",
    ],
    "Momentum describes motion around the loop. Winding counts wraps. This swap between two descriptions is an example of duality.",
  ],
  absorption: [
    "Imagine each identical layer lets half the incoming light through. Start with 100 units of light. How much reaches the far side?",
    ["One layer", [100, 50], "Half gets through. You have 50 left."],
    [
      "Two layers",
      [200, 50],
      "The next layer takes half of the remaining 50. You have 25 left.",
    ],
    [
      "Three layers",
      [300, 50],
      "Half of 25 is 12.5. Equal layers remove equal fractions, so the amount removed gets smaller.",
    ],
    "DU is a unit for the total amount of ozone above a patch of ground. Here each example layer contains 100 DU.",
  ],
  hawking: [
    "Stephen Hawking predicted that black holes give off faint heat. The surprising part is which ones would be hottest. Compare each with the leftover glow of the early universe.",
    [
      "Start as heavy as the Sun",
      null,
      "This black hole would be far colder than the background glow.",
    ],
    [
      "Shrink to the crossover",
      [-7.65],
      "At a tiny fraction of the Sun’s mass, the predicted temperature is about the same as the background.",
    ],
    [
      "Shrink again",
      [-9],
      "The smaller hole would be warmer. This radiation has yet to be directly detected from an astronomical black hole.",
    ],
    "Kelvin measures temperature starting at absolute zero. The mass slider changes by powers of ten so you can explore enormous differences.",
  ],
  neutrinos: [
    "Neutrinos are tiny particles that come in different kinds. Imagine sending out only the blue kind. Move a detector and count how many would show up as gold.",
    ["Measure at the start", [0, 1, 45], "They all start as the blue kind."],
    [
      "Move 500 km away",
      [500, 1, 45],
      "Nearly all now register as gold in this two-kind example. A detector that only counts blue would think the beam had disappeared.",
    ],
    [
      "Move twice as far",
      [1000, 1, 45],
      "The blue kind comes back. Real solar neutrinos involve three kinds and more complicated conditions.",
    ],
    "Physicists call a neutrino’s kind its flavour. Oscillation means the chances of detecting each kind change along the journey.",
  ],
  "quantum-computer": [
    "Read each row as three switches called A, B and C. A measurement gives one row of zeros and ones. A longer green bar means that row is more likely.",
    [
      "Watch just A",
      presets["First qubit"],
      "Only the first digit varies. Half the time you expect 000 and half the time 100. A qubit is a quantum bit that can give either result.",
    ],
    [
      "Make B follow A",
      presets["Entangled pair"],
      "Now the first two digits always agree. Look for bars beside 000 and 110. The third digit stays zero.",
    ],
    [
      "Make C follow B",
      presets["Three linked"],
      "Only 000 and 111 remain. You cannot predict which one you’ll get, but all three digits agree. Each measurement below starts a fresh run.",
    ],
    "A gate is one operation in the recipe. A shot means running it and reading the result once. Phase affects how possibilities combine later, even when today’s odds look identical.",
  ],
  teleportation: [
    "Alice wants a quantum bit at Bob’s end to match hers. Compare the two sets of bars. When all three pairs match, Bob has recovered the state.",
    [
      "Before the correction",
      null,
      "Alice and Bob shared a linked pair earlier. Alice has now measured her side. Bob needs to know her two-digit result to finish.",
    ],
    [
      "Use Alice’s message",
      [65, 35, 1, 1],
      "Bob uses the two digits Alice sent. The bars now match her original state. Alice lost that state when she measured. Her message travels at ordinary signal speeds.",
    ],
    [
      "Use the wrong instruction",
      [65, 35, 1, 2],
      "The bars no longer match. Bob still needs an ordinary message, so this cannot send information faster than light.",
    ],
    "A state describes how a quantum bit will respond to different measurements. The three bars describe that state. Each ordinary bit is a zero or one.",
  ],
  "error-correction": [
    "Imagine three lights that should agree. You can ask whether neighbours match without asking which lights are on. Can you work out which switch went wrong?",
    [
      "One mistake",
      null,
      "A differs from B and B differs from C. If just one switch changed, it must have been B.",
    ],
    [
      "Flip B back",
      [2, 2, 10],
      "That repairs the single mistake. All three agree again.",
    ],
    [
      "Fool the same repair",
      [5, 2, 10],
      "This time A and C both changed. The two checks look exactly the same. Flipping B makes all three agree on the wrong answer.",
    ],
    "This is a simple way to protect one quantum bit against a single flip. Other kinds of quantum errors need different protection.",
  ],
  grover: [
    "Imagine one winning box among 16. A quantum search changes the odds each round. The gold point shows your chance if you stop and look now.",
    [
      "Guess immediately",
      null,
      "One chance in 16 means about 6 wins in 100 tries.",
    ],
    [
      "Run three rounds",
      [4, 3],
      "Now you would win about 96 times in 100. This is a great time to stop.",
    ],
    [
      "Keep going",
      [4, 6],
      "The chance falls again. The steps that first built up the winning possibility can also cancel it out.",
    ],
    "Each ideal round uses a rule that marks the right answer without revealing it, then combines the possibilities. The graph shows repeated runs stopped at different rounds.",
  ],
  tunnelling: [
    "Picture a ball rolling towards a hill it cannot climb. An electron behaves differently. Even below the top it can sometimes turn up on the far side.",
    [
      "Try a thin barrier",
      null,
      "About 12 out of every 100 electrons get through. The green part of the bottom bar shows that chance.",
    ],
    [
      "Make it twice as wide",
      [0.48, 2, 4],
      "Now fewer than one in 100 gets through on average. The height stayed exactly the same.",
    ],
    [
      "Make it thinner",
      [0.1, 2, 4],
      "Many more make it through. Try sending a batch below. Each batch can give a slightly different count.",
    ],
    "Tunnelling is the chance of crossing a barrier that would stop a classical particle with the same energy. A nanometre is a billionth of a metre.",
  ],
  starflight: [
    "Both circles show the whole sky. Imagine flying straight towards the centre dot. A star on the dashed ring is directly beside you.",
    [
      "Start at rest",
      [0, 90],
      "The two views match. Find the gold star on the ring.",
    ],
    [
      "Fly at 80% of light speed",
      [80, 90],
      "The gold star now appears ahead of you. Its direction has shifted from 90° to about 37°.",
    ],
    [
      "Approach light speed",
      [99, 90],
      "Most stars crowd towards the front. Their positions in space have stayed the same. Your motion changes the directions their light seems to come from.",
    ],
    "This apparent shift in direction is called aberration. The picture leaves out changes in colour and brightness.",
  ],
  chirp: [
    "Two black holes circle each other faster and faster as they draw closer. We turn the ripples they make in space into a rising note you can hear.",
    [
      "Two small black holes",
      [5, 5, 75],
      "Listen to the climb. Starting at the same low note, this pair takes about four seconds to reach the end of our clip.",
    ],
    [
      "Make them heavier",
      [10, 10, 75],
      "The climb now takes about a second. Try the sound again.",
    ],
    [
      "Try two heavy ones",
      [30, 30, 75],
      "It’s over in less than a fifth of a second. The heavier pair climbs faster and this model also stops at a lower note.",
    ],
    "Hz counts waves per second. More waves per second sound higher. This sound comes from a calculation. Chirp Room has real observations.",
  ],
  "galaxy-rotation": [
    "Each gold dot shows how fast material moves around a galaxy. Farther right means farther from the centre. See if you can make the green prediction reach the dots.",
    [
      "Count gas and stars",
      null,
      "At the far right we measure about 46 km/s. The gas and stars we counted explain only about 16 km/s in this model.",
    ],
    [
      "Add invisible mass",
      [dwarf, 48, 2.4, 1, 100],
      "The green line now runs close to the dots. We added an invisible cloud of mass around the galaxy. Its gravity helps explain the higher speeds.",
    ],
    [
      "Add too much",
      [dwarf, 90, 2.4, 1, 100],
      "Now the prediction overshoots. The speeds help us test how much extra gravity is needed. They cannot tell us by themselves what dark matter is made of.",
    ],
    "A halo is the spread of extra mass in this example. A kiloparsec (kpc) is about 3,262 light years. DDO 154 is the name of the galaxy.",
  ],
  bb84: [
    "Alice sends a secret pattern using tiny packets of light. Bob tries to read them. Eve listens in. Look along the bottom row for exclamation marks.",
    [
      "Leave Eve out",
      null,
      "Alice and Bob keep only columns where they chose the same way to read the light. The equals signs show their answers match.",
    ],
    [
      "Let Eve listen",
      [1, 1, 4],
      "Three kept answers now disagree. Reading the light the wrong way can change what Bob gets, even if Eve sends a replacement.",
    ],
    [
      "Try Eve’s lucky batch",
      [1, 1, 1],
      "No disagreements this time. With so few checks Eve can get lucky. Try comparing 10,000 photons below.",
    ],
    "The + and × signs stand for two reading directions. The dash means discard. A photon is one packet of light. Real systems also have noise.",
  ],
};
