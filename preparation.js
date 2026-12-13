// Each row pairs an everyday comparison with the NHS reference length in millimeters.
// Weeks 4–19 use crown to rump. From week 20, the guide measures head to heel.
const comparisons = [
  ['a poppy seed',2], ['a sesame seed',2], ['a pea',6], ['a grape',10],
  ['a raspberry',16], ['a strawberry',22], ['a small apricot',30], ['a fig',41],
  ['a plum',54], ['a peach',74], ['a kiwi',85], ['an apple',101],
  ['an avocado',116], ['a pomegranate',120], ['a bell pepper',142], ['a large tomato',153],
  ['a banana',256], ['a carrot',267], ['a sweet potato',278], ['a large mango',289],
  ['an ear of corn',300], ['a zucchini',346], ['a cucumber',356], ['a head of cauliflower',366],
  ['an eggplant',376], ['a butternut squash',386], ['a cabbage',399], ['a coconut',411],
  ['a bunch of celery',424], ['a pineapple',437], ['a cantaloupe',450], ['a honeydew melon',462],
  ['a head of romaine',474], ['a leek',486], ['a stalk of rhubarb',498], ['a watermelon',507],
  ['a pumpkin',512]
];
// Brief development notes are keyed to the linked NHS weekly guides.
const development = [
  "The amniotic sac cushions the embryo, and a tiny yolk sac supplies nutrients while the placenta develops.",
  "The brain and spinal cord are taking shape. Some of the earliest blood vessels will become part of the umbilical cord.",
  "Little bumps mark where the arms and legs will grow. Shallow dips on either side of the head will become ears.",
  "Eyelids are beginning to form. The ends of the arm buds are flattening into the first outlines of hands.",
  "The head is starting to uncurl. The arms and legs are growing longer, with the arms a little ahead for now.",
  "The tongue is developing taste buds. Tiny grooves on the hands and feet mark where fingers and toes will form.",
  "Small, sudden movements may show up on an ultrasound. An upper lip and two nostrils are taking shape.",
  "Fingers and toes are separating, and tiny nails are forming. It’s usually too early to feel the kicks.",
  "The soft framework of the skeleton is beginning to harden into bone as muscles and organs grow.",
  "Movements are becoming more coordinated. Some babies already suck a thumb, practicing a reflex they’ll use for feeding.",
  "The head is rounding out as the body catches up in size. A baby can now swallow small amounts of amniotic fluid.",
  "Soft hair called lanugo grows over the skin. Eyebrows and eyelashes are beginning to appear too.",
  "Little hands can curl into fists. The face may make expressions as the nervous system develops.",
  "The eyes can move underneath closed lids, and the mouth can open and close.",
  "Swallowing and sucking reflexes are developing. There’s plenty of room to stretch and wiggle.",
  "Even before the first baby teeth appear, the buds of permanent teeth are developing behind them.",
  "A waxy white coating called vernix helps protect the skin. This week’s length includes the legs for the first time.",
  "Fine, soft hair covers much of the skin. The placenta is still growing alongside the baby.",
  "The lungs are developing. Babies practice breathing movements and swallow small amounts of amniotic fluid.",
  "The arms and legs have grown into proportion with the rest of the body.",
  "The baby has the proportions of a newborn on a much smaller scale. There’s still plenty of growing to do.",
  "A sudden sound may prompt a kick. You might even notice the little rhythmic taps of hiccups.",
  "The eyelids may start to open around now. Learning to blink comes next.",
  "As more fat collects under the skin, the little folds and wrinkles begin to smooth out.",
  "A baby’s heart usually beats faster than an adult’s. Its rhythm has been changing throughout pregnancy.",
  "The organs continue to mature as the baby stores more fat. Some of the soft body hair may start to disappear.",
  "The eyes are learning to focus. Vision will keep developing after birth.",
  "Familiar voices may already sound recognizable. This is a lovely time to read a favorite story aloud.",
  "Gaining weight is a big part of the next several weeks as the baby prepares for life outside the womb.",
  "The bones are hardening. The plates of the skull stay flexible, which helps the head fit through the birth canal.",
  "Legs may curl up toward the chest. Even with less room, you should still feel the usual pattern of movement.",
  "The extra fat under the skin will help the baby stay warm after birth.",
  "The lungs and digestive system are getting ready for breathing and feeding after birth.",
  "Little smiles and frowns can appear as the face moves. They don’t yet tell us how the baby feels.",
  "Most of the downy hair has fallen away. Small patches can still be there at birth.",
  "The skin is becoming less translucent and better able to protect the body and help regulate temperature.",
  "Even close to birth, movements should follow the usual pattern. Call your maternity team immediately if that changes."
];
export function growth(week) {
  const info = comparisons[week-4];
  if (!info) return null;
  const [fruit, mm] = info;
  const section = week<=12 ? '1st' : week<=27 ? '2nd' : '3rd';
  const url = `https://www.nhs.uk/best-start-in-life/pregnancy/week-by-week-guide-to-pregnancy/${section}-trimester/week-${week}/`;
  const length = mm<50 ? mm+' mm' : (mm/10)+' cm';
  return {fruit,length,url,note:development[week-4],measure:week<20?'head to bottom':'head to heel'};
}

