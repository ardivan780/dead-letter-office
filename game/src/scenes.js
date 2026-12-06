// The five scenes as data (SCUMM-style): each hotspot is a rectangle with a
// label, a look line, and the action a click performs. No script is hidden in
// the scenes: puzzles.js reads these tables and decides what happens.
// Rectangles are in the 1280x720 logical field. The play area is y 112..612;
// the HUD owns the top 112 px and the inventory bar the bottom 108 px.
export const SCENE_DATA = {
  office: {
    name: 'Post Office',
    palette: 'sceneOffice',
    hotspots: [
      {
        id: 'pakpos', rect: [880, 190, 200, 380], label: 'Pak Pos', talk: 'pakpos', glyph: 'pakpos',
        look: 'Pak Pos, head of the Dead Letter Office. Spectacles, moustache, and the patience of a man who has stamped the same letter for forty years — thirty of them after dying.',
        useText: 'Pak Pos does not stamp people. "Sesuai prosedur," he says, without looking up.',
      },
      {
        id: 'pigeonholes', rect: [70, 150, 210, 190], label: 'Pigeonholes', glyph: 'holes',
        look: 'Five pigeonholes, one per letter, each labelled in careful handwriting. A pigeonhole is a small open box where a post office sorts mail. Four are empty. One still holds your rounds.',
        useText: 'The pigeonholes are for sorting, not for hiding. The letters belong out in the world, with their ghosts.',
      },
      {
        id: 'stampdesk', rect: [320, 400, 260, 170], label: 'Sorting desk', glyph: 'desk',
        look: 'Your sorting desk. A brass stamp, an ink pad gone grey and dry, and a stack of forms that say DEADLINE: DAWN in red. The stamp is the loudest thing in the room when it lands.',
        useText: 'You shuffle the forms. They shuffle back. Paperwork is the one thing death did not cure.',
      },
      {
        id: 'inkpad', rect: [600, 420, 110, 80], label: 'Ink pad', glyph: 'inkpad',
        look: 'The ink pad is dry as old bread. A grey smear is all that is left. Fresh ink would need soot and rainwater — the office gutter drips outside, and the chimney sweeps left a tin of soot somewhere.',
        useText: 'You press your thumb to the pad. It comes away grey and unimpressed.',
      },
      {
        id: 'soottin', rect: [720, 440, 90, 70], label: 'Tin of soot', take: 'soot', glyph: 'soottin',
        look: 'A tin of chimney soot, black as a sweep\'s handshake, left behind by the sweeps who clean the office flue. Soot and rainwater make ink — the dry ink pad on the desk is waiting for exactly this.',
        useText: 'You open the tin. Soot, fine and black and honest. Take it — ink is made, not found.',
      },
      {
        id: 'board', rect: [70, 360, 210, 160], label: 'Delivery board', glyph: 'board',
        look: 'The delivery board lists five names in chalk: WULAN, JOKO, DARMAN, RARA, and one line left blank. Underneath, in Pak Pos\'s hand: "Undelivered mail always returns to its sender."',
        useText: 'You read the board again. Five names. Five ghosts. One blank line that itches like a splinter.',
      },
      {
        id: 'wallclock', rect: [1140, 130, 100, 110], label: 'Wall clock', glyph: 'clock',
        look: 'The wall clock ticks backwards when nobody is watching. It says the night is young, which is a lie the clock tells politely.',
        useText: 'You tap the glass. The clock ticks once, smugly, and keeps its own time.',
      },
      {
        id: 'window', rect: [660, 150, 190, 170], label: 'Foggy window', glyph: 'window',
        look: 'Through the window: Fog Street, a lamp, and the telephone box where Wulan waits. The fog moves like something deciding whether to let you pass.',
        useText: 'You wipe the glass. The fog wipes back. Outside is where the work is.',
      },
      {
        id: 'poster', rect: [1150, 300, 100, 130], label: 'Poster: DEADLINE DAWN', glyph: 'poster',
        look: 'A poster, sun-bleached and stern: "DEADLINE: DAWN. Deliver before the sun, or the letters go back in the box for another hundred years."',
        useText: 'You salute the poster. It does not salute back. Posters never do.',
      },
    ],
  },
  street: {
    name: 'Fog Street',
    palette: 'sceneStreet',
    hotspots: [
      {
        id: 'phonebox', rect: [90, 180, 180, 370], label: 'Telephone box', glyph: 'phonebox',
        look: 'A red telephone box, fogged from the inside. Wulan, the switchboard ghost, waits in it — she has waited since the night the lines went dead. A torn scrap of paper is tucked behind the receiver.',
        useText: 'You lift the receiver. Dial tone, then a voice like a faraway switchboard: "The line is never dead. Only the callers are."',
      },
      {
        id: 'wulan', rect: [120, 300, 120, 250], label: 'Wulan', talk: 'wulan', glyph: 'wulan',
        look: 'Wulan, the switchboard ghost. She wears a headset over one ear and a smile that has connected ten thousand calls. She glows faintly, the colour of a dial tone.',
        useText: 'Wulan waves. "Operator," she says. "Always the operator. Never the caller."',
      },
      {
        id: 'lamp', rect: [350, 160, 90, 390], label: 'Street lamp', glyph: 'lamp',
        look: 'A street lamp, burning a patient yellow hole in the fog. Moths that died years ago still circle it, out of habit.',
        useText: 'You stand in the lamplight a moment. It is warm. It is the only warm thing on Fog Street.',
      },
      {
        id: 'vending', rect: [480, 300, 170, 250], label: 'Broken vending machine', glyph: 'vending',
        look: 'A vending machine, dark and silent, its coin slot rusted shut. Someone has written on it in chalk: "IT ATE MY COIN. I AM STILL HUNGRY." A ghost\'s complaint, filed and never answered.',
        useText: 'You kick it, gently, out of professional courtesy. It rattles. Nothing falls out. It never does.',
      },
      {
        id: 'oyen', rect: [690, 400, 140, 110], label: 'Si Oyen, the ghost cat', talk: 'oyen', glyph: 'oyen',
        look: 'Si Oyen, a ghost cat the colour of weak tea, asleep on the warehouse step. One ear twitches. He guards the warehouse key, and he guards it the way cats guard everything: by sitting on it.',
        useText: 'Oyen opens one eye. "Meong," he says, with the authority of a locked door.',
      },
      {
        id: 'warehouse', rect: [900, 220, 190, 340], label: 'Warehouse door', glyph: 'warehouse',
        look: 'The warehouse door, padlocked and patient. Inside: everything the office ever lost — thread, twine, spare stamps, and a hundred years of "we will need this one day". Oyen sits in front of it like a small, furry law.',
        useText: 'Locked. The padlock is old but honest. The key is under a cat, which is the oldest lock in the world.',
      },
      {
        id: 'rainbarrel', rect: [1120, 420, 120, 140], label: 'Rain barrel', take: 'rainwater', glyph: 'barrel',
        look: 'A rain barrel under the office gutter, full to the brim. The water is cold and clear and smells of night air. Ink needs water. This is water, and it is right here.',
        useText: 'You scoop a bucketful. The barrel barely notices. Rain is generous like that.',
      },
      {
        id: 'sign', rect: [1150, 150, 100, 90], label: 'Street sign: FOG ST.', glyph: 'sign',
        look: 'The street sign reads FOG ST. in letters that have been fogged over and wiped clean a thousand times. Underneath, someone scratched: "IF LOST, ASK THE CAT."',
        useText: 'Good advice. Cats know everything and tell you nothing, which is almost the same thing.',
      },
    ],
  },
  pier: {
    name: 'Old Pier',
    palette: 'scenePier',
    hotspots: [
      {
        id: 'nakhoda', rect: [110, 220, 190, 340], label: 'Nakhoda, the ferryman', talk: 'nakhoda', glyph: 'nakhoda',
        look: 'Nakhoda, the ferryman, leaning on his oar like other men lean on fences. His coat is salt-stiff, his beard is weather, and his eyes have watched the same black water for longer than the pier has stood.',
        useText: 'Nakhoda nods slowly, the way tides nod. "One coin," he says. "The boat that never came still charges a fare."',
      },
      {
        id: 'boat', rect: [340, 390, 300, 170], label: 'The ferry boat', glyph: 'boat',
        look: 'The ferry boat, "SRI MENANTI" — She Who Waits — painted on its side in flaking gold. It bobs on black water that reflects a moon the sky forgot to show. It will not move until the fare is paid.',
        useText: 'You step toward the boat. It rocks away from you, politely but firmly. No coin, no crossing. That is the rule, and the river keeps it.',
      },
      {
        id: 'fishbucket', rect: [680, 460, 110, 100], label: 'Bucket of fish', take: 'fish', glyph: 'bucket',
        look: 'A bucket of silver fish, fresh from a net that fishes itself. They flop in slow, ghostly arcs. A cat would cross a city for one of these. A particular cat, on a particular step, on Fog Street.',
        useText: 'You take a fish. It looks at you with one round eye, resigned. Fish understand fate better than people do.',
      },
      {
        id: 'lantern', rect: [820, 200, 90, 220], label: 'Pier lantern', glyph: 'lantern',
        look: 'A pier lantern, swaying on its hook. Its light is the colour of old tea, and it swings in time with the tide — out, in, out, in — like the pier is breathing in its sleep.',
        useText: 'You steady the lantern. It sways back anyway. Some things prefer to move.',
      },
      {
        id: 'tideboard', rect: [940, 200, 180, 160], label: 'Tide board', glyph: 'tideboard',
        look: 'The tide board, chalked in Nakhoda\'s hand: "HIGH TIDE 01:00 — BOAT LEAVES WHEN THE WATER SAYS SO." Tucked behind the board, a torn scrap of paper flutters: the second piece of a torn address.',
        useText: 'You read the board twice. The tide is a schedule written in water, and water keeps its appointments.',
      },
      {
        id: 'joko', rect: [1140, 360, 120, 200], label: 'Joko, the drowned sailor', talk: 'joko', glyph: 'joko',
        look: 'Joko, the drowned sailor, sitting on the end of the pier with his feet in the water that took him. He is younger than his ghost should be, and older than his smile. A letter would mean someone still remembers his name.',
        useText: 'Joko looks up. "You\'re the courier," he says. "I watched you stamp it. I\'ve been watching the mail for a hundred years. It\'s the only thing that still arrives."',
      },
      {
        id: 'water', rect: [340, 570, 600, 40], label: 'Black water', glyph: 'water',
        look: 'Black water, flat as a held breath. Somewhere under it, the river keeps everything it was ever given — coins, keys, and one ferryman\'s patience.',
        useText: 'You trail a hand in the water. It is cold enough to remember. Something small and round glints far below, and is gone.',
      },
    ],
  },
  garden: {
    name: 'Dusk Garden',
    palette: 'sceneGarden',
    hotspots: [
      {
        id: 'mbok', rect: [110, 240, 190, 320], label: 'Mbok Sari', talk: 'mbok', glyph: 'mbok',
        look: 'Mbok Sari, the gardener ghost, kneeling among the mango roots with a trowel that has outlived three owners. Her apron is full of pockets, and every pocket holds something useful. "Nak," she says, "if you want something, ask the plants first."',
        useText: 'Mbok Sari pats your hand. Her hand is warm, which is strange for a ghost, and kind, which is not strange at all.',
      },
      {
        id: 'well', rect: [380, 340, 170, 220], label: 'Old well', glyph: 'well',
        look: 'An old stone well, its bucket long gone. Down in the dark, something round and gold glints — a coin, dropped by someone in a hurry, a hundred years ago. An arm cannot reach it. A magnet on a thread could.',
        useText: 'You lean over the well and call down. The well answers with its own echo, which is the well\'s way of saying: bring a longer arm.',
      },
      {
        id: 'mango', rect: [600, 150, 190, 380], label: 'Mango tree', glyph: 'mango',
        look: 'A mango tree older than the garden, its branches heavy with fruit that glows faintly at dusk. Under its roots, half-buried in leaves, a torn scrap of paper: the third piece of a torn address.',
        useText: 'You pick a mango. It is warm from the day\'s last sun. The tree drops another at your feet, like a tip.',
      },
      {
        id: 'beehive', rect: [840, 200, 130, 180], label: 'Beehive', glyph: 'beehive',
        look: 'A beehive in the old oak, humming like a held note. The bees guard the path to the Clock Tower, and they guard it the way bees guard everything: completely, and without negotiation. Mbok says bees like honey, not smoke.',
        useText: 'You step closer. The hum rises a warning half-step. The bees are not angry. They are simply certain.',
      },
      {
        id: 'toolbox', rect: [1000, 430, 130, 130], label: 'Mbok\'s toolbox', take: 'magnet', glyph: 'toolbox',
        look: 'Mbok\'s toolbox, open and honest: twine, trowels, and a horseshoe magnet, dark with use. "Take what you need, Nak," Mbok said once. "Tools are for using, not for keeping."',
        useText: 'You lift the magnet. It tugs at the nails in your shoes. A magnet knows what it wants.',
      },
      {
        id: 'darman', rect: [1150, 300, 110, 260], label: 'Pak Darman', talk: 'darman', glyph: 'darman',
        look: 'Pak Darman, Mbok Sari\'s late husband, tending a rose bush that only blooms at dusk. He hums a song the garden remembers. He has been waiting for a letter the way soil waits for rain.',
        useText: 'Darman looks up from his roses. "Mbok still talks to me," he says. "She pretends she is talking to the plants. The plants don\'t mind. Neither do I."',
      },
      {
        id: 'flowers', rect: [380, 560, 300, 50], label: 'Night flowers', glyph: 'flowers',
        look: 'Night flowers, open only after dark, white as paper. Each one holds a drop of dew like a sealed letter. The garden grows quiet things here.',
        useText: 'You smell a night flower. It smells of rain and old paper — the two honest smells in the world.',
      },
    ],
  },
  tower: {
    name: 'Clock Tower',
    palette: 'sceneTower',
    hotspots: [
      {
        id: 'bigclock', rect: [480, 120, 320, 300], label: 'The great clock', glyph: 'bigclock',
        look: 'The great clock, four faces, one time: midnight, always midnight, until the last letter is delivered. Its hands have not moved in a hundred years. Its gears tick like a held breath.',
        useText: 'You watch the great clock. For a moment — just a moment — the second hand shivers, as if remembering how to move.',
      },
      {
        id: 'brassdoor', rect: [560, 420, 170, 160], label: 'Brass door', glyph: 'brassdoor',
        look: 'A brass door, green with age, set into the foot of the tower. Behind it: stairs that climb toward midnight, and the last mailbox in the world.',
        useText: 'The brass door is unlocked, which is worse than locked. Unlocked doors expect you to go in.',
      },
      {
        id: 'lastbox', rect: [840, 380, 150, 180], label: 'The last mailbox', glyph: 'lastbox',
        look: 'The last mailbox. Brass, patient, and empty for a hundred years. A slot just wide enough for one letter. Above it, a small plaque: "FOR THE ONE WHO CARRIES."',
        useText: 'You run a hand over the last mailbox. It is warm. Mailboxes should not be warm.',
      },
      {
        id: 'rara', rect: [100, 300, 170, 260], label: 'Rara, the clockmaker\'s daughter', talk: 'rara', glyph: 'rara',
        look: 'Rara, the clockmaker\'s daughter, small and bright as a struck match, sitting on the tower steps with a pocket watch that runs backwards. She has been twelve years old for a hundred years, and she is very good at waiting.',
        useText: 'Rara swings her legs. "Midnight is a door," she says. "You just have to know which way it opens."',
      },
      {
        id: 'gears', rect: [850, 150, 220, 180], label: 'Tower gears', glyph: 'gears',
        look: 'Tower gears, big as cartwheels, turning slower than thought. Each tooth is worn smooth by a century of midnight. They turn, and the tower hums a low note you feel in your teeth.',
        useText: 'You press your ear to a gear. It hums the same note the beehive hums. The tower and the garden are singing to each other.',
      },
      {
        id: 'stairs', rect: [1000, 420, 180, 140], label: 'Winding stairs', glyph: 'stairs',
        look: 'Winding stairs, climbing into dark that smells of brass and old rain. Every step is worn in the middle, where a hundred years of feet went up to wind the clock, and never came back down.',
        useText: 'You climb three steps. The dark above is patient. It can wait. It has waited this long.',
      },
      {
        id: 'dawn', rect: [1140, 120, 110, 120], label: 'A crack of dawn', glyph: 'dawn',
        look: 'A crack of dawn at the edge of the tower window — the first pale line of morning, a hundred years late and right on time. It is the colour of a letter finally opened.',
        useText: 'You watch the crack of dawn widen by a hair. Morning is coming. It has a long way to climb, but it is coming.',
      },
    ],
  },
};

// Which scenes a player may travel to right now.
export function reachableScenes(state) {
  const list = ['office', 'street', 'pier', 'garden'];
  if (state.flags.towerOpen) list.push('tower');
  return list;
}

// Hotspots currently visible in a scene (some appear only after story beats).
export function visibleHotspots(state, sceneId) {
  const all = SCENE_DATA[sceneId].hotspots;
  return all.filter((h) => {
    if (h.id === 'wulan' && state.flags.talkedWulan && state.letters >= 1) return false;
    if (h.id === 'joko' && state.letters >= 2) return false;
    if (h.id === 'darman' && state.letters >= 3) return false;
    if (h.id === 'rara' && state.letters >= 4) return false;
    if (h.id === 'fishbucket' && state.flags.oyenFed) return false;
    if (h.id === 'rainbarrel' && state.inventory.includes('rainwater')) return false;
    if (h.id === 'toolbox' && state.flags.magnetTaken) return false;
    return true;
  });
}
