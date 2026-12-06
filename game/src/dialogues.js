// Dialogue trees: each NPC is a vertex of the puzzle graph. A topic is a
// button the player can press; topics appear as the story grows, and some
// hand over an item, a phrase, or a clue. An NPC remembers what happened:
// topics change after each delivery, so the same character is never the
// same conversation twice. Phrases learned here are inventory for the
// finale (dialogue as inventory): the last letter is addressed by choosing
// the right phrase.
export const DIALOGUES = {
  pakpos: {
    name: 'Pak Pos',
    color: '#8a94b8',
    blip: 140,
    greeting: (s) => s.flags.metPakPos
      ? ['Back already, courier? The night is young and the letters are not getting any younger.']
      : ['So. The new night courier. I am Pak Pos, head of this office. "Sesuai prosedur." That means: by the book. The book is old and the book is right.'],
    topics: [
      {
        id: 'job', label: 'What is this place?', when: () => true,
        lines: () => ['This is the Dead Letter Office. Letters that never arrived, because their readers died first. We deliver them anyway. Someone has to. The dead are very particular about their mail.'],
      },
      {
        id: 'first', label: 'Where do I start?', when: (s) => !s.flags.letter1Stamped,
        lines: () => ['Start with the stamp. A letter is not a letter until it is stamped — that is the rule, and the rule is older than both of us. Take the stamp from your desk. Stamp Letter 1. Then find Wulan on Fog Street.'],
      },
      {
        id: 'ink', label: 'The ink pad is dry.', when: (s) => s.flags.letter1Stamped && !s.flags.inkMade,
        lines: () => ['Of course it is dry. Ink does not make itself. Soot from a chimney tin, rainwater from the barrel outside — mix them, and the pad will drink again. A post office runs on soot and rain.'],
        effect: (s) => { if (!s.journal.includes('ink-recipe')) s.journal.push('ink-recipe'); },
      },
      {
        id: 'sender', label: 'Undelivered mail returns to its sender?', when: (s) => s.letters >= 2,
        lines: () => ['That is what the board says, and the board is never wrong. A letter that cannot find its reader finds its writer instead. Remember that, courier. Remember it when the last letter has no name on it.'],
        effect: (s) => { if (!s.phrases.includes('returns-to-sender')) s.phrases.push('returns-to-sender'); },
      },
      {
        id: 'progress', label: 'How am I doing?', when: (s) => s.letters >= 1,
        lines: (s) => [`${s.letters} of 5 delivered. ${s.letters === 5 ? 'All of them. Dawn is coming, courier.' : 'Keep going. The night keeps what the dawn does not take.'}`],
      },
      {
        id: 'tower', label: 'What is the Clock Tower?', when: (s) => s.letters >= 3,
        lines: () => ['The last door. Midnight is a door, and the tower is where it opens. The last letter goes there. You will know it when you see it — it has no name on it, and the handwriting will look familiar.'],
      },
    ],
  },
  wulan: {
    name: 'Wulan',
    color: '#7ec8e8',
    blip: 320,
    greeting: (s) => s.flags.talkedWulan
      ? ['Operator. You again. The lines are quiet tonight. They are always quiet. I keep them open anyway.']
      : ['Operator speaking. Oh — a living one. You must be the courier. I have been waiting for a call since 1926. The line is never dead. Only the callers are.'],
    topics: [
      {
        id: 'deliver1', label: 'Deliver Letter 1', when: (s) => s.inventory.includes('letter1') && s.flags.letter1Stamped,
        lines: () => ['A letter. For me? ... It is from my mother. She wrote it the night I died, and the post office lost it for a hundred years. Tell her — no. She knows. She always knew I would answer one day. Thank you, courier.'],
        effect: (s) => { deliverTo(s, 'letter1', 'Wulan'); },
      },
      {
        id: 'phone', label: 'Who calls the telephone box?', when: () => true,
        lines: () => ['No one calls. Everyone listens. The box rings for the living sometimes — they pick it up, hear the sea, and hang up, frightened. It is only me, breathing. Ghosts breathe out of habit.'],
        effect: (s) => { if (!s.phrases.includes('line-never-dead')) s.phrases.push('line-never-dead'); },
      },
      {
        id: 'piece', label: 'What is this torn paper?', when: (s) => s.inventory.includes('piece1'),
        lines: () => ['That fell out of a letter that came apart in my hands, years ago. I kept the piece. It says RARA. The rest of it is out there — a notice board, a mango tree. Paper travels, even torn paper.'],
      },
    ],
  },
  oyen: {
    name: 'Si Oyen',
    color: '#e8c88a',
    blip: 520,
    greeting: (s) => s.flags.oyenFed
      ? ['Meong. (Translation: the warehouse is yours, the night is yours, and I am coming with you. Cats do not ask. Cats accompany.)']
      : ['Meong. (Translation: this step is mine, the key is mine, and you may look at the fish bucket at the Old Pier if you like. I am not stopping you. I am simply sitting here.)'],
    topics: [
      {
        id: 'feed', label: 'Give the fish', when: (s) => s.inventory.includes('fish') && !s.flags.oyenFed,
        lines: () => ['Meong!! (Translation: FISH. Real fish. Silver and still flopping, in a ghostly sort of way. You may pass, courier. You may have the key. You may have my eternal, conditional respect.)'],
        effect: (s) => {
          s.flags.oyenFed = true; s.flags.hasWarehouseKey = true; s.flags.oyenFollows = true;
          removeItemLocal(s, 'fish'); takeItemLocal(s, 'warehouse_key');
          if (!s.journal.includes('oyen-key')) s.journal.push('oyen-key');
        },
      },
      {
        id: 'cat', label: 'Why do you guard the warehouse?', when: () => true,
        lines: () => ['Meong. (Translation: someone has to. The thread is in there. The thread is important. Also, the step is warm. These two facts are related, and I will not explain how.)'],
      },
      {
        id: 'follow', label: 'You are following me now.', when: (s) => s.flags.oyenFollows,
        lines: () => ['Meong. (Translation: I am not following you. I am patrolling. The night is my territory, and you are my courier. That is how it works now.)'],
      },
    ],
  },
  nakhoda: {
    name: 'Nakhoda',
    color: '#9ab8a0',
    blip: 110,
    greeting: (s) => s.flags.talkedNakhoda
      ? ['Ah, the courier again. The tide is still deciding. The tide always decides. I only row.']
      : ['Dulu, before I died, I also waited for a boat that never came. Now I am the boat that never comes. One coin, courier. The boat that never came still charges a fare.'],
    topics: [
      {
        id: 'pay', label: 'Pay one coin for the boat', when: (s) => s.inventory.includes('coin') && !s.flags.boatPaid,
        lines: () => ['A coin. Tarnished, honest, and exactly one. ... Good. The boat moves for you now, courier. The Clock Tower is across the water, where the road cannot go. Mind the fog. The fog minds you.'],
        effect: (s) => {
          s.flags.boatPaid = true; s.flags.towerOpen = true;
          removeItemLocal(s, 'coin');
          if (!s.journal.includes('boat-open')) s.journal.push('boat-open');
        },
      },
      {
        id: 'fare', label: 'Why one coin?', when: () => true,
        lines: () => ['Because two would be greed, and none would be charity, and the river keeps its accounts either way. A coin that sank is still a coin. Fish one from the well in the Dusk Garden — the garden keeps what the river drops.'],
        effect: (s) => { if (!s.journal.includes('coin-well')) s.journal.push('coin-well'); },
      },
      {
        id: 'boat', label: 'The boat that never came?', when: (s) => s.flags.boatPaid,
        lines: () => ['It came for me, in the end. It comes for everyone, in the end. That is the secret the living never believe until the boat is under their feet.'],
        effect: (s) => { if (!s.phrases.includes('boat-never-came')) s.phrases.push('boat-never-came'); },
      },
      {
        id: 'tide', label: 'When does the boat leave?', when: () => true,
        lines: () => ['High tide, 01:00, says the board. But the board is a suggestion. The water decides. Pay the fare, and the water will decide in your favour. It usually does. Usually.'],
      },
    ],
  },
  mbok: {
    name: 'Mbok Sari',
    color: '#c8a878',
    blip: 240,
    greeting: (s) => s.flags.talkedMbok
      ? ['Nak, you came back. The garden grows better when someone is walking in it. Sit a moment. The mangoes are listening.']
      : ['Nak, welcome to the Dusk Garden. I am Mbok Sari. I garden here. I gardened here when I was alive, and I garden here now that I am not. The plants do not mind. Neither do I.'],
    topics: [
      {
        id: 'magnet', label: 'May I borrow the magnet?', when: (s) => !s.flags.magnetTaken,
        lines: () => ['Take it, Nak. Tools are for using, not for keeping. A magnet and a thread make a long arm — and the well in this garden is deep, and it keeps a coin at the bottom. The garden told me. The garden tells me everything.'],
        effect: (s) => { s.flags.magnetTaken = true; takeItemLocal(s, 'magnet'); if (!s.journal.includes('magnet-well')) s.journal.push('magnet-well'); },
      },
      {
        id: 'bees', label: 'The bees block the tower path.', when: () => true,
        lines: () => ['Bees like honey, Nak, not smoke. Smoke makes them angry, and angry bees remember. Honey makes them generous, and generous bees move aside. Remember that when you carry honey.'],
      },
      {
        id: 'plants', label: 'Ask the plants first?', when: () => true,
        lines: () => ['Always, Nak. If you want something, ask the plants first. They will tell you where it is, or they will grow it for you, or they will tell you that you do not need it. Plants are honest that way.'],
        effect: (s) => { if (!s.phrases.includes('ask-the-plants')) s.phrases.push('ask-the-plants'); },
      },
      {
        id: 'honey', label: 'Thank you — for everything.', when: (s) => s.letters >= 3 && !s.flags.honeyGiven,
        lines: () => ['Darman got his letter, Nak. He is smiling at the roses now. Take this honey — the bees made it, but I asked nicely. Give it to the hive by the tower path, and the bees will let you through. They owe me a favour.'],
        effect: (s) => { s.flags.honeyGiven = true; takeItemLocal(s, 'honey'); },
      },
    ],
  },
  joko: {
    name: 'Joko',
    color: '#7ea8c8',
    blip: 200,
    greeting: (s) => ['I watched you stamp it. I have been watching the mail for a hundred years. It is the only thing that still arrives.'],
    topics: [
      {
        id: 'deliver2', label: 'Deliver Letter 2', when: (s) => s.inventory.includes('letter2') && s.flags.inkMade && s.flags.letter2Stamped,
        lines: () => ['It is from my sister. She wrote: "The sea took you, but the mail never did." ... I can go now. The water is warm tonight, for the first time. Tell Nakhoda the boat can wait a little. It has waited this long.'],
        effect: (s) => { deliverTo(s, 'letter2', 'Joko'); },
      },
      {
        id: 'sea', label: 'What is the sea like, down there?', when: () => true,
        lines: () => ['Quiet. The sea is very quiet, once you are part of it. The loud part is the waiting — waiting for a letter, waiting for a name to be said out loud again. You said mine. Thank you for that.'],
        effect: (s) => { if (!s.phrases.includes('sea-took-you')) s.phrases.push('sea-took-you'); },
      },
    ],
  },
  darman: {
    name: 'Pak Darman',
    color: '#a8b878',
    blip: 170,
    greeting: (s) => ['Mbok still talks to me. She pretends she is talking to the plants. The plants don\'t mind. Neither do I.'],
    topics: [
      {
        id: 'deliver3', label: 'Deliver Letter 3', when: (s) => s.inventory.includes('letter3') && s.flags.inkMade && s.flags.letter3Stamped,
        lines: () => ['A letter. From Mbok? ... "The roses bloomed, Darman. You would have liked this year\'s." I would have. I do. Tell her the roses are beautiful, and tell her I am not gone — I am only in the next bed over.'],
        effect: (s) => { deliverTo(s, 'letter3', 'Pak Darman'); },
      },
      {
        id: 'roses', label: 'The roses only bloom at dusk?', when: () => true,
        lines: () => ['They bloom when someone is looking. Roses are like letters that way: they need a reader. Mbok reads them every evening. I read her, reading them. It is enough. It has always been enough.'],
      },
    ],
  },
  rara: {
    name: 'Rara',
    color: '#d8a0c8',
    blip: 420,
    greeting: (s) => ['Midnight is a door. You just have to know which way it opens. My father made the clock. The clock made me wait. Waiting is a kind of work, you know.'],
    topics: [
      {
        id: 'deliver4', label: 'Deliver Letter 4', when: (s) => s.inventory.includes('letter4') && s.flags.addressSolved,
        lines: () => ['It found me. RARA — CLOCK TOWER GATE — AT MIDNIGHT. You rebuilt my address from torn paper. My father wrote this letter the night the clock stopped. He said: "When the clock moves again, you can go." It is moving, courier. Can you hear it?'],
        effect: (s) => { deliverTo(s, 'letter4', 'Rara'); },
      },
      {
        id: 'clock', label: 'Why did the clock stop?', when: () => true,
        lines: () => ['Because the last letter never arrived. A clock is a promise that time will come back. When the mail stops, time stops too. Deliver the last letter, courier, and the clock will remember how to move.'],
        effect: (s) => { if (!s.phrases.includes('midnight-is-a-door')) s.phrases.push('midnight-is-a-door'); },
      },
      {
        id: 'father', label: 'Your father, the clockmaker?', when: () => true,
        lines: () => ['He is in the gears. Not dead — wound. He ticks. When the tower hums, that is him, humming. He hums the same note as the bees. The tower and the garden sing to each other, and nobody told them to.'],
      },
    ],
  },
};

// Local helpers so this file stays free of import cycles with state.js.
function takeItemLocal(s, id) {
  if (!s.inventory.includes(id)) s.inventory.push(id);
}
function removeItemLocal(s, id) {
  s.inventory = s.inventory.filter((x) => x !== id);
  if (s.selected === id) s.selected = null;
}
function deliverTo(s, letterId, recipient) {
  removeItemLocal(s, letterId);
  s.letters += 1;
  s.delivered.push({ letter: letterId, to: recipient });
  if (letterId === 'letter1') s.flags.talkedWulan = true;
}
