/* World 6 — Dunia Kendaraan (20) and World 7 — Dunia Benda Sekitar (36). Content only. */
(function () {
  'use strict';
  var O = window.ORULOO;

  function v(id, sub, nid, nen, anim, sid, sen, did, den, extra) {
    return Object.assign({ id: id, sub: sub, name: { id: nid, en: nen }, art: 'vehicle_' + id, anim: anim,
      sound: { id: sid, en: sen }, desc: { id: did, en: den } }, extra || {});
  }

  O.learning.define('vehicles', {
    prefix: 'vehicle',
    soundFolder: 'vehicles',
    subs: [
      { id: 'land', name: { id: 'Kendaraan Darat', en: 'Land' }, art: 'vehicle_car' },
      { id: 'water', name: { id: 'Kendaraan Air', en: 'Water' }, art: 'vehicle_boat' },
      { id: 'air', name: { id: 'Kendaraan Udara', en: 'Air' }, art: 'vehicle_plane' }
    ],
    lines: {
      id: [
        { tag: 'name', text: 'Ini adalah {name}.' },
        { tag: 'sound', text: '{Name} berbunyi {sound}' },
        { tag: 'desc', text: '{desc}' }
      ],
      en: [
        { tag: 'name', text: 'This is {a} {name}.' },
        { tag: 'sound', text: 'The {name} goes {sound}' },
        { tag: 'desc', text: '{desc}' }
      ]
    },
    sfxAfter: 'name',
    items: [
      v('car', 'land', 'Mobil', 'Car', 'drive', 'tin tin!', 'beep beep!', 'Mobil punya empat roda.', 'A car has four wheels.'),
      v('bus', 'land', 'Bus', 'Bus', 'drive', 'tin tin!', 'beep beep!', 'Bus membawa banyak penumpang.', 'A bus carries many people.'),
      v('bicycle', 'land', 'Sepeda', 'Bicycle', 'drive', 'kring kring!', 'ring ring!', 'Sepeda dikayuh dengan kaki.', 'We pedal a bicycle with our feet.'),
      v('motorbike', 'land', 'Sepeda motor', 'Motorbike', 'drive', 'brum brum!', 'vroom vroom!', 'Sepeda motor punya dua roda.', 'A motorbike has two wheels.'),
      v('truck', 'land', 'Truk', 'Truck', 'drive', 'tin tin!', 'honk honk!', 'Truk membawa barang yang berat.', 'Trucks carry heavy things.'),
      v('train', 'land', 'Kereta api', 'Train', 'drive', 'tut tut!', 'choo choo!', 'Kereta api berjalan di atas rel.', 'Trains run on rails.'),
      v('ambulance', 'land', 'Ambulans', 'Ambulance', 'drive', 'nguing nguing!', 'nee naw!', 'Ambulans membawa orang sakit ke rumah sakit.', 'Ambulances take sick people to the hospital.', { a: 'an' }),
      v('firetruck', 'land', 'Mobil pemadam kebakaran', 'Fire truck', 'drive', 'nguing nguing!', 'nee naw!', 'Mobil pemadam kebakaran memadamkan api.', 'Fire trucks put out fires.'),
      v('taxi', 'land', 'Taksi', 'Taxi', 'drive', 'tin tin!', 'beep beep!', 'Taksi mengantar penumpang ke tujuan.', 'A taxi takes people where they want to go.'),
      v('tractor', 'land', 'Traktor', 'Tractor', 'drive', 'dug dug dug!', 'putt putt!', 'Traktor membantu petani di sawah.', 'Tractors help farmers in the fields.'),
      v('boat', 'water', 'Perahu', 'Boat', 'float', 'byur byur!', 'splash splash!', 'Perahu berlayar di air.', 'Boats sail on the water.'),
      v('ship', 'water', 'Kapal', 'Ship', 'float', 'tuuut!', 'toot!', 'Kapal berlayar di laut yang luas.', 'Ships sail across the wide sea.'),
      v('submarine', 'water', 'Kapal selam', 'Submarine', 'float', 'blub blub!', 'blub blub!', 'Kapal selam bisa menyelam di bawah laut.', 'Submarines can go under the sea.'),
      v('ferry', 'water', 'Kapal feri', 'Ferry', 'float', 'tuuut!', 'toot!', 'Kapal feri menyeberangkan orang dan mobil.', 'Ferries carry people and cars across the water.'),
      v('jetski', 'water', 'Jetski', 'Jet ski', 'drive', 'ngeeeng!', 'zoom!', 'Jetski melaju cepat di atas air.', 'Jet skis zoom over the water.'),
      v('plane', 'air', 'Pesawat', 'Airplane', 'fly', 'wuuush!', 'whoosh!', 'Pesawat terbang tinggi di langit.', 'Airplanes fly high in the sky.', { a: 'an' }),
      v('helicopter', 'air', 'Helikopter', 'Helicopter', 'fly', 'wap wap wap!', 'whirr!', 'Helikopter punya baling-baling di atasnya.', 'Helicopters have a big rotor on top.'),
      v('balloon', 'air', 'Balon udara', 'Hot air balloon', 'float', 'fuuuh!', 'whoosh!', 'Balon udara terbang dengan udara panas.', 'Hot air balloons fly with hot air.'),
      v('jet', 'air', 'Pesawat tempur', 'Fighter jet', 'fly', 'wuuush!', 'whoosh!', 'Pesawat tempur terbang sangat cepat.', 'Fighter jets fly very fast.'),
      v('rocket', 'air', 'Roket', 'Rocket', 'fly', 'wuuusss!', 'whoosh!', 'Roket terbang ke luar angkasa.', 'Rockets fly into space.')
    ]
  });

  /* ---------- everyday objects ---------- */
  function o(id, sub, nid, nen, did, den, extra) {
    return Object.assign({ id: id, sub: sub, name: { id: nid, en: nen }, art: 'obj_' + id, desc: { id: did, en: den }, hasSound: false }, extra || {});
  }

  O.learning.define('objects', {
    prefix: 'object',
    subs: [
      { id: 'body', name: { id: 'Anggota Tubuh', en: 'Body' }, art: 'obj_hand' },
      { id: 'home', name: { id: 'Peralatan Rumah', en: 'At Home' }, art: 'obj_chair' },
      { id: 'clothes', name: { id: 'Pakaian', en: 'Clothes' }, art: 'obj_shirt' },
      { id: 'toys', name: { id: 'Mainan', en: 'Toys' }, art: 'obj_teddy' },
      { id: 'nature', name: { id: 'Alam', en: 'Nature' }, art: 'obj_sun' }
    ],
    lines: {
      id: [{ tag: 'name', text: 'Ini adalah {name}.' }, { tag: 'desc', text: '{desc}' }],
      en: [{ tag: 'name', text: '{intro}' }, { tag: 'desc', text: '{desc}' }]
    },
    vars: function (item, lang) {
      if (lang !== 'en') return {};
      var n = item.name.en.toLowerCase();
      return { intro: item.plural ? 'These are ' + n + '.' : 'This is ' + (item.a || (/^[aeiou]/.test(n) ? 'an' : 'a')) + ' ' + n + '.' };
    },
    items: [
      o('head', 'body', 'Kepala', 'Head', 'Kepala ada di bagian paling atas tubuh.', 'Our head is at the top of our body.', { anim: 'nod' }),
      o('eye', 'body', 'Mata', 'Eyes', 'Kita melihat dengan mata.', 'We see with our eyes.', { plural: true, anim: 'nod' }),
      o('nose', 'body', 'Hidung', 'Nose', 'Kita mencium bau dengan hidung.', 'We smell with our nose.', { anim: 'nod' }),
      o('mouth', 'body', 'Mulut', 'Mouth', 'Kita makan dan berbicara dengan mulut.', 'We eat and talk with our mouth.', { anim: 'nod' }),
      o('ear', 'body', 'Telinga', 'Ears', 'Kita mendengar dengan telinga.', 'We hear with our ears.', { plural: true, anim: 'nod' }),
      o('hand', 'body', 'Tangan', 'Hand', 'Kita memegang benda dengan tangan.', 'We hold things with our hands.', { anim: 'wiggle' }),
      o('finger', 'body', 'Jari', 'Fingers', 'Satu tangan punya lima jari.', 'One hand has five fingers.', { plural: true, anim: 'wiggle' }),
      o('foot', 'body', 'Kaki', 'Foot', 'Kita berjalan dengan kaki.', 'We walk with our feet.', { anim: 'hop' }),
      o('table', 'home', 'Meja', 'Table', 'Kita makan bersama di meja.', 'We eat together at the table.'),
      o('chair', 'home', 'Kursi', 'Chair', 'Kita duduk di kursi.', 'We sit on a chair.'),
      o('plate', 'home', 'Piring', 'Plate', 'Nasi ditaruh di piring.', 'We put rice on a plate.', { anim: 'spin' }),
      o('glass', 'home', 'Gelas', 'Glass', 'Kita minum dari gelas.', 'We drink from a glass.', { anim: 'wiggle' }),
      o('spoon', 'home', 'Sendok', 'Spoon', 'Kita makan dengan sendok.', 'We eat with a spoon.', { anim: 'wiggle' }),
      o('bed', 'home', 'Tempat tidur', 'Bed', 'Kita tidur di tempat tidur.', 'We sleep in a bed.'),
      o('lamp', 'home', 'Lampu', 'Lamp', 'Lampu membuat ruangan terang.', 'A lamp makes the room bright.', { anim: 'pulse' }),
      o('door', 'home', 'Pintu', 'Door', 'Pintu bisa dibuka dan ditutup.', 'A door opens and closes.', { anim: 'sway' }),
      o('shirt', 'clothes', 'Baju', 'Shirt', 'Baju dipakai di badan.', 'We wear a shirt on our body.', { anim: 'sway' }),
      o('pants', 'clothes', 'Celana', 'Pants', 'Celana dipakai di kaki.', 'We wear pants on our legs.', { plural: true, anim: 'sway' }),
      o('shoe', 'clothes', 'Sepatu', 'Shoes', 'Sepatu melindungi kaki kita.', 'Shoes protect our feet.', { plural: true, anim: 'hop' }),
      o('sandal', 'clothes', 'Sandal', 'Sandal', 'Sandal enak dipakai saat cuaca panas.', 'Sandals are nice on hot days.', { anim: 'hop' }),
      o('hat', 'clothes', 'Topi', 'Hat', 'Topi melindungi kepala dari panas.', 'A hat keeps the sun off our head.', { anim: 'wiggle' }),
      o('socks', 'clothes', 'Kaos kaki', 'Socks', 'Kaos kaki dipakai sebelum sepatu.', 'We put socks on before shoes.', { plural: true, anim: 'sway' }),
      o('doll', 'toys', 'Boneka', 'Doll', 'Boneka adalah teman bermain.', 'A doll is a playmate.', { anim: 'hop' }),
      o('ball', 'toys', 'Bola', 'Ball', 'Bola bisa ditendang dan dilempar.', 'We can kick and throw a ball.', { anim: 'bounce' }),
      o('toycar', 'toys', 'Mobil-mobilan', 'Toy car', 'Mobil-mobilan bisa didorong.', 'We can push a toy car.', { anim: 'drive' }),
      o('blocks', 'toys', 'Balok', 'Blocks', 'Balok bisa disusun tinggi.', 'We can stack blocks up high.', { plural: true, anim: 'wiggle' }),
      o('teddy', 'toys', 'Boneka beruang', 'Teddy bear', 'Boneka beruang lembut untuk dipeluk.', 'A teddy bear is soft to hug.', { anim: 'hop' }),
      o('kite', 'toys', 'Layang-layang', 'Kite', 'Layang-layang terbang tertiup angin.', 'A kite flies in the wind.', { anim: 'fly' }),
      o('sun', 'nature', 'Matahari', 'Sun', 'Matahari bersinar di siang hari.', 'The sun shines in the day.', { anim: 'spin', a: 'the' }),
      o('moon', 'nature', 'Bulan', 'Moon', 'Bulan terlihat di malam hari.', 'We see the moon at night.', { anim: 'sway', a: 'the' }),
      o('star', 'nature', 'Bintang', 'Star', 'Bintang berkelip di malam hari.', 'Stars twinkle at night.', { anim: 'pulse' }),
      o('cloud', 'nature', 'Awan', 'Cloud', 'Awan ada di langit.', 'Clouds are in the sky.', { anim: 'float' }),
      o('rain', 'nature', 'Hujan', 'Rain', 'Hujan menyiram tanaman.', 'Rain waters the plants.', { anim: 'bounce', a: 'the' }),
      o('tree', 'nature', 'Pohon', 'Tree', 'Pohon punya batang dan daun.', 'A tree has a trunk and leaves.', { anim: 'sway' }),
      o('flower', 'nature', 'Bunga', 'Flower', 'Bunga harum dan cantik.', 'Flowers smell nice and look pretty.', { anim: 'sway' }),
      o('mountain', 'nature', 'Gunung', 'Mountain', 'Gunung sangat tinggi.', 'Mountains are very tall.', { anim: 'pulse' })
    ]
  });
})();
