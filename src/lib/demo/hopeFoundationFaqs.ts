import type { KnowledgeFaq } from '@shared/assistantTypes'

/**
 * Comprehensive FAQ sets for the fictional Hope Foundation (Kolkata, West Bengal)
 * demonstration knowledge base — 20 distinct FAQs per major programme (80 total)
 * plus general organisation FAQs. Used to enrich grounded Gemini responses,
 * never as hardcoded chatbot replies.
 */

export const EDUCATION_FAQS: KnowledgeFaq[] = [
  {
    id: 'edu-faq-01',
    question: 'Is the Free Education Support Programme completely free?',
    answer:
      'Yes. After-school tuition, notebooks, pencils, and printed worksheets are 100% free for all enrolled children aged 8–14.',
  },
  {
    id: 'edu-faq-02',
    question: 'What age group and school classes are eligible to join?',
    answer:
      'Children aged 8 to 14 years studying in Classes 3 to 8 are eligible, primarily from Behala, Tollygunge, and neighbouring wards of Kolkata.',
  },
  {
    id: 'edu-faq-03',
    question: 'Can a 7-year-old or 15-year-old child enrol in this programme?',
    answer:
      'No, the after-school classes are structured strictly for ages 8–14 (Classes 3–8). Parents of younger or older children may call 98765-43210 for referrals to partner learning centres in Kolkata.',
  },
  {
    id: 'edu-faq-04',
    question: 'What subjects and languages are taught in the classes?',
    answer:
      'Trained community teachers cover foundational reading, writing, mathematics, basic science, and homework support in Bengali, Hindi, and English.',
  },
  {
    id: 'edu-faq-05',
    question: 'What documents are needed for registration?',
    answer:
      'Parents should bring: (1) child’s birth certificate or school ID card, (2) one passport-size photograph of the child, and (3) parent or guardian’s Aadhaar card or local address proof.',
  },
  {
    id: 'edu-faq-06',
    question: 'Can my child join if some documents are temporarily missing?',
    answer:
      'Yes. Children can join immediately under 30-day provisional admission while parents arrange missing documents, with volunteer assistance if needed.',
  },
  {
    id: 'edu-faq-07',
    question: 'How do parents register their child?',
    answer:
      'Visit Hope Foundation Community Centre, 14 Station Lane, Ward 12, Behala (Mon–Fri, 2:30 PM–5:00 PM, or Saturday Helpdesk, 10:00 AM–1:00 PM) to complete a simple 1-page admission form with coordinator Ananya Sen.',
  },
  {
    id: 'edu-faq-08',
    question: 'Are regular classes held on Saturdays or Sundays?',
    answer:
      'No. Regular classes run Monday to Friday from 3:00 PM to 5:00 PM. However, the Parent Registration Helpdesk is open every Saturday from 10:00 AM to 1:00 PM.',
  },
  {
    id: 'edu-faq-09',
    question: 'What options exist for working parents who cannot visit on weekdays?',
    answer:
      'Working parents can visit the Saturday morning helpdesk (10:00 AM–1:00 PM) or call 98765-43210 to request a volunteer home-visit registration.',
  },
  {
    id: 'edu-faq-10',
    question: 'Do students need to buy their own notebooks or textbooks?',
    answer:
      'No. Notebooks, pencils, erasers, and practice worksheets are provided free at the centre. Students only bring their regular school textbooks for homework help.',
  },
  {
    id: 'edu-faq-11',
    question: 'Are scholarships or grants available for older students?',
    answer:
      'Yes. Enrolled Class 8 students with 80% or higher attendance who transition into Class 9 are eligible for an annual Hope Foundation Merit Book-Grant worth ₹1,500 toward high-school textbooks and stationery.',
  },
  {
    id: 'edu-faq-12',
    question: 'What is the attendance policy for enrolled students?',
    answer:
      'Students are expected to attend at least 75% of monthly sessions. If a child is absent for more than 5 consecutive days due to illness or family travel, parents should inform Ananya Sen on 98765-43210 so their seat is held.',
  },
  {
    id: 'edu-faq-13',
    question: 'What facilities are available for children at the Ward 12 learning centre?',
    answer:
      'The centre has three well-lit classrooms, ceiling fans, filtered drinking water, clean separate washrooms for girls and boys, a 400-book Bengali/Hindi/English reading corner, and female teachers on site at all times.',
  },
  {
    id: 'edu-faq-14',
    question: 'Can children who are currently out of school join the programme?',
    answer:
      'Yes. Out-of-school children aged 8–14 can join our foundational bridge group, and coordinator Ananya Sen also helps families with formal admission into nearby government primary or upper-primary schools.',
  },
  {
    id: 'edu-faq-15',
    question: 'Do students receive snacks or meals during after-school classes?',
    answer:
      'A light nutritious evening snack (such as bananas, roasted chana, or fortified biscuits) is served at 4:45 PM after class on weekdays at no cost.',
  },
  {
    id: 'edu-faq-16',
    question: 'How are parents updated about their child’s progress?',
    answer:
      'Monthly parent-teacher meetings are held on the last Saturday of every month from 10:30 AM to 12:30 PM at Ward 12 Community Centre, where teachers share simple progress cards in Bengali, Hindi, or English.',
  },
  {
    id: 'edu-faq-17',
    question: 'Can a child who studies in a Hindi-medium or Bengali-medium school join?',
    answer:
      'Yes. Students from Bengali-medium, Hindi-medium, and English-medium schools are equally welcome, and worksheets are matched to each child’s school medium.',
  },
  {
    id: 'edu-faq-18',
    question: 'What happens during school exam weeks or heavy monsoon rain?',
    answer:
      'During school exam weeks, sessions shift to focused revision and doubt-clearing. If severe waterlogging closes Behala roads, parents receive a WhatsApp update and classes resume once safe.',
  },
  {
    id: 'edu-faq-19',
    question: 'Can more than one child from the same family enrol?',
    answer:
      'Yes. Multiple siblings aged 8–14 from the same household may enrol together without restriction.',
  },
  {
    id: 'edu-faq-20',
    question: 'Who is the main contact for education admissions and upcoming camps?',
    answer:
      'Contact Education Coordinator Ananya Sen at 98765-43210 (Mon–Sat, 10:00 AM–6:00 PM) or visit 14 Station Lane, Ward 12, Behala, Kolkata 700034. Our next Free Education Awareness & New Batch Enrolment Camp is on Saturday, 16 January 2027 (10:00 AM–1:30 PM).',
  },
]

