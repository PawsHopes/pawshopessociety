import React, { useEffect, useMemo, useState } from 'react';

export type Species = 'Dog' | 'Cat' | 'Bird' | 'Rabbit' | 'Guinea Pig' | 'Cow' | 'Buffalo' | 'Goat' | 'Sheep' | 'Horse' | 'Pig' | 'Camel' | 'Monkey' | 'Squirrel' | 'Reptile' | 'Other';
export type ReferenceItem = { name: string; category: string; use: string; note: string; species: Species[]; prescription?: boolean };

const SPECIES: Species[] = ['Dog', 'Cat', 'Bird', 'Rabbit', 'Guinea Pig', 'Cow', 'Buffalo', 'Goat', 'Sheep', 'Horse', 'Pig', 'Camel', 'Monkey', 'Squirrel', 'Reptile', 'Other'];

export const MEDICINE_REFERENCE_ITEMS: ReferenceItem[] = [
  { name: 'Normal Saline 0.9% (NS)', category: 'IV fluids', use: 'Fluid and sodium/chloride replacement; also sterile wound irrigation when the correct sterile product is used.', note: 'IV rate and volume must be prescribed after assessing hydration, circulation, electrolytes and heart/kidney status.', species: SPECIES, prescription: true },
  { name: 'Ringer Lactate (RL)', category: 'IV fluids', use: 'Balanced crystalloid commonly used for dehydration and fluid resuscitation.', note: 'Not suitable for every patient. Vet must select fluid, route, volume and rate; monitor during administration.', species: SPECIES, prescription: true },
  { name: 'Plasma-Lyte / balanced crystalloid', category: 'IV fluids', use: 'Alternative balanced fluid for selected dehydration and resuscitation cases.', note: 'Use only under a veterinarian’s fluid plan.', species: SPECIES, prescription: true },
  { name: 'Dextrose solutions', category: 'IV fluids / emergency', use: 'Correction of documented or strongly suspected low blood glucose.', note: 'Concentration, dilution and route matter. Concentrated dextrose can damage tissue and cause dangerous glucose shifts.', species: SPECIES, prescription: true },
  { name: 'Veterinary oral electrolyte solution', category: 'Fluids / supportive care', use: 'Oral fluid and electrolyte support when the animal is alert and able to swallow safely.', note: 'Not a substitute for IV fluids in shock, severe dehydration or persistent vomiting. Never force fluids into a weak/unconscious animal.', species: SPECIES },
  { name: 'Amoxicillin + clavulanate', category: 'Antibiotic', use: 'Selected susceptible bacterial skin, wound, dental or respiratory infections.', note: 'Prescription only. Not for routine use, viral disease or every wound; vet decides whether antibiotics are needed.', species: ['Dog', 'Cat'], prescription: true },
  { name: 'Cephalexin', category: 'Antibiotic', use: 'Selected susceptible bacterial skin and soft-tissue infections.', note: 'Prescription only; diagnosis and course length must be set by a veterinarian.', species: ['Dog', 'Cat'], prescription: true },
  { name: 'Doxycycline', category: 'Antibiotic', use: 'Selected tick-borne and other susceptible infections, depending on species and diagnosis.', note: 'Prescription only. Species-specific risks and correct administration matter.', species: ['Dog', 'Cat'], prescription: true },
  { name: 'Metronidazole', category: 'Antimicrobial', use: 'Selected anaerobic bacterial or protozoal conditions.', note: 'Prescription only; not a general diarrhoea medicine. Incorrect or prolonged use can cause neurological toxicity.', species: ['Dog', 'Cat'], prescription: true },
  { name: 'Fenbendazole', category: 'Deworming', use: 'Treatment of several intestinal worms; exact coverage depends on parasite and species.', note: 'Use a species-labelled veterinary product and vet-approved schedule. Not every parasite is covered.', species: SPECIES, prescription: true },
  { name: 'Pyrantel pamoate', category: 'Deworming', use: 'Commonly used against roundworms and hookworms in dogs and cats.', note: 'Does not cover all worms, including tapeworms. Confirm age, weight and product concentration.', species: ['Dog', 'Cat'], prescription: true },
  { name: 'Praziquantel', category: 'Deworming', use: 'Tapeworm treatment in species and formulations for which it is labelled.', note: 'Check the exact product label and species. Flea control may be needed to prevent some tapeworm reinfections.', species: ['Dog', 'Cat', 'Bird'], prescription: true },
  { name: 'Species-specific broad-spectrum dewormer', category: 'Deworming', use: 'Routine parasite control selected for the animal species, age, lifestyle and local parasite risk.', note: 'Do not use a dog product in cats, birds, rabbits or livestock unless the label/vet explicitly permits it. Avoid blind calendar dosing.', species: SPECIES, prescription: true },
  { name: 'Fipronil (species-labelled topical)', category: 'Tick / flea control', use: 'External parasite control in labelled species and formulations.', note: 'Some dog flea/tick products are highly toxic to cats. Never transfer a product between species without checking the label and vet.', species: ['Dog', 'Cat'], prescription: true },
  { name: 'Chlorhexidine solution (appropriate dilution)', category: 'Wound / skin care', use: 'Antiseptic skin cleansing and selected wound care.', note: 'Use the correct veterinary dilution; avoid eyes, ears and deep wounds unless specifically directed.', species: SPECIES },
  { name: 'Povidone-iodine (diluted as directed)', category: 'Wound / skin care', use: 'Antiseptic cleansing for selected superficial wounds and surrounding skin.', note: 'Do not use concentrated solution in deep wounds. Saline irrigation is often preferred for flushing wounds.', species: SPECIES },
  { name: 'Sterile normal saline for irrigation', category: 'Wound care', use: 'Gentle flushing of dirt and debris from wounds.', note: 'Use sterile single-use or properly handled product; do not use homemade saline for deep wounds.', species: SPECIES },
  { name: 'Veterinary probiotic', category: 'Gut support', use: 'Supportive gut-flora care in selected diarrhoea or antibiotic-associated cases.', note: 'Does not replace assessment for parvovirus, parasites, obstruction, poisoning or dehydration.', species: SPECIES },
  { name: 'Ondansetron', category: 'Anti-vomiting', use: 'Control of nausea and vomiting in selected cases.', note: 'Prescription medicine. Vomiting can signal obstruction, poisoning or serious infection; assess the cause.', species: ['Dog', 'Cat'], prescription: true },
  { name: 'Meloxicam / other veterinary NSAID', category: 'Pain relief', use: 'Pain and inflammation control in carefully selected patients.', note: 'Vet-only decision. Never combine NSAIDs or give with steroids; avoid in dehydration, kidney/liver disease or GI ulcer risk unless vet directs.', species: ['Dog', 'Cat'], prescription: true },
  { name: 'Adrenaline (epinephrine)', category: 'Emergency', use: 'First-line emergency medicine for anaphylaxis in a veterinarian-led protocol.', note: 'Emergency prescription stock; trained staff and written vet protocol required.', species: SPECIES, prescription: true },
  { name: 'Vitamin K1', category: 'Emergency antidote', use: 'Treatment for specific anticoagulant rodenticide poisonings.', note: 'Not a universal rat-poison antidote. Urgent veterinary assessment and clotting tests are required.', species: ['Dog', 'Cat'], prescription: true },
  { name: 'Activated charcoal (veterinary protocol)', category: 'Poisoning support', use: 'May reduce absorption of selected toxins when given at the right time.', note: 'Not appropriate for every poison or an animal with impaired consciousness/airway risk. Call a vet/poison service first.', species: SPECIES, prescription: true },
];

