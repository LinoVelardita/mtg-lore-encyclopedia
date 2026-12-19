// Scope of the MVP catalogue. Changing these values is how new sets enter the
// encyclopedia: no data-model change is needed (spec: Data Platform §12.10).
export const config = {
  schemaVersion: '1.0.0',
  apiVersion: 'v1',
  // Premier sets: Scryfall set types "core" and "expansion".
  setTypes: ['core', 'expansion'],
  // User constraint: sets released from 2010 onward.
  minReleaseDate: '2010-01-01',
  // Universes Beyond sets tell the stories of external franchises, not of the
  // Magic Multiverse, so they are outside this lore encyclopedia's MVP.
  excludedSets: {
    ltr: 'Universes Beyond (The Lord of the Rings)',
    acr: 'Universes Beyond (Assassin\u2019s Creed)',
    fin: 'Universes Beyond (Final Fantasy)',
    spm: 'Universes Beyond (Marvel\u2019s Spider-Man)',
    spe: 'Universes Beyond (Marvel\u2019s Spider-Man eternal cards)',
    tla: 'Universes Beyond (Avatar: The Last Airbender)',
    tle: 'Universes Beyond (Avatar: The Last Airbender eternal cards)',
    tmt: 'Universes Beyond (Teenage Mutant Ninja Turtles)',
    tmc: 'Universes Beyond (Teenage Mutant Ninja Turtles)',
    msh: 'Universes Beyond (Marvel Super Heroes)',
    msc: 'Universes Beyond (Marvel Super Heroes)',
    hob: 'Universes Beyond (The Hobbit)',
    trk: 'Universes Beyond (Star Trek)',
    mdd: 'Universes Beyond (Marvel)',
  },
  // Plane of a set that has no story record yet, when the set's own name states it.
  stubPlanes: {
    sos: ['arcavios'],
  },
};
