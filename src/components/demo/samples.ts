/** What is inside the sample files. All names, numbers and addresses are made up. */

/** A paragraph, or a list of label and value pairs. */
export type Block = string | [string, string][];

export type Sample =
  | { kind: 'doc'; title: string; sub: string; body: Block[] }
  | { kind: 'sheet'; rows: string[][] }
  | { kind: 'slides'; slides: { title: string; points: string[] }[] }
  | { kind: 'image'; src: string }
  | { kind: 'archive'; files: [string, string][] }
  | { kind: 'video'; scenes: { title: string; items: string; src: string }[] };

const text = (x: number, y: number, size: number, value: string, extra = 'fill="#1e1e1e"') =>
  `<text x="${x}" y="${y}" font-family="Arial, sans-serif" font-size="${size}" ${extra}>${value}</text>`;
const picture = (inner: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">${inner}</svg>`)}`;
const stamp = `<g transform="rotate(-18 600 420)"><text x="600" y="470" text-anchor="middle" font-family="Arial, sans-serif" font-size="190" font-weight="700" fill="#dc3545" fill-opacity=".16" letter-spacing="20">SAMPLE</text></g>`;
const person = (x: number, y: number, scale: number, skin: string, shirt: string, hair = '#2a1d18') =>
  `<g transform="translate(${x} ${y}) scale(${scale})"><path d="M-95 190c0-70 40-105 95-105s95 35 95 105z" fill="${shirt}"/><rect x="-22" y="45" width="44" height="55" rx="20" fill="${skin}"/><circle r="62" fill="${skin}"/><path d="M-64-4c-4-88 132-88 128 0-14-34-40-44-64-44s-50 10-64 44z" fill="${hair}"/></g>`;
const fields = (x: number, y: number, step: number, list: [string, string][]) =>
  list.map(([label, value], i) => text(x, y + i * step, 20, label, 'fill="#6b7280"') + text(x, y + 34 + i * step, 30, value)).join('');

const room = (wall: string, floor: string, things: string) =>
  picture(`<rect width="1200" height="800" fill="${wall}"/><rect y="590" width="1200" height="210" fill="${floor}"/>${things}`);
const box = (x: number, y: number, w: number, h: number, fill: string, r = 8) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;

export const SAMPLES: Record<string, Sample> = {
  'Medical summary.pdf': {
    kind: 'doc',
    title: 'Medical summary',
    sub: 'Prepared by Dr. Bello, Lakeside Family Clinic',
    body: [
      [['Patient', 'Tobi Martins'], ['Blood group', 'O positive'], ['Allergies', 'Penicillin, peanuts'], ['Emergency contact', 'Ada Martins (sister)']],
      'Mild asthma since childhood, well controlled. Uses a salbutamol inhaler when needed, usually less than once a week.',
      'Appendix removed in 2014 with no complications. No other surgery.',
      'In an emergency: do not give penicillin. The inhaler is kept in the front pocket of the grey backpack.',
      'Last check-up was normal. Next review is due in six months.',
    ],
  },
  'Insurance policy.pdf': {
    kind: 'doc',
    title: 'Family health policy',
    sub: 'Harbour Mutual, policy HM-204418',
    body: [
      [['Policy holder', 'Ada Martins'], ['Also covered', 'Tobi Martins'], ['Start date', '1 March 2026'], ['Renewal date', '28 February 2027'], ['Yearly limit', 'NGN 12,000,000']],
      'Covers hospital stays, emergency care, surgery and prescribed medicine at any partner hospital.',
      'Dental and eye care are covered up to NGN 250,000 a year. Cosmetic treatment is not covered.',
      'To make a claim, call the number on the back of the card within 48 hours of admission and quote the policy number.',
    ],
  },
  'Will and testament.pdf': {
    kind: 'doc',
    title: 'Last will and testament',
    sub: 'Tobi Martins, signed 14 June 2026',
    body: [
      'I cancel all earlier wills. I appoint my sister, Ada Martins, as executor of my estate.',
      [['House, 14 Palm Close', 'Ada Martins'], ['Savings account', 'Shared equally between my parents'], ['Books and instruments', 'Lakeside Community School']],
      'My executor may use money from the estate to settle bills and funeral costs before anything is shared out.',
      'Signed in front of two witnesses. The paper original is with the family lawyer.',
    ],
  },
  'Tax return 2025.pdf': {
    kind: 'doc',
    title: 'Income tax return',
    sub: 'Tax year 2025',
    body: [
      [['Name', 'Tobi Martins'], ['Employment income', 'NGN 9,600,000'], ['Freelance income', 'NGN 1,850,000'], ['Pension paid', 'NGN 768,000'], ['Tax already paid', 'NGN 1,702,000'], ['Balance due', 'NGN 0']],
      'Filed online on 22 March 2026. Keep this copy for six years.',
    ],
  },
  'Degree certificate.pdf': {
    kind: 'doc',
    title: 'Bachelor of Science',
    sub: 'Northgate University',
    body: ['This certifies that Tobi Martins has completed the course in Architecture with second class honours, upper division.', [['Awarded', '18 July 2017'], ['Certificate number', 'NU-17-03382']]],
  },
  'Old warranty.pdf': {
    kind: 'doc',
    title: 'Fridge warranty',
    sub: 'Expired 4 May 2024',
    body: [[['Model', 'CoolBox 320'], ['Bought', '4 May 2022'], ['Length', '24 months']], 'Covers parts and labour. Does not cover damage from power surges.'],
  },
  'House lease.docx': {
    kind: 'doc',
    title: 'Residential lease agreement',
    sub: 'Flat 3, 8 Marina View',
    body: [
      [['Landlord', 'Marina View Homes'], ['Tenant', 'Tobi Martins'], ['Term', '1 January 2026 to 31 December 2027'], ['Rent', 'NGN 2,400,000 a year'], ['Deposit', 'NGN 400,000']],
      '1. Rent. The tenant pays the rent once a year, in advance, by bank transfer.',
      '2. Repairs. The landlord looks after the roof, walls, pipes and wiring. The tenant looks after everything else and reports faults within seven days.',
      '3. Notice. Either side may end this lease with three months of notice in writing.',
      '4. Deposit. The deposit is returned within 30 days of moving out, less the cost of any damage.',
    ],
  },
  'Land agreement.docx': {
    kind: 'doc',
    title: 'Land sale agreement',
    sub: 'Plot 27, Riverside Layout',
    body: [
      [['Seller', 'Riverside Estates'], ['Buyers', 'Ada Martins and Tobi Martins'], ['Size', '648 square metres'], ['Price', 'NGN 7,500,000']],
      'The buyers have paid the full price. The seller confirms that the land is free of debt and dispute.',
      'The survey plan and receipt are kept in the Family records space.',
    ],
  },
  'Estate plan.pptx': {
    kind: 'slides',
    slides: [
      { title: 'Our estate plan', points: ['Martins family', 'Updated December 2026'] },
      { title: 'What we own', points: ['House at 14 Palm Close', 'Plot 27, Riverside Layout', 'Savings and pension', 'One car'] },
      { title: 'Who does what', points: ['Ada: executor, handles the bank', 'Tobi: house and land papers', 'Dr. Bello: medical records only'] },
      { title: 'If something happens', points: ['Ada opens the emergency files', 'Call the lawyer within a week', 'Insurance claim within 48 hours'] },
    ],
  },
  'Yearly budget.xlsx': {
    kind: 'sheet',
    rows: [
      ['Category', 'Planned', 'Spent', 'Left'],
      ['Rent', '2,400,000', '2,400,000', '0'],
      ['Food', '1,440,000', '1,312,500', '127,500'],
      ['Transport', '720,000', '688,200', '31,800'],
      ['Power and internet', '540,000', '571,400', '-31,400'],
      ['Health', '300,000', '184,000', '116,000'],
      ['School fees', '900,000', '900,000', '0'],
      ['Savings', '1,800,000', '1,650,000', '150,000'],
      ['Gifts and travel', '400,000', '352,900', '47,100'],
      ['Total', '8,500,000', '8,059,000', '441,000'],
    ],
  },
  'School records.zip': {
    kind: 'archive',
    files: [['Transcript.pdf', '1.2 MB'], ['Reference letter.pdf', '340 KB'], ['Year 1 results.pdf', '780 KB'], ['Year 2 results.pdf', '810 KB'], ['Graduation photo.jpg', '1.5 MB']],
  },
  'Home inventory.mp4': {
    kind: 'video',
    scenes: [
      { title: 'Living room', items: 'Sofa, television, wall painting', src: room('#dfe9ee', '#b98f66', box(120, 470, 470, 160, '#2f6690', 30) + box(90, 520, 90, 130, '#285a80', 24) + box(530, 520, 90, 130, '#285a80', 24) + box(150, 400, 410, 110, '#3a7ca5', 26) + box(730, 300, 360, 205, '#1b1f24') + box(746, 316, 328, 173, '#33506b', 2) + box(700, 560, 420, 70, '#6b4a2f') + box(230, 130, 230, 170, '#f4d9a0', 4) + '<path d="M245 285l70-90 50 55 30-30 50 65z" fill="#6fa66b"/>') },
      { title: 'Kitchen', items: 'Fridge, cooker, microwave', src: room('#f3ead9', '#a9b3b8', box(120, 210, 230, 440, '#d7dde1', 14) + box(120, 370, 230, 6, '#9aa5ac', 0) + box(320, 260, 10, 80, '#8a959c') + box(400, 460, 680, 190, '#8a5a3b') + box(390, 440, 700, 28, '#e8e8e8', 4) + box(480, 485, 200, 150, '#2b2f33') + box(500, 520, 160, 95, '#4a5056', 4) + box(760, 340, 230, 100, '#33383d') + box(775, 355, 140, 70, '#59636b', 4) + box(420, 150, 660, 130, '#a36c47')) },
      { title: 'Bedroom', items: 'Bed and wardrobe', src: room('#e6e0ee', '#c2a07e', box(130, 330, 30, 310, '#6b4a2f') + box(140, 480, 520, 130, '#f7f7f7', 20) + box(300, 470, 370, 145, '#7a63a8', 20) + box(170, 440, 130, 70, '#ffffff', 24) + box(780, 180, 300, 460, '#8a5a3b') + box(928, 180, 4, 460, '#5e3c26', 0) + box(905, 390, 10, 60, '#e0c08a') + box(945, 390, 10, 60, '#e0c08a')) },
      { title: 'Studio', items: 'Laptop, printer, guitar', src: room('#dcebe3', '#a57b57', box(180, 470, 620, 24, '#6b4a2f', 4) + box(210, 494, 20, 160, '#6b4a2f', 0) + box(750, 494, 20, 160, '#6b4a2f', 0) + box(300, 320, 230, 140, '#2b2f33') + box(312, 332, 206, 116, '#8fc7f2', 2) + box(270, 456, 290, 14, '#b9c0c5') + box(610, 390, 150, 80, '#eceff1') + box(635, 370, 100, 24, '#fff', 2) + '<g transform="rotate(12 980 500)"><rect x="968" y="230" width="24" height="230" fill="#5e3c26"/><circle cx="980" cy="470" r="62" fill="#d98e3f"/><circle cx="980" cy="560" r="84" fill="#d98e3f"/><circle cx="980" cy="510" r="26" fill="#3b2618"/></g>') },
    ],
  },
  'Passport scan.jpg': {
    kind: 'image',
    src: picture(
      `<rect width="1200" height="800" fill="#cfd8d3"/><rect x="110" y="90" width="980" height="620" rx="26" fill="#f6f1e4"/><rect x="110" y="90" width="980" height="86" rx="26" fill="#2b5b4b"/><rect x="110" y="140" width="980" height="36" fill="#2b5b4b"/>${text(160, 147, 34, 'TRAVEL DOCUMENT', 'fill="#fff" letter-spacing="4"')}<rect x="160" y="226" width="270" height="340" rx="10" fill="#dfe7ee"/><svg x="160" y="226" width="270" height="340">${person(135, 160, 1.15, '#7a4a33', '#1e1e1e')}</svg>${fields(490, 252, 88, [['Name', 'Tobi Martins'], ['Date of birth', '9 April 1994'], ['Document number', 'SAMPLE 000000'], ['Expires', '30 August 2031']])}${stamp}`
    ),
  },
  'Clinic visit.jpg': {
    kind: 'image',
    src: picture(
      `<rect width="1200" height="800" fill="#8a6b52"/><g transform="rotate(-3 600 400)"><rect x="250" y="70" width="700" height="680" rx="8" fill="#fff"/>${text(300, 150, 40, 'Lakeside Family Clinic', 'fill="#0b69c7" font-weight="700"')}${text(300, 192, 22, 'Appointment card', 'fill="#6b7280"')}<path d="M300 225h600" stroke="#d1d5db" stroke-width="3"/>${fields(300, 275, 100, [['Patient', 'Tobi Martins'], ['Doctor', 'Dr. Bello'], ['Reason', 'Asthma review'], ['Next visit', 'Tuesday 9 February, 10:30']])}</g>`
    ),
  },
  'Vaccination card.jpg': {
    kind: 'image',
    src: picture(
      `<rect width="1200" height="800" fill="#d9dfe5"/><rect x="130" y="110" width="940" height="580" rx="20" fill="#fffbe8"/>${text(180, 190, 40, 'Vaccination record', 'fill="#1e1e1e" font-weight="700"')}${text(180, 230, 24, 'Tobi Martins', 'fill="#6b7280"')}${[['Vaccine', 'Date', 'Given at'], ['Yellow fever', '12 Jan 2019', 'Lakeside Clinic'], ['Tetanus', '3 Jun 2022', 'Lakeside Clinic'], ['Hepatitis B', '18 Sep 2023', 'City Hospital'], ['Flu', '6 Oct 2026', 'Lakeside Clinic']].map((r, i) => `<path d="M180 ${330 + i * 72}h840" stroke="#d6cfae" stroke-width="2"/>` + r.map((c, k) => text(190 + k * 290, 312 + i * 72, 26, c, i ? 'fill="#1e1e1e"' : 'fill="#6b7280"')).join('')).join('')}`
    ),
  },
  'Birth certificates.pdf': {
    kind: 'doc',
    title: 'Birth certificates',
    sub: 'Copies for Ada and Tobi',
    body: [[['Ada Martins', '2 November 1990'], ['Tobi Martins', '9 April 1994'], ['Place of birth', 'Lakeside General Hospital']], 'Scanned from the originals. The paper copies are in the blue folder at home.'],
  },
  'Survey plan.pdf': {
    kind: 'doc',
    title: 'Survey plan',
    sub: 'Plot 27, Riverside Layout',
    body: [[['Area', '648 square metres'], ['Front', '18 metres, faces Riverside Road'], ['Depth', '36 metres']], 'Corner markers were placed on 11 August 2025 and checked by both neighbours.'],
  },
  'Blood test.pdf': {
    kind: 'doc',
    title: 'Blood test results',
    sub: 'Lakeside Family Clinic, 2 December 2026',
    body: [[['Haemoglobin', '14.6 g/dL (normal)'], ['White cells', '6.2 (normal)'], ['Fasting glucose', '88 mg/dL (normal)'], ['Cholesterol', '182 mg/dL (normal)']], 'All results are within the normal range. No follow-up needed.'],
  },
  'Prescription.docx': {
    kind: 'doc',
    title: 'Prescription',
    sub: 'Dr. Bello, Lakeside Family Clinic',
    body: [[['Patient', 'Tobi Martins'], ['Medicine', 'Salbutamol inhaler, 100 mcg'], ['Use', 'One or two puffs when needed'], ['Repeats', '3']], 'Return to the clinic if the inhaler is needed more than three times a week.'],
  },
  'Family photo.jpg': {
    kind: 'image',
    src: picture(
      `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#9ed0f5"/><stop offset="1" stop-color="#fbe3bd"/></linearGradient></defs><rect width="1200" height="800" fill="url(#s)"/><circle cx="930" cy="190" r="70" fill="#fff3c9"/><path d="M0 560c220-120 420-90 620-30s380 20 580-60v330H0z" fill="#6fa66b"/><path d="M0 660c300-70 800-60 1200 0v140H0z" fill="#548a55"/>${person(400, 430, 1.35, '#7a4a33', '#e0a800')}${person(620, 400, 1.5, '#8d5a3e', '#0b69c7')}${person(830, 470, 1.15, '#6e412d', '#c4477a')}`
    ),
  },
};

/* ---------- Downloads ---------- */

const save = (blob: Blob, name: string) => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};

