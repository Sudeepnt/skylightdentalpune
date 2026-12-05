// Educational summaries, not individual treatment recommendations.
// Primary patient-information sources are included for further reading.
export const careGuides = [
  {
    name: 'Dental implants', short: 'Missing teeth', icon: 'i-implant',
    title: 'Considering a replacement tooth.',
    intro: 'A missing tooth can change how you eat, speak and smile. An implant supports a replacement tooth from within the jaw. A consultation helps establish whether it is an option for you.',
    fit: 'For someone exploring replacement of one or more missing teeth. Oral health, bone support and general health all form part of the assessment.',
    steps: ['Understand your health, bite and available support.', 'Discuss the proposed implant and replacement tooth, alternatives and costs.', 'Plan placement, healing and the final restoration around your clinical needs.'],
    recovery: 'Implants need time to heal. The number of visits and when a replacement tooth is fitted vary. Ask about your recovery plan, temporary teeth and review appointments.',
    questions: 'What alternatives do I have? What is included in the estimate? How will the implant and replacement tooth be maintained?',
    source: 'https://www.mouthhealthy.org/all-topics-a-z/implants', sourceLabel: 'Implant guide · American Dental Association'
  },
  {
    name: 'Prosthodontics & dentures', short: 'Crowns & dentures', icon: 'i-tooth',
    title: 'Crowns, bridges and dentures.',
    intro: 'Crowns, bridges and dentures serve different purposes: protecting damaged teeth, replacing gaps, or rebuilding a larger part of your smile. The right option starts with your bite and your everyday needs.',
    fit: 'For worn, damaged or missing teeth, or existing dentures that need a fresh assessment. Dr. Akash’s specialist training is in Maxillofacial Prosthodontics & Implantology.',
    steps: ['Assess the remaining teeth, gums and bite.', 'Compare suitable fixed and removable options.', 'Discuss fitting, adjustments, cleaning and future review.'],
    recovery: 'Getting used to dentures can take time, and adjustments may be needed. Ask how to clean your restoration and when to return if the fit or bite feels uncomfortable.',
    questions: 'Which option suits my bite? What changes might I notice when eating or speaking? What maintenance and adjustments should I plan for?',
    source: 'https://www.nhs.uk/tests-and-treatments/dentures/', sourceLabel: 'Denture guide · NHS'
  },
  {
    name: 'Cosmetic dentistry', short: 'Smile refinements', icon: 'i-smile',
    title: 'Discussing appearance and oral health.',
    intro: 'Perhaps a small chip catches your eye, or you would like to discuss the colour or shape of your teeth. Start with what matters to you, then explore suitable changes alongside the health of your smile.',
    fit: 'For a conversation about appearance, proportion and personal smile goals. A healthy starting point and realistic expectations matter.',
    steps: ['Explain the changes you have in mind.', 'Review oral health and suitable options with your dentist.', 'Discuss the proposed appearance, care requirements and costs before proceeding.'],
    recovery: 'Recovery and maintenance depend on the procedure. Ask about sensitivity, cleaning, longevity and whether any change is irreversible before making a decision.',
    questions: 'Could a smaller change achieve my goal? What maintenance is involved? Can I understand the proposed appearance before treatment?',
    source: null, sourceLabel: null
  },
  {
    name: 'Orthodontics', short: 'Alignment & bite', icon: 'i-align',
    title: 'Understanding alignment and bite.',
    intro: 'Alignment affects more than a photograph. An orthodontic assessment looks at tooth position and how your teeth meet, so you can understand the possibilities and the commitment involved.',
    fit: 'For crowded, spaced or unevenly positioned teeth, or questions about your bite. Available appliances and suitability are discussed after assessment.',
    steps: ['Assess tooth alignment, bite and oral health.', 'Discuss suitable treatment options and expected visits.', 'Plan ongoing checks and retention after active treatment.'],
    recovery: 'Adjustment and review visits form part of orthodontic care. Ask about cleaning, temporary discomfort and the role of retainers in maintaining tooth position.',
    questions: 'What options are suitable for me? How often will I need appointments? What will I need to do after active treatment finishes?',
    source: 'https://www.nhs.uk/tests-and-treatments/braces/', sourceLabel: 'Orthodontic guide · NHS'
  },
  {
    name: 'TMJ therapy', short: 'Jaw discomfort', icon: 'i-tmj',
    title: 'Start by understanding your jaw.',
    intro: 'Jaw pain, clicking or difficulty opening comfortably deserve a conversation. An assessment considers your symptoms and possible contributing factors before the next step is discussed.',
    fit: 'For questions about jaw discomfort or jaw movement. Similar symptoms can have different causes, so an individual assessment is important.',
    steps: ['Describe your symptoms, triggers and health history.', 'Discuss an examination and any further assessment needed.', 'Agree how the proposed approach and progress will be reviewed.'],
    recovery: 'The plan depends on the cause of your symptoms. Ask what changes to monitor, how progress will be assessed and when to seek an earlier review.',
    questions: 'What might be contributing to my symptoms? What are the initial options? How will we know whether the approach is helping?',
    source: 'https://www.nhs.uk/conditions/temporomandibular-disorder-tmd/', sourceLabel: 'Jaw-disorder guide · NHS'
  },
  {
    name: 'Restorative care', short: 'Repair & protect', icon: 'i-shield',
    title: 'Caring for a damaged tooth.',
    intro: 'Chipped, worn or decayed teeth can need different kinds of repair. A consultation helps you understand the condition of the tooth and discuss a practical plan for preserving function and appearance.',
    fit: 'For a tooth that is damaged, worn, sensitive or needs examination. The appropriate repair depends on the findings.',
    steps: ['Examine the tooth and discuss your concerns.', 'Understand the proposed repair and any alternatives.', 'Plan treatment, home care and any review that may be needed.'],
    recovery: 'Ask what to expect after your particular procedure, how to care for the repaired tooth, and whom to contact if your bite or comfort needs review.',
    questions: 'How much healthy tooth can be preserved? Which materials or options are suitable? What would help protect the tooth afterwards?',
    source: null, sourceLabel: null
  }
];

export const concerns = {
  nervous: {title: 'A conversation is a perfectly good start.', copy: 'Tell us what feels difficult — the sounds, the uncertainty, or a past experience. You can ask about comfort options and agree how to signal for a pause before treatment.', action: 'Plan a calmer first visit', care: 'General consultation', comfort: 'I feel nervous about dental visits', target: 'first-visit'},
  missing: {title: 'Explore life beyond the gap.', copy: 'Implants, bridges and dentures address different needs. Start by understanding the condition of your teeth and discussing the options that may suit you.', action: 'Explore tooth replacement', care: 'Dental implants', guide: 0},
  smile: {title: 'Small changes can be personal.', copy: 'Bring the details you notice about your smile. Discuss your goals, your oral health and the options worth considering before deciding on treatment.', action: 'Explore smile refinements', care: 'Cosmetic dentistry', guide: 2},
  routine: {title: 'Make room for your everyday dental health.', copy: 'You don’t need a treatment name to book. A general consultation is a place to raise questions, discuss a concern or find out what your smile needs next.', action: 'See what your first visit looks like', care: 'General consultation', target: 'first-visit'}
};
