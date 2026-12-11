// Visit preparation uses the handbook's existing local storage and backup format.
const preparationTopics = [
  {
    title: 'Ultrasound and blood work',
    source: 'Pregnancy Guide, page 3 · Prenatal Visits',
    explanation: 'The early visits in the clinic schedule cover pregnancy dating, prenatal blood work and a discussion of screening. When two visits are combined, ask which parts will happen that day and where the ultrasound will take place.',
    question: 'Could you confirm the time and location, which blood tests and ultrasound are planned, and whether I should bring previous lab results?'
  },
  {
    title: 'Two different screening questions',
    source: 'Pregnancy Guide · Genetic Screening',
    explanation: 'Chromosome screening estimates the chance of certain chromosome conditions in this pregnancy. Carrier screening looks for inherited conditions a parent could pass on. Ask what each offered test covers, what a result would mean, and whether partner testing might follow.',
    question: 'Which chromosome and carrier screens are you offering? How will I receive the results, and can I choose when to see information about fetal sex?'
  },
  {
    title: 'Estimate the cost before testing',
    source: 'Lab cost-estimate leaflet · first-visit discussion',
    explanation: 'The packet includes a lab estimate leaflet. Ask the clinic for the test names, billing codes and performing lab. Your insurer can then check network status and how your deductible applies.',
    question: 'I am considering prenatal screening. With the attached test names and billing codes, can you confirm the lab is in network and estimate my out-of-pocket cost?'
  },
  {
    title: 'Walking, fatigue and prenatal vitamins',
    source: 'Pregnancy Guide · Nutrition and Exercise in Pregnancy',
    explanation: 'Bring the labels of anything you already take so the care team can check ingredients and doses together.',
    question: 'Could we review the supplements I already take, the amount of folic acid you recommend for me, and when tiredness during a walk should prompt a call?'
  },
  {
    title: 'A due-date letter for school',
    source: 'School paperwork',
    explanation: 'Before paying for a translation, get the school’s language, certification and submission requirements in writing.',
    question: 'I have a letter confirming my estimated due date. What translation or certification do you accept, where should I submit it, and by what date?'
  },
  {
    title: 'Hospital registration and the birth plan',
    source: 'Pregnancy Guide, page 3 · Birth Preparation Checklist',
    explanation: 'The clinic schedule lists hospital registration around the 20-week visit. Ask the office for the registration link and the hospital contact for delivery estimates. The date of an appointment and the deadline for paperwork may differ.',
    question: 'When should we register for delivery, what documents do we need, and whom can we contact for an estimate under our insurance plan?'
  }
];
function visitPreparation() {
  const visit = sorted().find(item => item.date >= today());
  const summary = visit
    ? '<div class="sheet"><div class="eyebrow">Next recorded visit</div><h3>' + esc(visit.title) + '</h3><p>' + fmt(visit.date) + '</p><p>' + esc(visit.note) + '</p></div>'
    : '<p class="intro">Add your next appointment in Plan.</p>';
  const cards = preparationTopics.map((topic, index) =>
    '<details class="guide"><summary>' + esc(topic.title) + '</summary><p>' +
    esc(topic.explanation) + '</p><small>' + esc(topic.source) + '</small><div class="gapped">' +
    b('Prepare message', 'prepareMessage', String(index)) + '</div></details>'
  ).join('');
  return panel('FAMILY HANDBOOK', 'Visit preparation') + summary + head('Advice and questions') +
    '<div class="sheet">' + cards + '</div>' + head('After the appointment') +
    '<div class="sheet"><p>Paste a dated follow-up note to prepare an appointment for review.</p>' +
    b('Review a visit note','parseNote') + '</div>' + head('Upcoming planning tasks') + planningTasks() + head('Clinic packet index') + '<div class="sheet">' + topics.map(([title, note]) => '<details class="guide"><summary>' + esc(title) + '</summary><p>' + esc(note) + '</p></details>').join('') + '</div>' + head('Hospital paperwork') +
    '<div class="sheet"><a href="https://www.hopkinsmedicine.org/patient-care/patients-visitors/billing-insurance">Johns Hopkins billing and insurance information</a></div>';
}
function prepareMessage(index) {
  const topic = preparationTopics[Number(index)];
  if (!topic) return;
  open(topic.title, field('message','Editable message',topic.question,'textarea','required maxlength="500"') +
    '<p class="hint">Copy this into your own message, or save it with your questions.</p>',
    'Save to checklist', form => change(state => state.tasks.push({
      id: uid(), text: form.get('message').trim(), done: false
    })), b('Copy message','copyPrepared'));
}
function parseVisitNote() {
  open('Review a visit note',field('source','Follow-up note','','textarea','required maxlength="4000"') +
    '<p class="hint">Include the full date, such as March 15, 2027 or 2027-03-15. You will review the date and title before saving.</p>',
    '', null, b('Find date','findDate'));
}
function findVisitDate() {
  const note = $('#form').elements.source.value.trim();
  const pattern = /\b(?:20\d{2}-\d{2}-\d{2}|(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},?\s+20\d{2})\b/gi;
  const matches = [...note.matchAll(pattern)];
  if (matches.length !== 1) { toast('Include one full appointment date, then try again.'); return; }
  const token = matches[0][0];
  const date = /^\d/.test(token) ? token : iso(new Date(token));
  if (!dateOK(date) || (!/^\d/.test(token) && Number(date.slice(-2)) !== Number(token.match(/\d+/)[0]))) {
    toast('Check the calendar date.'); return;
  }
  open('Confirm follow-up',field('title','Appointment name','Follow-up visit','text','required maxlength="120"') +
    field('date','Date to confirm',date,'date','required') + field('note','Note',note,'textarea','maxlength="4000"'),
    'Confirm appointment',form => change(state => state.visits.push({
      id:uid(), title:form.get('title').trim(), date:form.get('date'), note:form.get('note').trim(), reviewed:true
    })));
}
function planningTasks() {
  const anchor = data.birth || data.due;
  if (!anchor) return '<div class="sheet">Set a due date or birth date in Settings to see planning dates.</div>';
  const suggestions = data.birth
    ? [[0,'Check the discharge paperwork for the next pediatric visit.'],[7,'Ask the insurer what it needs to enroll the baby.'],[30,'Review outstanding family paperwork.']]
    : [[-140,'Ask the clinic about delivery registration.'],[-56,'Review the birth preparation checklist.'],[-21,'Confirm transport and the hospital contact details.']];
  const cards = suggestions.map(([offset, task]) => {
    const date = new Date((day(anchor) + offset) * 86400000).toISOString().slice(0,10);
    const saved = data.tasks.some(item => item.text === task);
    return '<div class="row"><div><small>' + fmt(date) + '</small><p>' + esc(task) + '</p>' +
      (saved ? '<small>On your checklist</small>' : b('Add to checklist','planSuggestion',task)) + '</div></div>';
  });
  return '<div class="sheet"><p>Suggested planning dates follow your due date or recorded birth date. Confirm actual deadlines with the office.</p>' + cards.join('') + '</div>';
}