export const HEALTHCARE_FAQS: KnowledgeFaq[] = [
  {
    id: 'hc-faq-01',
    question: 'What healthcare services are offered at Hope Foundation?',
    answer:
      'We provide free primary doctor consultations, blood pressure and blood sugar screening, maternal and child nutrition counselling, basic generic medicines, and monthly eye check-up camps.',
  },
  {
    id: 'hc-faq-02',
    question: 'Is there any consultation fee for seeing the doctor?',
    answer:
      'No. All primary doctor consultations, vitals checks, nutrition counselling, and camp screenings are 100% free of charge.',
  },
  {
    id: 'hc-faq-03',
    question: 'Who is eligible to visit the clinic or medical camps?',
    answer:
      'All underserved community residents of Kolkata may visit. Senior citizens (60+), pregnant women, and children receive priority care. No income certificate is required.',
  },
  {
    id: 'hc-faq-04',
    question: 'What are the regular clinic days and operating hours at Ward 12?',
    answer:
      'The Primary Health Clinic at 14 Station Lane, Ward 12, Behala is normally open every Tuesday, Thursday, and Saturday from 10:00 AM to 2:00 PM (check Published Community Updates for any temporary extended hours).',
  },
  {
    id: 'hc-faq-05',
    question: 'Does Hope Foundation serve Tollygunge or Ward 97 residents?',
    answer:
      'Yes. Our Mobile Health Van visits the Tollygunge Sub-Centre (8B Netaji Subhas Road, Ward 97, Kolkata 700040) every Wednesday from 10:00 AM to 1:30 PM.',
  },
  {
    id: 'hc-faq-06',
    question: 'When is the monthly eye check-up and general health camp held?',
    answer:
      'The Monthly Free General & Eye Check-up Camp is held on the first Saturday of every month from 9:30 AM to 2:00 PM at Hope Foundation Community Centre, Ward 12, Behala.',
  },
  {
    id: 'hc-faq-07',
    question: 'Do I need an advance appointment to see the doctor?',
    answer:
      'No online booking or prior appointment is required. Walk-in tokens are distributed from 9:00 AM on clinic and camp days. Follow-up patients may optionally call 98765-43211 one day in advance.',
  },
  {
    id: 'hc-faq-08',
    question: 'Are senior citizens and pregnant women given priority in the queue?',
    answer:
      'Yes. Senior citizens aged 60 and above, pregnant mothers, and infants receive priority tokens at the registration desk so they have minimal waiting time.',
  },
  {
    id: 'hc-faq-09',
    question: 'Are medicines provided free at the clinic?',
    answer:
      'Basic generic medicines prescribed by our clinic doctor (such as fever, blood pressure, iron/folic acid, ORS, and basic antibiotic courses) are provided free of cost, subject to clinic stock.',
  },
  {
    id: 'hc-faq-10',
    question: 'Are reading glasses provided at the monthly eye camp?',
    answer:
      'Yes. Basic ready-made reading glasses are provided free of cost to eligible adults aged 40+ after optometrist screening at the first-Saturday eye camp. Patients needing cataract surgery are referred to government eye hospitals.',
  },
  {
    id: 'hc-faq-11',
    question: 'What documents or papers should patients bring to the clinic?',
    answer:
      'Please bring any previous prescriptions, lab reports, or ongoing medicine strips. An Aadhaar card or voter ID helps us maintain your follow-up health card, though first-time visitors are never turned away for lacking ID.',
  },
  {
    id: 'hc-faq-12',
    question: 'Who are the doctors and health coordinators running the clinic?',
    answer:
      'The clinic is led by Dr. Subir Roy (MBBS, General Physician) and coordinated by Health Desk Coordinator Meena Devi, supported by two trained community health nurses.',
  },
  {
    id: 'hc-faq-13',
    question: 'Is a female health worker or doctor available for women patients?',
    answer:
      'Yes. A female community health nurse and nutrition counsellor are present on every clinic and van day, and a visiting female gynaecologist attends the first-Saturday camp for antenatal check-ups.',
  },
  {
    id: 'hc-faq-14',
    question: 'Can bedridden elderly patients get a home health check?',
    answer:
      'For frail or bedridden senior citizens in Ward 12 and Ward 97, our community health nurse conducts scheduled blood-pressure and sugar checks at home every Friday morning. Call Meena Devi at 98765-43211 to request a visit.',
  },
  {
    id: 'hc-faq-15',
    question: 'What healthcare services are NOT available at Hope Foundation?',
    answer:
      'Our clinic offers primary outpatient care only. We do not perform hospital surgeries, X-rays, MRI/CT scans, dental surgeries, inpatient admissions, or emergency ambulance transport.',
  },
  {
    id: 'hc-faq-16',
    question: 'What should I do in a life-threatening medical emergency?',
    answer:
      'Go immediately to the nearest government hospital (such as Vidyasagar State General Hospital, Behala or SSKM Hospital) or call the 108 / 112 emergency ambulance helpline.',
  },
  {
    id: 'hc-faq-17',
    question: 'Does the clinic provide childhood vaccination?',
    answer:
      'Routine government immunisations are delivered at municipal urban primary health centres (UPHCs); our nurse tracks child vaccination cards and guides mothers to the nearest free municipal vaccination session.',
  },
  {
    id: 'hc-faq-18',
    question: 'Can patients get blood sugar and blood pressure tested without seeing the doctor?',
    answer:
      'Yes. Walk-in blood pressure and finger-prick blood sugar screening is available free during all clinic hours (Tue/Thu/Sat at Ward 12 and Wed at Ward 97).',
  },
  {
    id: 'hc-faq-19',
    question: 'What facilities are available for patients waiting at the clinic?',
    answer:
      'The Ward 12 clinic has shaded ground-floor seating, wheelchair-accessible ramp entry, clean drinking water, a private consultation room, and clean washrooms.',
  },
  {
    id: 'hc-faq-20',
    question: 'How do I contact the Healthcare Desk for queries or follow-ups?',
    answer:
      'Call Health Desk Coordinator Meena Devi at 98765-43211 (Tue–Sat, 9:30 AM–5:00 PM) or the main Hope Foundation helpline at 98765-43210.',
  },
]