/** A plain one-column PDF, one or more pages. */
const pdf = (lines: { text: string; size?: number }[]) => {
  const pages: string[] = [];
  let y = 0;
  for (const { text: line, size = 11 } of lines) {
    const words = line.normalize('NFKD').replace(/[^\x20-\x7e]/g, '').split(' ');
    const rows = [''];
    for (const word of words) {
      if (rows[rows.length - 1].length + word.length > 940 / size) rows.push('');
      rows[rows.length - 1] += `${word} `;
    }
    for (const row of rows) {
      if (!pages.length || y < 70) {
        pages.push('');
        y = 770;
      }
      pages[pages.length - 1] += `BT /F1 ${size} Tf 60 ${y} Td (${row.trim().replace(/([\\()])/g, '\\$1')}) Tj ET\n`;
      y -= size * 1.6;
    }
  }
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${4 + i * 2} 0 R`).join(' ')}] >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    ...pages.flatMap((content, i) => [
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + i * 2} 0 R >>`,
      `<< /Length ${content.length} >>\nstream\n${content}endstream`,
    ]),
  ];
  let out = '%PDF-1.4\n';
  const offsets = objects.map((body, i) => {
    const at = out.length;
    out += `${i + 1} 0 obj\n${body}\nendobj\n`;
    return at;
  });
  const start = out.length;
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF`;
  return new Blob([out], { type: 'application/pdf' });
};

/** Saves a file to the visitor's device and returns the name it was saved under, or null if there is nothing to save. */
export const download = async (name: string, sample?: Sample, file?: File): Promise<string | null> => {
  const base = name.replace(/\.[^.]+$/, '');
  if (file) {
    save(file, name);
    return name;
  }
  switch (sample?.kind) {
    case 'doc':
      save(
        pdf([
          { text: sample.title, size: 20 },
          { text: sample.sub },
          { text: ' ' },
          ...sample.body.flatMap((block) => [...(typeof block === 'string' ? [{ text: block }] : block.map(([k, v]) => ({ text: `${k}: ${v}` }))), { text: ' ' }]),
          { text: 'Sample document from the Blault demo.', size: 9 },
        ]),
        `${base}.pdf`
      );
      return `${base}.pdf`;
    case 'slides':
      save(pdf(sample.slides.flatMap(({ title, points }) => [{ text: title, size: 20 }, ...points.map((p) => ({ text: `- ${p}`, size: 13 })), { text: ' ' }])), `${base}.pdf`);
      return `${base}.pdf`;
    case 'sheet':
      save(new Blob([sample.rows.map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n')], { type: 'text/csv' }), `${base}.csv`);
      return `${base}.csv`;
    case 'image': {
      const image = new Image();
      image.src = sample.src;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 800;
      canvas.getContext('2d')!.drawImage(image, 0, 0);
      const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.9));
      if (!blob) return null;
      save(blob, `${base}.jpg`);
      return `${base}.jpg`;
    }
    default:
      return null;
  }
};
