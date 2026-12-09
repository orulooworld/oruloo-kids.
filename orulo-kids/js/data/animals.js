/* World 1 — Dunia Hewan: 30 animals in 4 groups. Content only, no logic. */
(function () {
  'use strict';
  function a(id, sub, nid, nen, anim, sid, sen, did, den, extra) {
    var it = { id: id, sub: sub, name: { id: nid, en: nen }, art: 'animal_' + id, anim: anim,
      desc: { id: did, en: den } };
    if (sid) it.sound = { id: sid, en: sen }; else it.hasSound = false;
    return Object.assign(it, extra || {});
  }

  window.ORULOO.learning.define('animals', {
    prefix: 'animal',
    soundFolder: 'animals',
    subs: [
      { id: 'farm', name: { id: 'Hewan Ternak', en: 'Farm Animals' }, art: 'animal_cow' },
      { id: 'wild', name: { id: 'Hewan Liar', en: 'Wild Animals' }, art: 'animal_lion' },
      { id: 'water', name: { id: 'Hewan Air', en: 'Water Animals' }, art: 'animal_dolphin' },
      { id: 'pet', name: { id: 'Hewan Peliharaan', en: 'Pets' }, art: 'animal_cat' }
    ],
    lines: {
      id: [
        { tag: 'name', text: 'Halo! Ini adalah {name}.' },
        { tag: 'sound', text: '{Name} berbunyi {sound}' },
        { tag: 'desc', text: '{desc}' }
      ],
      en: [
        { tag: 'name', text: 'Hello! This is {a} {name}.' },
        { tag: 'sound', text: 'The {name} says {sound}' },
        { tag: 'desc', text: '{desc}' }
      ]
    },
    sfxAfter: 'name',
    items: [
      a('cow', 'farm', 'Sapi', 'Cow', 'nod', 'Mooo!', 'Moo!', 'Sapi memberi kita susu.', 'Cows give us milk.'),
      a('chicken', 'farm', 'Ayam', 'Chicken', 'hop', 'Kukuruyuk!', 'Cock-a-doodle-doo!', 'Ayam bertelur.', 'Hens lay eggs.'),
      a('duck', 'farm', 'Bebek', 'Duck', 'wiggle', 'Kwek kwek!', 'Quack quack!', 'Bebek pandai berenang.', 'Ducks are good swimmers.'),
      a('goat', 'farm', 'Kambing', 'Goat', 'nod', 'Mbeee!', 'Maa!', 'Kambing suka makan rumput.', 'Goats like to eat grass.'),
      a('horse', 'farm', 'Kuda', 'Horse', 'hop', 'Hiiieee!', 'Neigh!', 'Kuda bisa berlari kencang.', 'Horses can run fast.'),
      a('sheep', 'farm', 'Domba', 'Sheep', 'wiggle', 'Mbeee!', 'Baa!', 'Bulu domba lembut dan hangat.', 'Sheep wool is soft and warm.'),
      a('buffalo', 'farm', 'Kerbau', 'Water buffalo', 'nod', 'Ngooo!', 'Moo!', 'Kerbau suka berendam di lumpur.', 'Water buffaloes like mud baths.'),
      a('pig', 'farm', 'Babi', 'Pig', 'wiggle', 'Ngok ngok!', 'Oink oink!', 'Babi punya hidung yang bulat.', 'Pigs have round noses.'),
      a('goose', 'farm', 'Angsa', 'Goose', 'sway', 'Kweek kweek!', 'Honk honk!', 'Angsa punya leher yang panjang.', 'Geese have long necks.'),
      a('lion', 'wild', 'Singa', 'Lion', 'nod', 'Aummm!', 'Roar!', 'Singa punya surai yang lebat.', 'Lions have a big mane.'),
      a('tiger', 'wild', 'Harimau', 'Tiger', 'nod', 'Aummm!', 'Roar!', 'Harimau punya belang hitam.', 'Tigers have black stripes.'),
      a('elephant', 'wild', 'Gajah', 'Elephant', 'sway', 'Prooot!', 'Toot!', 'Gajah punya belalai yang panjang.', 'Elephants have a long trunk.'),
      a('giraffe', 'wild', 'Jerapah', 'Giraffe', 'sway', null, null, 'Jerapah punya leher paling panjang.', 'Giraffes have the longest neck.'),
      a('zebra', 'wild', 'Zebra', 'Zebra', 'hop', null, null, 'Zebra bergaris hitam dan putih.', 'Zebras have black and white stripes.'),
      a('monkey', 'wild', 'Monyet', 'Monkey', 'hop', 'Uu uu aa aa!', 'Ooh ooh aah aah!', 'Monyet suka makan pisang.', 'Monkeys love bananas.'),
      a('bear', 'wild', 'Beruang', 'Bear', 'wiggle', 'Grrr!', 'Grr!', 'Beruang suka makan madu.', 'Bears love honey.'),
      a('deer', 'wild', 'Rusa', 'Deer', 'hop', null, null, 'Rusa jantan punya tanduk bercabang.', 'Male deer have branching antlers.'),
      a('panda', 'wild', 'Panda', 'Panda', 'wiggle', null, null, 'Panda suka makan bambu.', 'Pandas love to eat bamboo.'),
      a('rhino', 'wild', 'Badak', 'Rhinoceros', 'nod', null, null, 'Badak punya cula di hidungnya.', 'Rhinos have a horn on their nose.'),
      a('butterfly', 'wild', 'Kupu-kupu', 'Butterfly', 'fly', null, null, 'Kupu-kupu punya sayap berwarna-warni.', 'Butterflies have colorful wings.'),
      a('snake', 'wild', 'Ular', 'Snake', 'sway', 'Sssss!', 'Hiss!', 'Ular bergerak tanpa kaki.', 'Snakes move without legs.'),
      a('fish', 'water', 'Ikan', 'Fish', 'swim', null, null, 'Ikan bernapas dengan insang.', 'Fish breathe with gills.'),
      a('frog', 'water', 'Katak', 'Frog', 'hop', 'Kwok kwok!', 'Ribbit!', 'Katak pandai melompat.', 'Frogs are great jumpers.'),
      a('turtle', 'water', 'Penyu', 'Sea turtle', 'swim', null, null, 'Penyu bertelur di pantai.', 'Sea turtles lay eggs on the beach.'),
      a('dolphin', 'water', 'Lumba-lumba', 'Dolphin', 'swim', 'Ii ii ii!', 'Eee eee!', 'Lumba-lumba adalah hewan yang pintar.', 'Dolphins are clever animals.'),
      a('penguin', 'water', 'Penguin', 'Penguin', 'wiggle', null, null, 'Penguin tidak bisa terbang, tetapi pandai berenang.', "Penguins can't fly, but they swim well."),
      a('cat', 'pet', 'Kucing', 'Cat', 'wiggle', 'Meong!', 'Meow!', 'Kucing suka tidur.', 'Cats love to sleep.'),
      a('dog', 'pet', 'Anjing', 'Dog', 'hop', 'Guk guk!', 'Woof woof!', 'Anjing adalah teman yang setia.', 'Dogs are loyal friends.'),
      a('rabbit', 'pet', 'Kelinci', 'Rabbit', 'hop', null, null, 'Kelinci suka makan wortel.', 'Rabbits like to eat carrots.'),
      a('bird', 'pet', 'Burung', 'Bird', 'fly', 'Cuit cuit!', 'Tweet tweet!', 'Burung bisa terbang.', 'Birds can fly.')
    ]
  });
})();