export const WOMENS_SKILLS_FAQS: KnowledgeFaq[] = [
  {
    id: 'ws-faq-01',
    question: 'What vocational courses are offered under Women’s Skill Development?',
    answer:
      'We offer three free courses: (1) Basic & Advanced Tailoring and Garment Making, (2) Jute & Handloom Craft Production, and (3) Digital Literacy & Small-Business Bookkeeping.',
  },
  {
    id: 'ws-faq-02',
    question: 'How long is each skill development course?',
    answer:
      'Tailoring and Garment Making is 4 months, Jute & Handloom Craft is 3 months, and Digital Literacy & Small-Business Bookkeeping is 2 months.',
  },
  {
    id: 'ws-faq-03',
    question: 'Who is eligible to join the Women’s Skill Development Programme?',
    answer:
      'Women aged 18 to 45 years from low-income households in Kolkata are eligible to apply.',
  },
  {
    id: 'ws-faq-04',
    question: 'Are the courses completely free?',
    answer:
      'Yes. Training is 100% free of cost. Practice cloth, shared sewing machines at the centre, jute raw materials, and craft starter kits are provided free during training sessions.',
  },
  {
    id: 'ws-faq-05',
    question: 'Do I need to have completed school to join Tailoring or Jute Craft?',
    answer:
      'No formal school qualification is required for Tailoring or Jute Craft. For Digital Literacy & Bookkeeping, basic reading ability in Bengali, Hindi, or English is helpful.',
  },
  {
    id: 'ws-faq-06',
    question: 'When do new training batches start?',
    answer:
      'New batches start three times a year — every January, May, and September. Registrations stay open until 5 days before a batch begins.',
  },
  {
    id: 'ws-faq-07',
    question: 'What are the class timings and shifts?',
    answer:
      'Classes run Monday to Friday in two flexible shifts: Morning Batch (10:30 AM to 1:00 PM) and Afternoon Batch (2:00 PM to 4:30 PM). Trainees choose the shift that suits their family schedule.',
  },
  {
    id: 'ws-faq-08',
    question: 'Can mothers with young children attend training?',
    answer:
      'Yes. Both Ward 12 and Ward 97 centres have a free, supervised on-site children’s play-corner for children aged 2–6 during class hours.',
  },
  {
    id: 'ws-faq-09',
    question: 'Where are the women’s skill training centres located?',
    answer:
      'Training is held at both Hope Foundation Community Centre (14 Station Lane, Ward 12, Behala, Kolkata 700034) and Tollygunge Sub-Centre (8B Netaji Subhas Road, Ward 97, Kolkata 700040).',
  },
  {
    id: 'ws-faq-10',
    question: 'What documents are required to register for a course?',
    answer:
      'Bring your Aadhaar card (or voter ID) and two passport-size photographs to either centre Monday to Friday, or call coordinator Ruma Banerjee at 98765-43212.',
  },
  {
    id: 'ws-faq-11',
    question: 'Do trainees receive a certificate after completing the course?',
    answer:
      'Yes. Trainees who maintain at least 80% attendance and pass the practical skill assessment receive a Hope Foundation Vocational Completion Certificate.',
  },
  {
    id: 'ws-faq-12',
    question: 'Does Hope Foundation help graduates earn income after finishing?',
    answer:
      'Yes. We connect graduates with local women’s self-help groups (SHGs), boutique tailoring orders, Kolkata craft fairs, and small-business bookkeeping mentorship. We do not guarantee salaried employment.',
  },
  {
    id: 'ws-faq-13',
    question: 'What is taught in the Digital Literacy & Bookkeeping course?',
    answer:
      'Trainees learn safe smartphone use, UPI/digital banking safety, WhatsApp Business catalog setup for small orders, basic income-expense notebooks, and accessing government welfare portals.',
  },
  {
    id: 'ws-faq-14',
    question: 'Do I need to bring my own smartphone or sewing machine to class?',
    answer:
      'No. Shared pedal and electric sewing machines, scissors, measuring tapes, and practice Android tablets are provided at the centre during class hours.',
  },
  {
    id: 'ws-faq-15',
    question: 'Can a trainee switch from the Morning batch to the Afternoon batch mid-course?',
    answer:
      'Yes, subject to seat availability, trainees may request a shift change through coordinator Ruma Banerjee if family responsibilities change.',
  },
  {
    id: 'ws-faq-16',
    question: 'How many women are admitted in each batch?',
    answer:
      'Each batch is capped at 20 trainees per shift so every woman gets individual hands-on machine time and instructor attention.',
  },
  {
    id: 'ws-faq-17',
    question: 'Can I enrol in a second course after completing one?',
    answer:
      'Yes. For example, many women complete the 4-month Tailoring course and then take the 2-month Digital Literacy & Bookkeeping course to manage home-based tailoring orders.',
  },
  {
    id: 'ws-faq-18',
    question: 'What if I miss classes due to maternity or family illness?',
    answer:
      'If a trainee has to pause due to medical or maternity reasons, she may inform Ruma Banerjee (98765-43212) and rejoin the next batch from where she left off without penalty.',
  },
  {
    id: 'ws-faq-19',
    question: 'Are trainers female and is the training space women-only?',
    answer:
      'Yes. All skill instructors are experienced women trainers, and training rooms are dedicated women-only spaces with clean washrooms and drinking water.',
  },
  {
    id: 'ws-faq-20',
    question: 'Who is the coordinator for Women’s Skill Development?',
    answer:
      'Contact Vocational Coordinator Ruma Banerjee at 98765-43212 (Mon–Fri, 10:00 AM–5:30 PM) or main helpline 98765-43210.',
  },
]

