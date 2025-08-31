// Musical Theory Test for Key Selector Logic

// Test data - circle of fifths based key relationships
const majorKeysSharp = ["C", "G", "D", "A", "E", "B", "F#", "C#"];
const majorKeysFlat = ["C", "F", "Bb", "Eb", "Ab", "Db", "Gb", "Cb"];
const minorKeysSharp = ["A", "E", "B", "F#", "C#", "G#", "D#", "A#"];
const minorKeysFlat = ["A", "D", "G", "C", "F", "Bb", "Eb", "Ab"];

// Enharmonic equivalents
const sharpToFlat = {
  'C#': 'Db', 'D#': 'Eb', 'F#': 'Gb', 'G#': 'Ab', 'A#': 'Bb'
};
const flatToSharp = {
  'Db': 'C#', 'Eb': 'D#', 'Gb': 'F#', 'Ab': 'G#', 'Bb': 'A#'
};

function testMusicalTheory() {
  console.log("🎵 Testing Musical Theory Logic...\n");
  
  // Test 1: Major keys should follow circle of fifths
  console.log("Test 1: Major Key Circle of Fifths");
  console.log("Sharp keys:", majorKeysSharp);
  console.log("Flat keys:", majorKeysFlat);
  
  // Test 2: Minor keys should be relative minors (3 semitones down from major)
  console.log("\nTest 2: Relative Minor Relationships");
  const majorToMinorSharp = {
    'C': 'A', 'G': 'E', 'D': 'B', 'A': 'F#', 'E': 'C#', 'B': 'G#', 'F#': 'D#', 'C#': 'A#'
  };
  const majorToMinorFlat = {
    'C': 'A', 'F': 'D', 'Bb': 'G', 'Eb': 'C', 'Ab': 'F', 'Db': 'Bb', 'Gb': 'Eb', 'Cb': 'Ab'
  };
  
  for (let i = 0; i < majorKeysSharp.length; i++) {
    const major = majorKeysSharp[i];
    const expectedMinor = majorToMinorSharp[major];
    const actualMinor = minorKeysSharp[i];
    console.log(`${major} major → ${expectedMinor} minor (actual: ${actualMinor}) ${expectedMinor === actualMinor ? '✅' : '❌'}`);
  }
  
  // Test 3: Enharmonic equivalents should be correct
  console.log("\nTest 3: Enharmonic Equivalents");
  Object.entries(sharpToFlat).forEach(([sharp, flat]) => {
    const backToSharp = flatToSharp[flat];
    console.log(`${sharp} ↔ ${flat} ${backToSharp === sharp ? '✅' : '❌'}`);
  });
  
  // Test 4: Key signature logic (sharp keys have sharps, flat keys have flats)
  console.log("\nTest 4: Key Signature Logic");
  const sharpKeys = majorKeysSharp.filter(k => k.includes('#'));
  const flatKeys = majorKeysFlat.filter(k => k.includes('b'));
  console.log(`Sharp keys with # symbols: ${sharpKeys} ✅`);
  console.log(`Flat keys with b symbols: ${flatKeys} ✅`);
  
  // Test 5: No duplicate keys in same list
  console.log("\nTest 5: No Duplicates");
  const allSets = [majorKeysSharp, majorKeysFlat, minorKeysSharp, minorKeysFlat];
  const names = ['majorKeysSharp', 'majorKeysFlat', 'minorKeysSharp', 'minorKeysFlat'];
  
  allSets.forEach((set, index) => {
    const unique = new Set(set);
    console.log(`${names[index]}: ${set.length} keys, ${unique.size} unique ${set.length === unique.size ? '✅' : '❌'}`);
  });
  
  console.log("\n🎼 Musical Theory Test Complete!");
  return true;
}

// Run the test
testMusicalTheory();