export const warnings = {
  title: 'When to get urgent help',
  text: 'Get medical care right away for bleeding heavier than spotting during pregnancy, leaking fluid, severe belly pain, chest pain, trouble breathing, fainting, a persistent severe headache, vision changes, a fever of 100.4°F (38°C) or higher, or vomiting that prevents you from keeping fluids down. Call your maternity team immediately if your baby’s usual movements change or stop. In an emergency, call local emergency services. Mention your pregnancy or recent birth.',
  url: 'https://www.cdc.gov/hearher/maternal-warning-signs/index.html'
};
export const topics = [
  {
    title:'Eating when you feel nauseated', category:'Daily care', icon:'cup',
    source:'First-visit advice',
    body:'Try smaller meals more often. Keeping plain crackers nearby can help you avoid an empty stomach. Try small sips of water throughout the day. Ask the care team about any nausea medicine or supplement before you take it.',
    prompt:'What would you suggest if small meals no longer help with nausea? Please confirm the exact product and dose and when I should call.',
    link:['NHS · Morning sickness','https://www.nhs.uk/pregnancy/common-symptoms/vomiting-and-morning-sickness/']
  },
  {
    title:'Prenatal vitamins and folic acid', category:'Daily care', icon:'heart',
    source:'First-visit advice',
    body:'The clinic recommended switching from folic acid alone to a daily prenatal vitamin with at least 400 micrograms (mcg) of folic acid. Bring a photo of the label so the clinician can review all your supplements together.',
    prompt:'Could you check my prenatal vitamin label and confirm that I’m getting the right amount of folic acid for me?',
    link:['CDC · Folic acid','https://www.cdc.gov/folic-acid/about/index.html']
  },
  {
    title:'Food safety and caffeine', category:'Daily care', icon:'cup',
    source:'First-visit advice',
    body:'Wash produce thoroughly. Avoid raw or undercooked meat and fish, unpasteurized cheese and alcohol. The clinic advised keeping caffeine below 200 mg a day. Check the serving size and count tea, coffee and other sources together.',
    prompt:'Is there anything else I should check on food labels or restaurant menus during pregnancy?',
    link:['NHS · Food and drink','https://www.nhs.uk/pregnancy/keeping-well/foods-to-avoid/']
  },
  {
    title:'Movement, fatigue and work', category:'Daily care', icon:'sun',
    source:'First-visit advice',
    body:'The clinic discussed walking and prenatal Pilates as low-impact options. Take breaks and keep the pace comfortable. At work, wash your hands often and use a mask around children showing signs of an infection.',
    prompt:'Which activities are a good fit for me right now, and what should I do if I’m exposed to an infection at work?',
    link:['NHS · Exercise in pregnancy','https://www.nhs.uk/pregnancy/keeping-well/exercise/']
  },
  {
    title:'Preparing for a flight', category:'Daily care', icon:'plane',
    source:'First-visit advice',
    body:'The clinic suggested compression socks, regular walks or stretches when it’s safe to stand, and a lap belt low across the hips, under the bump. Keep your prenatal information handy and check where to find emergency care at your destination.',
    prompt:'Before I fly, is there anything specific to my pregnancy that changes the travel advice or the type of compression socks I should use?',
    link:['NHS · Travel in pregnancy','https://www.nhs.uk/pregnancy/keeping-well/travelling/']
  },
  {
    title:'Ultrasound and initial labs', category:'Visits', icon:'calendar',
    source:'December 8 visit summary',
    body:'The schedule lists an ultrasound and a separate OB return on January 8. Initial prenatal blood work is planned at the next visit. Check the patient portal for arrival instructions, the order of tests and any preparation.',
    prompt:'Could you confirm where to check in for the ultrasound and return visit, which blood tests are planned, and whether to bring earlier results?'
  },
  {
    title:'Genetic screening options', category:'Visits', icon:'heart',
    source:'Clinic guide · Genetic screening',
    body:'NIPT is a blood test that estimates the chance of certain chromosome conditions. A higher-chance result needs follow-up to establish a diagnosis. Carrier screening asks a different question about inherited conditions a parent could pass on. Both options were discussed at the first visit.',
    prompt:'Which screens are optional, what would a result mean, and when might partner testing be useful? Can we choose when to see information about fetal sex?',
    link:['MedlinePlus · Cell-free DNA screening','https://medlineplus.gov/lab-tests/prenatal-cell-free-dna-screening/']
  },
  {
    title:'What to expect at later visits', category:'Visits', icon:'book',
    source:'Clinic guide · Prenatal visits, page 3',
    body:'The guide lists screening discussions around 16 weeks, an ultrasound around week 20, and glucose screening from week 24. Later visits become more frequent. Ask the office which dates and tests apply to you.',
    prompt:'Which visits should we book next, which ones include an ultrasound, and when should we review the results?'
  },
  {
    title:'Getting an estimate for testing', category:'Paperwork', icon:'file',
    source:'Lab estimate leaflet',
    body:'Get the names of the tests, billing codes and the lab performing them. Ask your insurer to check the lab’s network status and estimate what you would owe after your deductible.',
    prompt:'Can you check the billing codes and lab on my estimate, confirm coverage and tell me the expected out-of-pocket cost for each test?',
    link:['Johns Hopkins · Billing and insurance','https://www.hopkinsmedicine.org/patient-care/patients-visitors/billing-insurance']
  },
  {
    title:'The due-date letter', category:'Paperwork', icon:'file',
    source:'Clinic letter · December 8, 2026',
    body:'The letter lists July 23, 2027 as the estimated due date. Keep the original for official requests. Ask the school which languages, certifications and file formats it accepts before arranging a translation.',
    prompt:'I have a letter from my clinic confirming the estimated due date. Do you need a certified translation, and how and when should I submit it?'
  },
  {
    title:'Registering at Sibley', category:'Paperwork', icon:'home',
    source:'Clinic guide · Prenatal visits, page 3',
    body:'The guide places hospital registration around the 20-week visit. Check the current process with the office and ask about arrival instructions, forms, birth preferences and costs.',
    prompt:'When should we register for delivery at Sibley, which documents should we prepare and who can help with a cost estimate?',
    link:['Sibley · Maternity services','https://www.hopkinsmedicine.org/gynecology-obstetrics/specialty-areas/birthing-services/sibley-memorial-hospital']
  },
  {
    title:'Birth certificates in DC', category:'Paperwork', icon:'file',
    source:'DC Health · Vital Records',
    body:'For a birth in Washington, DC, use the DC Health page to check who can request a certified copy, the identification required and current ordering options. Ask the hospital about the birth registration paperwork before discharge.',
    prompt:'What details should we check before submitting the birth registration, and how will we know when a certified copy is available?',
    link:['DC Health · Birth certificates','https://dchealth.dc.gov/service/birth-certificates']
  }
];

export const upcomingIdeas = [
  [-140,'Ask when to register at Sibley Memorial Hospital.'],
  [-56,'Review the birth preparation checklist.'],
  [-21,'Confirm transport and save the hospital contact details.']
];
export const afterBirthIdeas = [
  [0,'Check the discharge paperwork for the next pediatric visit.'],
  [7,'Ask the insurer how to enroll the baby.'],
  [30,'Review any outstanding birth paperwork.']
];