export const EMERGENCY_FAQS: KnowledgeFaq[] = [
  {
    id: 'em-faq-01',
    question: 'What emergency assistance does Hope Foundation provide?',
    answer:
      'We provide emergency dry-ration kits, monsoon and waterlogging relief packets (ready-to-eat food, ORS, candles, clean water), and urgent referrals for shelter or hospital social-work support across Kolkata.',
  },
  {
    id: 'em-faq-02',
    question: 'What items are included in a standard dry-ration kit?',
    answer:
      'Each family dry-ration kit contains 10 kg rice, 2 kg masoor dal, 1 litre mustard/cooking oil, 1 kg salt, 500 g soyabean chunks, and basic hygiene soap — designed to support a family of four for roughly 10 days.',
  },
  {
    id: 'em-faq-03',
    question: 'Who is eligible for Food and Emergency Assistance?',
    answer:
      'Kolkata families facing sudden crisis — including loss of breadwinner, acute medical crisis, fire or waterlogging displacement, elderly residents living alone, and single-parent households experiencing food insecurity.',
  },
  {
    id: 'em-faq-04',
    question: 'How do I apply for emergency ration or disaster relief?',
    answer:
      'Call our 24/7 Emergency Relief Helpline at 98765-43299 or visit the Ward 12 Community Centre helpdesk. A community volunteer verifies urgent need within 24 hours.',
  },
  {
    id: 'em-faq-05',
    question: 'What if a family needs urgent food today and has lost their ID papers?',
    answer:
      'Same-day urgent relief packets do NOT require ID documents upfront. Call 98765-43299 immediately so our relief volunteer can deliver help first and complete basic verification later.',
  },
  {
    id: 'em-faq-06',
    question: 'When and where is regular weekly ration distribution held?',
    answer:
      'Scheduled weekly ration distribution takes place every Friday from 11:00 AM to 2:00 PM at Hope Foundation Community Centre, 14 Station Lane, Ward 12, Behala, Kolkata 700034.',
  },
  {
    id: 'em-faq-07',
    question: 'How quickly are urgent disaster or crisis kits delivered?',
    answer:
      'Once verified by a local volunteer, urgent crisis and waterlogging relief packets are dispatched within 6 to 12 hours.',
  },
  {
    id: 'em-faq-08',
    question: 'Can home delivery be arranged for elderly or disabled residents?',
    answer:
      'Yes. Home delivery is provided free of charge for elderly residents living alone, pregnant women on bed rest, and persons with limited mobility.',
  },
  {
    id: 'em-faq-09',
    question: 'Can a neighbour or local volunteer report a family in distress?',
    answer:
      'Yes. Neighbours, school teachers, or community volunteers may call 98765-43299 with the family’s address and contact details so our team can reach out respectfully.',
  },
  {
    id: 'em-faq-10',
    question: 'Is there any charge or repayment required for emergency assistance?',
    answer:
      'No. All food kits and emergency relief packets are provided 100% free with zero repayment or hidden obligations.',
  },
  {
    id: 'em-faq-11',
    question: 'How often can a family receive dry-ration support?',
    answer:
      'Emergency ration support is short-term crisis relief — typically up to 2 kits per month for up to 3 months while our team connects the household to long-term livelihood (Women’s Skills) or government ration card schemes.',
  },
  {
    id: 'em-faq-12',
    question: 'Does Hope Foundation provide cash grants or loans during emergencies?',
    answer:
      'No. Hope Foundation provides in-kind food kits, relief supplies, and medical/shelter referrals only. We do not issue cash loans or direct cash transfers.',
  },
  {
    id: 'em-faq-13',
    question: 'Can Hope Foundation help families apply for a government Ration Card?',
    answer:
      'Yes. Our helpdesk volunteer assists eligible Kolkata families in preparing documents and submitting online applications for West Bengal Khadya Sathi digital ration cards every Wednesday from 2:00 PM to 4:30 PM.',
  },
  {
    id: 'em-faq-14',
    question: 'What special relief is provided during Kolkata monsoon waterlogging or cyclones?',
    answer:
      'During heavy waterlogging or cyclone alerts, our team distributes dry tarpaulins (subject to stock), puffed rice (muri), chira, jaggery, bottled water, ORS sachets, and candles to affected lanes in Ward 12 and Ward 97.',
  },
  {
    id: 'em-faq-15',
    question: 'Is baby food or infant nutrition available in emergency kits?',
    answer:
      'For households with infants under 2 years or pregnant mothers, we include extra fortified suji/dalia and connect the mother with our Community Healthcare nutrition counsellor.',
  },
  {
    id: 'em-faq-16',
    question: 'Does Hope Foundation run a permanent homeless shelter?',
    answer:
      'No. We do not operate an overnight residential shelter directly, but Relief Coordinator Tapas Ghosh coordinates immediate referral to Kolkata Municipal Corporation (KMC) night shelters and partner women’s safe homes.',
  },
  {
    id: 'em-faq-17',
    question: 'Is the Emergency Relief Helpline open on Sundays and holidays?',
    answer:
      'Yes. While the main office closes on Sundays, the Emergency Relief Helpline 98765-43299 operates 24 hours a day, 7 days a week for urgent distress calls.',
  },
  {
    id: 'em-faq-18',
    question: 'What documents are needed for ongoing monthly ration support (beyond day-one crisis)?',
    answer:
      'For continued Friday ration support after an initial urgent kit, our volunteer records a brief household verification note and checks any local address proof or Aadhaar card if available.',
  },
  {
    id: 'em-faq-19',
    question: 'Who coordinates Food and Emergency Assistance?',
    answer:
      'Relief Coordinator Tapas Ghosh leads the relief team and can be reached via the 24/7 Emergency Helpline at 98765-43299.',
  },
  {
    id: 'em-faq-20',
    question: 'How can someone donate food items or volunteer for relief distribution?',
    answer:
      'Community members wishing to donate sealed dry groceries or volunteer on Friday mornings may call the main helpline 98765-43210 (Mon–Sat, 10:00 AM–6:00 PM) or email help@hopefoundation-demo.org.',
  },
]