export const MedicineReferencePanel: React.FC<{ initialQuery?: string }> = ({ initialQuery = '' }) => {
  const [species, setSpecies] = useState<Species>('Dog');
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState(initialQuery);
  useEffect(() => { setQuery(initialQuery); }, [initialQuery]);
  const categories = useMemo(() => ['All', ...Array.from(new Set(MEDICINE_REFERENCE_ITEMS.map((item) => item.category)))], []);
  const visible = useMemo(() => MEDICINE_REFERENCE_ITEMS.filter((item) =>
    item.species.includes(species) &&
    (category === 'All' || item.category === category) &&
    (query.trim() === '' || (item.name + ' ' + item.use + ' ' + item.category).toLowerCase().includes(query.toLowerCase()))
  ), [species, category, query]);

  return <section className="space-y-4 rounded-2xl border border-teal-200 bg-white p-5 shadow-sm">
    <div>
      <p className="text-xs font-bold uppercase tracking-wider text-teal-700">Veterinary reference · Not a prescription</p>
      <h2 className="mt-1 text-lg font-extrabold text-slate-900">Medicine & Deworming Guide</h2>
      <p className="mt-1 text-sm text-slate-600">Select an animal species to see relevant medicine categories, common uses and safety notes. Exotic animals and livestock require species-specific veterinary guidance. This guide explains purpose only; it does not provide doses or authorise treatment.</p>
    </div>
    <div className="grid gap-3 sm:grid-cols-3">
      <label className="text-xs font-bold text-slate-600">Animal species
        <select value={species} onChange={(e) => { setSpecies(e.target.value as Species); setCategory('All'); }} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal text-slate-800">
          {SPECIES.map((value) => <option key={value}>{value}</option>)}
        </select>
      </label>
      <label className="text-xs font-bold text-slate-600">Medicine category
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal text-slate-800">
          {categories.map((value) => <option key={value}>{value}</option>)}
        </select>
      </label>
      <label className="text-xs font-bold text-slate-600">Search medicine
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name or purpose…" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-normal text-slate-800" />
      </label>
    </div>
    <div className="grid gap-3 md:grid-cols-2">
      {visible.map((item) => <article key={item.name} className="rounded-xl border border-slate-200 p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="font-bold text-slate-900">{item.name}</h3>
          <span className="rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-bold text-teal-800">{item.category}</span>
        </div>
        <p className="mt-2 text-sm text-slate-700"><strong>What it is for:</strong> {item.use}</p>
        <p className="mt-2 text-xs leading-5 text-amber-800"><strong>Safety:</strong> {item.note}</p>
        {item.prescription && <p className="mt-2 text-[11px] font-bold uppercase tracking-wide text-rose-700">Veterinarian prescription / direction required</p>}
      </article>)}
      {visible.length === 0 && <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500 md:col-span-2">No reference items match this selection.</p>}
    </div>
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-950">
      <strong>Important shelter rule:</strong> This is an educational reference, not a treatment chart. Never calculate or administer doses from this page. Confirm species, exact weight, age, pregnancy status, diagnosis, allergies, product concentration and expiry with the veterinarian. Human painkillers such as ibuprofen, diclofenac and paracetamol combinations must not be given without explicit veterinary direction. IV fluids, antibiotics, injections, emergency drugs and dewormers require a written vet protocol. Birds, rabbits, guinea pigs, reptiles, monkeys and livestock need species-specific products; a dog/cat medicine is not automatically safe for them.
    </div>
  </section>;
};
