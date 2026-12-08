"""Narration for "What If You Traveled at the Speed of Light?" (user's script, verbatim, one sentence per scene).
(id, chapter, text, key word(s), pause after the sentence in seconds)"""

CHAPTERS = [
    (1, "THE IMPOSSIBLE JOURNEY"),
    (2, "HOW FAST IS LIGHT?"),
    (3, "TIME STARTS CHANGING"),
    (4, "WHAT WOULD YOU SEE?"),
    (5, "THE JOURNEY TO ANOTHER STAR"),
    (6, "WHY YOU CANNOT REACH LIGHT SPEED"),
    (7, "WHAT HAPPENS WHEN YOU RETURN?"),
    (8, "FINAL REVELATION"),
]

LINES = [
    # 1 THE IMPOSSIBLE JOURNEY
    ("s01", 1, "What if you could travel through space at almost the speed of light?", "speed of light", 3.05),
    ("s02", 1, "Imagine leaving Earth behind, accelerating faster and faster until ordinary distances become meaningless.", "faster and faster", 2.85),
    ("s03", 1, "The nearest stars are suddenly within reach.", "within reach", 2.85),
    ("s04", 1, "But something extraordinary happens when you approach the universe's ultimate speed limit.", "ultimate speed limit", 2.95),
    ("s05", 1, "Time itself begins to behave differently.", "Time itself", 3.05),
    ("s06", 1, "And the journey might change your understanding of reality forever.", "reality", 6.15),
    # 2 HOW FAST IS LIGHT?
    ("s07", 2, "Light travels at approximately 300,000 kilometers every second.", "300,000 kilometers", 2.85),
    ("s08", 2, "That's fast enough to circle Earth more than seven times in a single second.", "seven times", 2.85),
    ("s09", 2, "Sunlight takes just over eight minutes to reach us.", "eight minutes", 2.85),
    ("s10", 2, "And yet, even this incredible speed is not enough to cross the universe quickly.", "not enough", 2.85),
    ("s11", 2, "The nearest star system, Alpha Centauri, is more than four light-years away.", "four light-years", 2.85),
    ("s12", 2, "At ordinary spacecraft speeds, that journey would take tens of thousands of years.", "tens of thousands of years", 2.85),
    ("s13", 2, "But approaching the speed of light changes the equation.", "changes the equation", 6.05),
    # 3 TIME STARTS CHANGING
    ("s14", 3, "Einstein's theory of special relativity reveals something extraordinary.", "special relativity", 2.75),
    ("s15", 3, "The faster you move relative to someone else, the slower time passes for you compared with them.", "slower", 2.85),
    ("s16", 3, "This phenomenon is called time dilation.", "time dilation", 2.95),
    ("s17", 3, "Imagine traveling at 99 percent of the speed of light.", "99 percent", 2.75),
    ("s18", 3, "You might experience a much shorter journey than people watching from Earth.", "much shorter journey", 2.75),
    ("s19", 3, "Your clock and the clocks on Earth would no longer agree.", "no longer agree", 2.75),
    ("s20", 3, "You wouldn't feel your own time slowing down.", "wouldn't feel", 2.45),
    ("s21", 3, "Your heartbeat would feel normal.", "heartbeat", 2.25),
    ("s22", 3, "Your watch would tick normally.", "tick normally", 2.55),
    ("s23", 3, "But when you returned home, the difference could be enormous.", "enormous", 6.05),
    # 4 WHAT WOULD YOU SEE?
    ("s24", 4, "Traveling close to light speed would also change how the universe appears.", "universe appears", 2.75),
    ("s25", 4, "Light coming from different directions would appear distorted.", "distorted", 2.75),
    ("s26", 4, "Stars ahead of you would seem concentrated toward your direction of travel.", "concentrated", 2.75),
    ("s27", 4, "Their light could become shifted toward higher frequencies.", "higher frequencies", 2.75),
    ("s28", 4, "This is related to the relativistic Doppler effect.", "Doppler effect", 2.85),
    ("s29", 4, "The universe wouldn't simply look like a normal starry sky.", "normal starry sky", 2.65),
    ("s30", 4, "It would appear increasingly strange as your speed increased.", "increasingly strange", 6.05),
    # 5 THE JOURNEY TO ANOTHER STAR
    ("s31", 5, "Now imagine traveling to Alpha Centauri.", "Alpha Centauri", 2.75),
    ("s32", 5, "At ordinary speeds, reaching our nearest stellar neighbors would take an enormous amount of time.", "enormous amount of time", 2.75),
    ("s33", 5, "But at a speed very close to light speed, the journey could take only a few years according to the astronaut's own clock.", "only a few years", 2.85),
    ("s34", 5, "For people remaining on Earth, the elapsed time would be longer.", "longer", 2.75),
    ("s35", 5, "This is one of the most fascinating consequences of relativity.", "most fascinating", 2.75),
    ("s36", 5, "A journey that feels relatively short to the traveler could span many more years for everyone waiting back home.", "many more years", 6.05),
    # 6 WHY YOU CANNOT REACH LIGHT SPEED
    ("s37", 6, "But there is one enormous problem.", "enormous problem", 2.75),
    ("s38", 6, "You cannot accelerate a spacecraft with mass all the way to the speed of light.", "cannot", 2.85),
    ("s39", 6, "As its speed approaches this limit, the energy required to accelerate it further increases dramatically.", "energy", 2.85),
    ("s40", 6, "Reaching the exact speed of light would require unlimited energy.", "unlimited energy", 2.95),
    ("s41", 6, "And no known technology can overcome this fundamental physical limitation.", "fundamental", 2.75),
    ("s42", 6, "The speed of light isn't simply a challenge for engineers.", "challenge for engineers", 2.55),
    ("s43", 6, "It's built into the structure of our universe.", "structure of our universe", 6.15),
    # 7 WHAT HAPPENS WHEN YOU RETURN?
    ("s44", 7, "Now imagine returning to Earth after your journey.", "returning to Earth", 2.75),
    ("s45", 7, "You might have experienced only a few years.", "a few years", 2.65),
    ("s46", 7, "But considerably more time could have passed on Earth.", "considerably more time", 2.85),
    ("s47", 7, "Friends, family and entire generations might have moved on.", "entire generations", 3.15),
    ("s48", 7, "You wouldn't have traveled into the past.", "past", 2.55),
    ("s49", 7, "You would have experienced less time than the people who stayed behind.", "less time", 2.75),
    ("s50", 7, "In a very real scientific sense, traveling near the speed of light could allow you to travel into Earth's future.", "Earth's future", 6.35),
    # 8 FINAL REVELATION
    ("s51", 8, "The speed of light is more than just a number.", "more than just a number", 2.75),
    ("s52", 8, "It defines a fundamental limit of our universe.", "fundamental limit", 2.85),
    ("s53", 8, "And it reveals something almost unbelievable.", "almost unbelievable", 2.95),
    ("s54", 8, "Time is not experienced identically by everyone.", "not experienced identically", 2.85),
    ("s55", 8, "Your journey through space can change how much time passes for you compared with someone else.", "how much time passes", 2.95),
    ("s56", 8, "Perhaps the strangest part of the universe isn't how large it is.", "strangest part", 2.55),
    ("s57", 8, "It's that even time itself depends on how you move through it.", "how you move", 3.15),
    ("s58", 8, "And somewhere among the stars, the laws of physics are waiting to surprise us again.", "surprise us again", 3.75),
]