export const GENERAL_ORG_FAQS: KnowledgeFaq[] = [
  {
    id: 'gen-faq-01',
    question: 'Is Hope Foundation open on Sundays?',
    answer:
      'No. The Behala main centre and Tollygunge sub-centre are closed on Sundays and public holidays. For urgent food or disaster relief, the 24/7 Emergency Helpline 98765-43299 stays open.',
  },
  {
    id: 'gen-faq-02',
    question: 'What languages do Hope Foundation staff speak?',
    answer:
      'All frontline coordinators and volunteers communicate comfortably in Bengali (বাংলা), Hindi (हिन्दी), and English.',
  },
  {
    id: 'gen-faq-03',
    question: 'How can community members share feedback or file a confidential complaint?',
    answer:
      'You can call Programme Director Debashis Mitra at 98765-43210, email help@hopefoundation-demo.org, or place a written note in the locked Suggestion Box at 14 Station Lane, Ward 12. Every complaint is acknowledged within 3 working days and handled confidentially.',
  },
  {
    id: 'gen-faq-04',
    question: 'How can I reach the Ward 12 Community Centre by public transport?',
    answer:
      '14 Station Lane, Ward 12, Behala, Kolkata 700034 is a 5-minute walk from Behala Chowrasta bus stop and Behala Chowrasta Metro station (Purple Line).',
  },
  {
    id: 'gen-faq-05',
    question: 'How can college students or local residents volunteer with Hope Foundation?',
    answer:
      'Volunteers aged 18+ can assist with after-school tutoring, medical camp queues, or Friday ration packing. Call 98765-43210 or email help@hopefoundation-demo.org to join the monthly volunteer orientation.',
  },
  {
    id: 'gen-faq-06',
    question: 'Is Hope Foundation a real NGO?',
    answer:
      'Hope Foundation is a fictional demonstration organisation created inside BhashaBridge to showcase multilingual nonprofit communication and community AI assistance.',
  },
]
