// Each question applies the idea to a new case. No scores or saved answers.
// [what to watch, question, choices, index of the supported answer, explanation]
export const checks = {
  "double-slit": [
    "Each dot is one arrival. Watch the gaps between the stripes as more dots land.",
    "A detector records which opening each particle passed through. Nobody reads the file. Will the fine stripes still fade?",
    ["Yes", "Only if someone reads it"],
    0,
    "The interaction with the detector matters. When the paths leave fully distinguishable records, the fine interference stripes disappear even if nobody looks.",
  ],
  lens: [
    "Count how many copies of the same distant light you can see.",
    "You see two images. Could both brighten after a single flash?",
    ["It would take two flashes", "One flash could do it"],
    1,
    "Light from the same flash can take different routes around a massive object. One image can even brighten later than the other.",
  ],
  bell: [
    "Imagine two players in separate rooms. Watch how often their answers win when the angles change.",
    "Could one player use these wins to text the other instantly?",
    ["Yes, by choosing the angle", "No"],
    1,
    "Each player sees random answers. They discover the striking pattern only when they compare their lists using an ordinary message.",
  ],
  clocks: [
    "Follow two birthdays. Count the years on Earth and on the passing ship.",
    "Would the traveller feel their own heart beating in slow motion?",
    ["No", "Yes"],
    0,
    "The traveller and their watch age together. The difference appears when you compare elapsed times in the two descriptions of the trip.",
  ],
  "gravity-clock": [
    "Compare the time on two clocks held at different distances from the black hole.",
    "Two ideal clocks sit on different floors of a building. Which ticks a tiny bit faster relative to the other?",
    ["Upstairs", "Downstairs"],
    0,
    "The same effect exists on Earth. A clock held higher up gains a little time. The difference across a building takes extremely precise clocks to see.",
  ],
  polarizers: [
    "Think of each filter as choosing a direction for light to wiggle. Watch the light after the last filter.",
    "Where must the angled third filter go to bring some light back through two crossed filters?",
    ["After both", "Between them"],
    1,
    "After the crossed pair there is no light left in this ideal example. In the middle, the extra filter passes a new direction that can partly pass the last one.",
  ],
  circle: [
    "Trace a wave all the way around the loop. Its ends have to meet smoothly.",
    "Can exactly two and a half identical waves join smoothly around this loop?",
    ["Yes", "No"],
    1,
    "After half an extra cycle the wave comes back out of step. A whole number of cycles fits. The loop illustrates a possible hidden dimension. It gives no evidence that one exists.",
  ],
  orbit: [
    "Watch how far sideways the object goes while gravity pulls it inward.",
    "If gravity suddenly vanished in a circular orbit, which way would the object go?",
    ["Straight along its current heading", "Straight away from the planet"],
    0,
    "At that instant it is moving sideways. Gravity normally bends that path. Without the pull or any other force, it continues along a straight line.",
  ],
  chaos: [
    "The two lines start almost together. Look for the first place you can tell them apart.",
    "If two runs used exactly the same starting number and the same rule, could chaos alone separate them?",
    ["Yes", "No"],
    1,
    "This rule always gives the same next value for the same input. Chaos can magnify a tiny difference that was already there, including one introduced by rounding.",
  ],
  warming: [
    "Picture a bath warming slowly. Compare the temperature so far with where it will settle.",
    "In this model the extra heating stays fixed. Can the temperature still rise for a while?",
    ["Yes", "No"],
    0,
    "The system can still be gaining heat. As it warms it loses more heat to space. The temperature levels off when the incoming and outgoing energy balance.",
  ],
  charge: [
    "Imagine filling a cup through a narrow tube. Watch how long it takes to reach the timer mark.",
    "Keep the same cup size and target. Double the electrical resistance. How long does the timer take?",
    ["Half as long", "Twice as long"],
    1,
    "Resistance slows the flow of charge. In this circuit, doubling it doubles the time to reach the same fraction of the supply voltage.",
  ],
  pi: [
    "Count the share of dots inside the circle. Multiplying that share by four gives a guess for pi.",
    "Will adding one random dot always improve the guess?",
    ["No", "Yes"],
    0,
    "The next dot could land on either side. With more random throws, estimates usually get closer to pi, but any one guess can get worse.",
  ],
  test: [
    "Look at everyone who gets an alert. How many really have the imaginary condition?",
    "The same test is used in a group where the condition is rarer. What happens to the share of alerts that are false?",
    ["It falls", "It rises"],
    1,
    "More people in that group are free of the condition. Even a small false alarm rate can produce many alerts compared with the few real cases. This example uses invented numbers.",
  ],
  detour: [
    "Count minutes along each route. Some squares cost extra time.",
    "A shortcut crosses three blocks at five minutes each. A detour takes six blocks at two minutes each. Which wins?",
    ["The detour", "The shortcut"],
    0,
    "Six times two is 12 minutes. Three times five is 15. Counting blocks alone would have sent you the slower way.",
  ],
  transit: [
    "Watch the dip in the star’s brightness as the planet moves across its face.",
    "A small planet covers 1% of the star. If its diameter triples, roughly how much does it cover?",
    ["3%", "9%"],
    1,
    "The shadow gets three times as wide and three times as tall. That gives nine times the area when the whole disk is in front of the star. The light drop also depends on the brightness of the patch it covers.",
  ],
  "string-duality": [
    "Follow the two colours separately, then add them. This is a possibility in a string model.",
    "Two descriptions give the same total here. Does that prove the universe contains tiny strings?",
    ["Yes", "No"],
    1,
    "The match tells us how two calculations are related inside this model. Testing whether it describes nature requires observations.",
  ],
  absorption: [
    "Each layer takes a share of the light left by the layer before it.",
    "Start with 80 units of light. Each layer lets half through. How much gets through three layers?",
    ["10", "20"],
    0,
    "After each layer the amount goes from 80 to 40, then 20, then 10. You halve what remains each time.",
  ],
  hawking: [
    "Compare a black hole’s predicted temperature with the faint background glow of space.",
    "In this simple prediction, a black hole loses half its mass. What happens to its temperature?",
    ["It halves", "It doubles"],
    1,
    "For an isolated, uncharged black hole that does not spin, the predicted temperature goes up as mass goes down. This calculation does not establish a detection of Hawking radiation from a black hole.",
  ],
  neutrinos: [
    "The colours stand for different kinds of neutrino. Watch the chance of detecting each kind.",
    "Does a longer journey always make a different kind more likely?",
    ["No", "Yes"],
    0,
    "The chances rise and fall. At some distances the original kind becomes likely again. This example keeps the energy fixed and uses just two kinds.",
  ],
  "quantum-computer": [
    "Each row is one possible three-digit answer. The bars show how often to expect it over many fresh runs.",
    "With only 000 and 111 equally likely, you just measured 000. What can the next fresh run give?",
    ["Only 111", "Either one"],
    1,
    "The three digits agree within a run. Across fresh runs there is no rule forcing them to alternate. Even ten identical answers in a row are possible.",
  ],
  teleportation: [
    "Compare Bob’s final state with the one Alice started with. Watch what her two ordinary bits let him fix.",
    "When Bob recovers the unknown state, does Alice still have an identical original?",
    ["No", "Yes"],
    0,
    "Alice’s measurement changes her original. Bob uses their shared quantum link and her ordinary message to recover the state. The process cannot deliver it faster than light.",
  ],
  "error-correction": [
    "Read each check as a question about two neighbours. Do they agree?",
    "A repair rule assumes just one flip. If two bits flip instead, can the rule make things worse?",
    ["Yes", "No"],
    0,
    "Two wrong bits can agree with each other. They make the remaining correct bit look odd. Flipping that one leaves all three wrong.",
  ],
  grover: [
    "Follow the chance of opening the winning box. Look for the point where another round hurts.",
    "Should you always run as many rounds as the computer allows?",
    ["Yes", "No"],
    1,
    "The chance rises and falls as the quantum waves combine. Going past the first high point can make success much less likely.",
  ],
  tunnelling: [
    "Watch the fraction of electrons that get through the barrier. Think of repeating the same try many times.",
    "If the chance is 1 in 10, must exactly one of the next ten get through?",
    ["No", "Yes"],
    0,
    "One in ten is a long-run average. A short batch could give zero, one or several successes even with the same barrier.",
  ],
  starflight: [
    "Count how many stars appear in the forward half of the sky as the traveller speeds up.",
    "If the traveller changes speed, do the actual stars have to rush across space to make this pattern?",
    ["Yes", "No"],
    1,
    "Motion changes the directions from which the traveller measures light arriving. The stars can keep their positions in the original frame.",
  ],
  chirp: [
    "Listen for the rising pitch, or watch the ripples bunch closer together. The audio represents a changing signal.",
    "Would a microphone floating in empty space hear that chirp directly?",
    ["No", "Yes"],
    0,
    "A microphone needs a material such as air to carry sound. Here a computer turns the changing rhythm of gravitational waves into audio.",
  ],
  "galaxy-rotation": [
    "The dots are measured speeds. Watch where the model line misses them, especially near the outside.",
    "If a model fits the dots after adding unseen mass, have we identified what that mass is made of?",
    ["Yes", "No"],
    1,
    "Rotation tells us about the gravitational pull. A good fit is useful evidence, but the curve alone cannot tell us the identity of a particle.",
  ],
  bb84: [
    "Compare the bits Alice and Bob keep. Look for disagreements, especially in a small sample.",
    "They check ten bits and all agree. Does that guarantee nobody listened?",
    ["No", "Yes"],
    0,
    "A small sample can miss errors by chance. Real equipment also introduces errors. Real systems need further checks before anyone uses a key.",
  ],
};
export function checkpoint(slug) {
  const [, question, choices, correct, why] = checks[slug];
  const group = document.createElement("fieldset"),
    title = document.createElement("legend"),
    answer = document.createElement("p");
  title.textContent = question;
  group.className = "check-idea";
  group.append(title);
  answer.setAttribute("role", "status");
  choices.forEach((label, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.setAttribute("aria-pressed", "false");
    button.onclick = () => {
      for (const b of group.querySelectorAll("button"))
        b.setAttribute("aria-pressed", String(b === button));
      answer.textContent =
        (i === correct
          ? "Exactly. "
          : "The answer is “" + choices[correct] + "”. ") + why;
    };
    group.append(button);
  });
  group.append(answer);
  return group;
}
