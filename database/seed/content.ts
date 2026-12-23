/* Learning content for DigiForge Africa: academies, lessons and missions. */

export type Block = { type: 'p' | 'h' | 'ul' | 'tip' | 'code'; text?: string; items?: string[] };

export const academies = [
  {
    slug: 'code',
    title: 'Code & Computational Thinking',
    tagline: 'Learn to build',
    icon: 'CODE',
    category: 'code',
    level: 'Beginner',
    order: 1,
    description: 'Break problems into steps, write simple programs and learn to find and fix bugs.',
  },
  {
    slug: 'productivity',
    title: 'Digital Productivity',
    tagline: 'Learn to work',
    icon: 'DATA',
    category: 'productivity',
    level: 'Foundation',
    order: 2,
    description: 'Use spreadsheets, documents and email to organise school and small-business tasks.',
  },
  {
    slug: 'ai',
    title: 'AI & Emerging Technology',
    tagline: 'Learn to think',
    icon: 'AI',
    category: 'ai',
    level: 'Beginner',
    order: 3,
    description: 'Understand how AI works, use it responsibly and check what it tells you.',
  },
  {
    slug: 'cyber',
    title: 'Cybersecurity & Digital Citizenship',
    tagline: 'Learn to protect',
    icon: 'SEC',
    category: 'cyber',
    level: 'Foundation',
    order: 4,
    description: 'Protect your accounts, spot scams and communicate safely online.',
  },
  {"level":"Beginner","title":"Digital Communication & Online Etiquette","category":"comms","tagline":"Learn to collaborate","description":"Write clear academic and workplace messages and spot deceptive links.","order":5,"slug":"comms","icon":"COMMS"},
  {"level":"Intermediate","title":"Data & Digital Research","category":"data","tagline":"Learn to analyse","description":"Read charts critically and calculate clean summaries from real numbers.","order":6,"slug":"data","icon":"RESEARCH"},
  {"level":"Intermediate","title":"Web & Digital Systems","category":"web","tagline":"Learn how the web works","description":"Understand how websites and servers communicate and validate user input.","order":7,"slug":"web","icon":"WEB"},
  {"level":"Intermediate","title":"Digital Design & Accessibility","category":"design","tagline":"Learn to communicate visually","description":"Design readable slides and interfaces with strong contrast and alt text.","order":8,"slug":"design","icon":"DESIGN"},
  {"level":"Advanced","title":"Digital Entrepreneurship & E-Commerce","category":"business","tagline":"Learn to launch","description":"Model startup costs, calculate unit profit margins and manage digital sales.","order":9,"slug":"business","icon":"VENTURE"},
  {"level":"Advanced","title":"Cloud Collaboration & Version Control","category":"cloud","tagline":"Learn to ship","description":"Collaborate on software projects with Git branches and safe deployments.","order":10,"slug":"cloud","icon":"CLOUD"},
];

export const lessons: {
  slug: string;
  academy: string;
  title: string;
  summary: string;
  objectives: string[];
  minutes: number;
  order: number;
  blocks: Block[];
}[] = [
  {
    slug: 'code-thinking',
    academy: 'code',
    title: 'Thinking like a programmer',
    summary: 'Four habits that help you solve any problem, with or without a computer.',
    objectives: ['Break a problem into smaller steps', 'Spot patterns', 'Write clear step-by-step instructions'],
    minutes: 8,
    order: 1,
    blocks: [
      { type: 'p', text: 'Programmers do not start by typing code. They start by understanding the problem. This habit is called computational thinking.' },
      { type: 'h', text: 'The four habits' },
      {
        type: 'ul',
        items: [
          'Decomposition: split a big problem into small parts. Planning a school trip becomes transport, food, money and permission.',
          'Pattern recognition: notice what repeats. Every day you add the same fees, so you can reuse the same steps.',
          'Abstraction: ignore details that do not matter. A bus timetable does not need the colour of the bus.',
          'Algorithms: write the steps in order so anyone (or any computer) can follow them.',
        ],
      },
      { type: 'tip', text: 'Try it: write the steps for making tea for a friend. Could someone who has never made tea follow them exactly?' },
    ],
  },
  {
    slug: 'code-loops-debugging',
    academy: 'code',
    title: 'Loops, conditions and debugging',
    summary: 'Use loops and if-statements, then learn a calm method for fixing bugs.',
    objectives: ['Read a loop and an if-statement', 'Predict what code will return', 'Debug using tests'],
    minutes: 12,
    order: 2,
    blocks: [
      { type: 'p', text: 'A loop repeats steps. A condition (if) chooses between steps. Together they let a small program handle many values.' },
      {
        type: 'code',
        text: `function countBig(numbers) {\n  let count = 0;\n  for (let i = 0; i < numbers.length; i++) {\n    if (numbers[i] > 100) {\n      count = count + 1;\n    }\n  }\n  return count;\n}`,
      },
      { type: 'p', text: 'This function counts how many numbers are bigger than 100. Notice three things: the loop starts at index 0, stops before numbers.length, and only adds to count when the condition is true.' },
      { type: 'h', text: 'A calm debugging method' },
      {
        type: 'ul',
        items: [
          'Read the goal first: what should the function return?',
          'Try a small example by hand and compare it with what the code does.',
          'Check the loop start and end, then check each condition.',
          'Change one thing at a time and test again.',
        ],
      },
      { type: 'tip', text: 'Off-by-one mistakes (starting at 1 instead of 0, or using <= instead of <) are the most common bug for beginners.' },
    ],
  },
  {
    slug: 'prod-spreadsheets',
    academy: 'productivity',
    title: 'Spreadsheets for everyday decisions',
    summary: 'Cells, formulas and functions: let the spreadsheet do the arithmetic.',
    objectives: ['Explain cells, rows and columns', 'Write formulas with = and cell references', 'Use SUM and AVERAGE'],
    minutes: 10,
    order: 1,
    blocks: [
      { type: 'p', text: 'A spreadsheet is a grid. Columns have letters (A, B, C) and rows have numbers (1, 2, 3). The cell where column B meets row 2 is called B2.' },
      { type: 'h', text: 'Formulas' },
      {
        type: 'ul',
        items: [
          'A formula starts with =. For example =B2+B3 adds two cells.',
          'Functions do common jobs: =SUM(B2:B5) adds every cell from B2 to B5.',
          '=AVERAGE(B2:B5) gives the mean. =MAX(B2:B5) finds the biggest value.',
          'Formulas update automatically when the numbers change. That is why they beat typing totals by hand.',
        ],
      },
      { type: 'tip', text: 'You can use one result inside another formula. If B6 holds a total, =B7-B6 can calculate what is left from a budget.' },
    ],
  },
  {
    slug: 'prod-email-collab',
    academy: 'productivity',
    title: 'Clear emails and online collaboration',
    summary: 'Write messages people answer, and share work without losing control of it.',
    objectives: ['Write a clear subject line', 'Structure a short professional email', 'Share files with the right permissions'],
    minutes: 8,
    order: 2,
    blocks: [
      { type: 'p', text: 'A good email gets the right answer quickly. Put the request in the subject, say what you need in the first sentence and end with a clear next step.' },
      {
        type: 'ul',
        items: [
          'Subject: "Request: chemistry notes for Friday" is better than "Hello".',
          'Greeting and sign-off: use the name of the person and your own full name.',
          'One message, one topic. Short paragraphs are easier to read on a phone.',
          'When sharing a document, choose View, Comment or Edit on purpose.',
        ],
      },
    ],
  },
  {
    slug: 'ai-basics',
    academy: 'ai',
    title: 'What AI is, and what it is not',
    summary: 'AI finds patterns in data. It can be useful and still be wrong.',
    objectives: ['Describe how AI learns from examples', 'Name two things AI does well and two it does badly', 'Write a clear prompt'],
    minutes: 8,
    order: 1,
    blocks: [
      { type: 'p', text: 'Modern AI tools learn patterns from very large collections of text, images or numbers. They predict what is likely to come next. They do not understand the world the way a person does.' },
      { type: 'h', text: 'Good prompts' },
      {
        type: 'ul',
        items: [
          'Say who the answer is for (for example, a 14-year-old student).',
          'Say what you want (a short explanation, a list, an example).',
          'Give the facts that matter. The tool cannot see your school or your town unless you tell it.',
          'Always ask yourself: how would I check this answer?',
        ],
      },
      { type: 'tip', text: 'AI can sound confident while being wrong. Confidence is not evidence.' },
    ],
  },
  {
    slug: 'ai-checking',
    academy: 'ai',
    title: 'Checking AI answers against evidence',
    summary: 'A simple method to test any claim, whether it comes from AI, social media or a friend.',
    objectives: ['Split an answer into separate claims', 'Match each claim to a trusted source', 'Decide: supported, contradicted or unsupported'],
    minutes: 10,
    order: 2,
    blocks: [
      { type: 'p', text: 'AI tools sometimes invent facts or mix up numbers. This is called hallucination. You can protect yourself with three steps.' },
      {
        type: 'ul',
        items: [
          'Split the answer into single claims. Each claim should contain one fact.',
          'Find a trusted source: an official report, a textbook or a government website.',
          'Compare the claim with the source and give a verdict.',
        ],
      },
      { type: 'h', text: 'Three possible verdicts' },
      {
        type: 'ul',
        items: [
          'Supported: the source says the same thing.',
          'Contradicted: the source says something different, such as another number or the opposite advice.',
          'Unsupported: none of your sources mention it. It may be true, but you cannot rely on it yet.',
        ],
      },
      { type: 'tip', text: 'Read numbers carefully. "72 of 100" and "most of them" are not the same as "all of them".' },
    ],
  },
  {
    slug: 'cyber-accounts',
    academy: 'cyber',
    title: 'Passwords and account safety',
    summary: 'Strong passwords, two-step verification and what you should never share.',
    objectives: ['Build a strong passphrase', 'Explain why passwords should not be reused', 'Name what must never be shared'],
    minutes: 8,
    order: 1,
    blocks: [
      { type: 'p', text: 'Most account break-ins happen because of weak or reused passwords, or because someone was tricked into sharing a secret.' },
      {
        type: 'ul',
        items: [
          'Use long passphrases: three or four unrelated words are stronger than a short word with a number.',
          'Use a different password for every important account, especially email.',
          'Turn on two-step verification where you can.',
          'Never share your PIN, password or one-time code with anyone, even if they say they work for your bank or mobile money provider.',
        ],
      },
      { type: 'tip', text: 'Real organisations never ask for your PIN or password by email, SMS or phone call.' },
    ],
  },
  {
    slug: 'cyber-phishing',
    academy: 'cyber',
    title: 'Spotting phishing messages',
    summary: 'The red flags that give scam messages away.',
    objectives: ['List five phishing red flags', 'Inspect a sender address and a link', 'Know the safe response'],
    minutes: 10,
    order: 2,
    blocks: [
      { type: 'p', text: 'Phishing messages pretend to come from a trusted organisation so that you will click a link or hand over secrets.' },
      { type: 'h', text: 'Red flags' },
      {
        type: 'ul',
        items: [
          'The sender address looks almost right but uses a strange domain.',
          'The message creates panic or a deadline ("act within 24 hours").',
          'It uses a general greeting such as "Dear Customer" instead of your name.',
          'The link text or the web address does not match the real organisation.',
          'It asks for secrets: PIN, password, ID number or one-time code.',
        ],
      },
      { type: 'h', text: 'What to do' },
      {
        type: 'ul',
        items: [
          'Do not click links or open attachments.',
          'Do not reply.',
          'Report the message as phishing, then delete it.',
          'If you are worried, contact the organisation using a number you already trust.',
        ],
      },
    ],
  },
  {
    slug: 'code-arrays-functions',
    academy: 'code',
    title: 'Working with lists and functions',
    summary: 'Store multiple values in an array and write reusable functions that return clear results.',
    objectives: ['Read and update items in an array by index', 'Write a function that accepts inputs and returns a value', 'Combine a loop with a running total'],
    minutes: 10,
    order: 3,
    blocks: [
      { type: 'p', text: 'An array holds a list of values in order, such as test marks for a class. The first item is at index 0.' },
      {
        type: 'code',
        text: 'function averageScore(scores) {\n  if (scores.length === 0) return 0;\n  let sum = 0;\n  for (let i = 0; i < scores.length; i++) {\n    sum += scores[i];\n  }\n  return sum / scores.length;\n}',
      },
      { type: 'h', text: 'Why return matters' },
      {
        type: 'ul',
        items: [
          'console.log prints text for a human to read, but other code cannot use it.',
          'return sends the final answer back so tests or other functions can check it.',
          'Always check edge cases, such as an empty list [], before dividing.',
        ],
      },
      { type: 'tip', text: 'Keep functions focused on one clear job so they are easy to test and reuse.' },
    ],
  },
  {
    slug: 'prod-budgeting-tables',
    academy: 'productivity',
    title: 'Organising budgets and clean tables',
    summary: 'Structure rows and columns clearly so anyone can read your sheet without breaking formulas.',
    objectives: ['Separate raw numbers from calculated totals', 'Use MIN and MAX to spot extremes', 'Keep labels and units consistent'],
    minutes: 9,
    order: 3,
    blocks: [
      { type: 'p', text: 'A clean table puts one type of information in each column and keeps numbers free of text symbols like RWF inside the cell so formulas can calculate them.' },
      { type: 'h', text: 'Rules for reliable spreadsheets' },
      {
        type: 'ul',
        items: [
          'Put units in the column header (for example, Cost (RWF)) rather than inside number cells.',
          'Never type a total by hand when a formula like =SUM(C2:C8) can compute it.',
          'Use =MIN(C2:C8) and =MAX(C2:C8) to find the lowest and highest costs immediately.',
          'Leave a clear summary block at the bottom for Totals, Budget, and Remaining Balance.',
        ],
      },
      { type: 'tip', text: 'Test your sheet by changing one item price: if the total and balance update automatically, your formulas are wired properly.' },
    ],
  },
  {
    slug: 'ai-ethics-privacy',
    academy: 'ai',
    title: 'Using AI safely and protecting privacy',
    summary: 'Know what information should never be shared with AI tools and how to use AI honestly in school.',
    objectives: ['Identify private data that must stay out of AI prompts', 'Use AI as a tutor rather than a shortcut', 'Explain when and how to credit AI assistance'],
    minutes: 8,
    order: 3,
    blocks: [
      { type: 'p', text: 'Public AI chatbots may store prompts to improve future models. Treat anything you type into an online AI tool as potentially visible to others.' },
      { type: 'h', text: 'Never paste into public AI tools' },
      {
        type: 'ul',
        items: [
          'Full names, phone numbers, home addresses, or national ID numbers.',
          'Passwords, school portal logins, or mobile money PINs.',
          'Private photos or confidential records belonging to classmates or teachers.',
        ],
      },
      { type: 'h', text: 'Honest learning with AI' },
      {
        type: 'ul',
        items: [
          'Ask AI to explain a concept, quiz you, or point out mistakes in your draft.',
          'Do not submit unedited AI text as your own work - you lose the practice and risk factual errors.',
        ],
      },
      { type: 'tip', text: 'Good rule: use AI to ask why does this work rather than do this assignment for me.' },
    ],
  },
  {
    slug: 'cyber-mobile-money',
    academy: 'cyber',
    title: 'Mobile money and social media safety',
    summary: 'Defend against fake SMS reversal scams, SIM swap tricks, and oversharing on social apps.',
    objectives: ['Verify mobile money messages before acting', 'Protect your SIM card and device lock', 'Configure safe privacy settings on social accounts'],
    minutes: 9,
    order: 3,
    blocks: [
      { type: 'p', text: 'Scammers often send fake SMS messages claiming money was sent to your phone by mistake and asking you to refund it immediately.' },
      { type: 'h', text: 'How to stay safe' },
      {
        type: 'ul',
        items: [
          'Check your real mobile money balance using the official USSD menu or app - never trust an SMS alone.',
          'Set a strong screen lock and SIM PIN so a lost phone cannot be used to reset your passwords.',
          'Keep your date of birth, school schedule, and location private on social media.',
          'Ignore callers claiming to be telecom agents asking for a verification code sent to your phone.',
        ],
      },
      { type: 'tip', text: 'If a stranger calls rushing you to dial a USSD code, hang up immediately.' },
    ],
  },
  {"summary":"Structure emails so teachers and teammates reply quickly.","title":"Writing clear messages for school and work","minutes":8,"order":1,"slug":"comms-messages","blocks":[{"text":"Put the topic in the subject line and state what you need in the first two sentences.","type":"p"},{"text":"Verify recipients before sending attachments.","type":"tip"}],"academy":"comms","objectives":["Write specific subjects","State requests early"]},
  {"summary":"Prevent fake scholarship links and account takeovers.","title":"Safe habits in class group chats","minutes":9,"order":2,"slug":"comms-safety","blocks":[{"text":"Never forward bursary or mobile money links without checking the official website first.","type":"p"},{"text":"Never share a 6-digit SMS code in a direct message.","type":"tip"}],"academy":"comms","objectives":["Verify forwarded links","Protect SMS codes"]},
  {"summary":"Check axes and sample sizes before trusting any chart.","title":"Reading charts and spotting misleading graphs","minutes":9,"order":1,"slug":"data-charts","blocks":[{"text":"Always check if the vertical axis starts at zero and how many days or people were measured.","type":"p"},{"text":"Read axis labels before looking at bar heights.","type":"tip"}],"academy":"data","objectives":["Inspect vertical axes","Compare averages"]},
  {"summary":"Turn raw observations into clean tables with formulas.","title":"Cleaning and summarising field data","minutes":10,"order":2,"slug":"data-cleaning","blocks":[{"text":"Keep measurements in the same unit and use =SUM, =AVERAGE, and =MAX so totals update automatically.","type":"p"},{"text":"Remove impossible outliers before calculating.","type":"tip"}],"academy":"data","objectives":["Standardise units","Use SUM and AVERAGE"]},
  {"summary":"Follow what happens from tapping a link to loading a page.","title":"How websites, URLs and servers work","minutes":8,"order":1,"slug":"web-urls","blocks":[{"text":"Your browser sends a request to a server, which returns HTML, styles, and data over encrypted HTTPS.","type":"p"},{"text":"Cached files help pages open faster on slow connections.","type":"tip"}],"academy":"web","objectives":["Break down a URL","Spot HTTPS"]},
  {"summary":"Reject empty or mistyped form submissions safely.","title":"Validating user input in web forms","minutes":10,"order":2,"slug":"web-validation","blocks":[{"text":"Call .trim() first so accidental spaces do not trick length checks, and combine required rules with &&.","type":"p"},{"text":"Test empty strings and boundary lengths.","type":"tip"}],"academy":"web","objectives":["Trim spaces","Combine checks with &&"]},
  {"summary":"Make slides and web pages easy to read on phones.","title":"Typography, contrast and visual hierarchy","minutes":9,"order":1,"slug":"design-contrast","blocks":[{"text":"Pair dark text on light backgrounds or crisp white on deep navy so learners can read easily on mobile screens.","type":"p"},{"text":"Use whitespace instead of borders around every line.","type":"tip"}],"academy":"design","objectives":["Use high contrast","Create clear hierarchy"]},
  {"summary":"Ensure every student can use your work on any device.","title":"Accessible images, charts and mobile layouts","minutes":10,"order":2,"slug":"design-a11y","blocks":[{"text":"Add descriptive alt text to informative diagrams and pair green/red indicators with words like Passed.","type":"p"},{"text":"Keep files lightweight for 3G mobile networks.","type":"tip"}],"academy":"design","objectives":["Write alt text","Pair colour with text"]},
  {"summary":"Separate fixed and variable costs so every sale earns profit.","title":"Startup costs, pricing and profit margins","minutes":11,"order":1,"slug":"biz-margins","blocks":[{"text":"Revenue equals Price times Quantity. Gross profit is Revenue minus Direct Costs (=B2-B3).","type":"p"},{"text":"Model both slow and busy months before launching.","type":"tip"}],"academy":"business","objectives":["Track direct costs","Calculate gross profit"]},
  {"summary":"Keep clean transaction logs and build customer trust.","title":"Digital storefronts and safe merchant records","minutes":10,"order":2,"slug":"biz-records","blocks":[{"text":"Record every confirmed mobile money reference next to the order and keep business balances separate.","type":"p"},{"text":"Publish clear delivery timelines before taking payment.","type":"tip"}],"academy":"business","objectives":["Log transaction IDs","Separate business funds"]},
  {"summary":"Collaborate on team codebases without overwriting work.","title":"Version control with Git branches and pull requests","minutes":10,"order":1,"slug":"cloud-git","blocks":[{"text":"Keep main clean and build each task on a dedicated feature branch. Never commit .env files.","type":"p"},{"text":"Write small, focused commits with clear messages.","type":"tip"}],"academy":"cloud","objectives":["Use feature branches","Keep secrets out of Git"]},
  {"summary":"Verify env vars, CORS rules and tests before going live.","title":"Deploying web apps safely to the cloud","minutes":11,"order":2,"slug":"cloud-deploy","blocks":[{"text":"Store secrets in host environment variables, lock CORS to your exact frontend domain, and run unit tests before release.","type":"p"},{"text":"Test the live URL in a fresh browser window after deploying.","type":"tip"}],"academy":"cloud","objectives":["Configure env vars","Restrict CORS"]},
];

/* ------------------------------- Missions ------------------------------ */

export const missions = [
  /* ---- Coding: Fix the Broken Code ---- */
  {
    slug: 'fix-the-broken-code',
    academy: 'code',
    lesson: 'code-loops-debugging',
    title: 'Fix the Broken Code',
    brief: 'A function should add up the even numbers in a list. It has two bugs. Find them and fix them.',
    instructions: [
      'Read the goal in the comment at the top of the code.',
      'Run the function in your head with [1, 2, 3, 4]. What should it return? What does it return now?',
      'Edit the code in the workspace to fix the bugs. Keep the function name sumEvens.',
      'Press Submit. Your code runs against automated tests and you see which ones pass.',
    ],
    taskType: 'code-fix',
    skill: 'Debugging JavaScript',
    difficulty: 'Beginner',
    order: 1,
    passScore: 70,
    config: {
      language: 'javascript',
      functionName: 'sumEvens',
      starterCode: `// Goal: return the sum of all EVEN numbers in the list.\nfunction sumEvens(numbers) {\n  let total = 0;\n  for (let i = 1; i < numbers.length; i++) {\n    if (numbers[i] % 2 === 1) {\n      total = total + numbers[i];\n    }\n  }\n  return total;\n}\n`,
      visibleTests: [
        'sumEvens([1, 2, 3, 4]) should return 6',
        'sumEvens([]) should return 0',
        'sumEvens([7, 9]) should return 0',
        'More hidden tests also run when you submit',
      ],
    },
    rubric: {
      functionName: 'sumEvens',
      tests: [
        { id: 't1', label: 'sumEvens([1, 2, 3, 4]) should return 6', call: 'sumEvens([1, 2, 3, 4])', expected: 6 },
        { id: 't2', label: 'sumEvens([]) should return 0', call: 'sumEvens([])', expected: 0 },
        { id: 't3', label: 'sumEvens([7, 9]) should return 0', call: 'sumEvens([7, 9])', expected: 0 },
        { id: 't4', label: 'sumEvens([10, -2, 5]) should return 8', call: 'sumEvens([10, -2, 5])', expected: 8 },
        { id: 't5', label: 'sumEvens([2, 2, 2]) should return 6', call: 'sumEvens([2, 2, 2])', expected: 6 },
      ],
    },
    hints: [
      'Compare the goal with the condition. Which numbers does the if-statement actually select?',
      'Two things are wrong: where the loop starts, and what the remainder check selects. Test with [1, 2, 3, 4] by hand.',
      'Arrays start at index 0, so the loop should not skip the first item. Even numbers leave a remainder of 0 when divided by 2.',
    ],
  },

  /* ---- Productivity: School Budget Challenge ---- */
  {
    slug: 'school-budget-challenge',
    academy: 'productivity',
    lesson: 'prod-spreadsheets',
    title: 'School Budget Challenge',
    brief: 'A student club has a budget for the term. Use formulas to work out the totals.',
    instructions: [
      'Look at the table. Items and amounts are in Rwandan francs (RWF).',
      'In the yellow cells, type formulas that start with =. Use cell references, not typed numbers.',
      'The Total, the Remaining money and the Average item cost must all update if an amount changes.',
      'Submit when all three cells are filled.',
    ],
    taskType: 'spreadsheet',
    skill: 'Spreadsheet Formulas',
    difficulty: 'Beginner',
    order: 1,
    passScore: 70,
    config: {
      columns: ['A', 'B'],
      rows: 9,
      cells: {
        A1: 'Item',
        B1: 'Amount (RWF)',
        A2: 'Exercise books',
        B2: 12000,
        A3: 'Club uniforms',
        B3: 25000,
        A4: 'Transport',
        B4: 18000,
        A5: 'Lunch',
        B5: 15000,
        A6: 'Total spent',
        A7: 'Term budget',
        B7: 100000,
        A8: 'Remaining',
        A9: 'Average item cost',
      },
      inputs: [
        { cell: 'B6', label: 'Total spent' },
        { cell: 'B8', label: 'Remaining' },
        { cell: 'B9', label: 'Average item cost' },
      ],
    },
    rubric: {
      answers: {
        B6: { value: 70000, requireFormula: true, hint: 'Add the four item amounts. A function can add a whole range at once.' },
        B8: { value: 30000, requireFormula: true, hint: 'Remaining = budget minus what was spent. You can reuse the cell you already calculated.' },
        B9: { value: 17500, requireFormula: true, hint: 'The average of the four item amounts only, not the total or the budget.' },
      },
    },
    hints: [
      'Every formula starts with =. Which function adds a range of cells?',
      'For the total, use the range B2:B5. For the remaining money, subtract the total cell from the budget cell.',
      'The average should only use the four items (B2:B5). Check that you are not including row 6 or row 7.',
    ],
  },

  /* ---- AI: Fact or Fiction? ---- */
  {
    slug: 'fact-or-fiction',
    academy: 'ai',
    lesson: 'ai-checking',
    title: 'Fact or Fiction?',
    brief: 'An AI assistant wrote five claims. Check each one against the sources and say whether it holds up.',
    instructions: [
      'Read the three sample sources. They are written for this exercise.',
      'For each AI claim choose a verdict: Supported, Contradicted or Unsupported.',
      'Then choose the source that proves your verdict. If no source mentions the claim, choose "None of the sources".',
      'Submit your checks to see how you did.',
    ],
    taskType: 'fact-check',
    skill: 'Evaluating AI-Generated Claims',
    difficulty: 'Beginner',
    order: 1,
    passScore: 70,
    config: {
      sources: [
        { id: 's1', title: 'Secondary School Technology Survey (sample)', excerpt: 'In 2023, 72 of 100 surveyed secondary schools had at least one computer lab. Of those 72 labs, 31 had a reliable internet connection.' },
        { id: 's2', title: 'Communications Bulletin (sample)', excerpt: 'Mobile phone subscriptions grew by 6% between 2021 and 2023.' },
        { id: 's3', title: 'Safe Mobile Money Guide (sample)', excerpt: 'Never share your PIN or one-time code with anyone, including people who say they work for your mobile money provider.' },
      ],
      claims: [
        { id: 'c1', text: 'In 2023, most of the surveyed secondary schools (72 out of 100) had at least one computer lab.' },
        { id: 'c2', text: 'Every computer lab in the survey had a reliable internet connection.' },
        { id: 'c3', text: 'Mobile phone subscriptions grew by 25% between 2021 and 2023.' },
        { id: 'c4', text: 'Mobile money agents may ask for your PIN to verify your account.' },
        { id: 'c5', text: 'Students who use computer labs score 20% higher in exams.' },
      ],
      verdicts: [
        { id: 'supported', label: 'Supported' },
        { id: 'contradicted', label: 'Contradicted' },
        { id: 'unsupported', label: 'Unsupported' },
      ],
    },
    rubric: {
      claims: {
        c1: { verdict: 'supported', source: 's1', explanation: 'Source 1 says 72 of 100 schools had a computer lab.' },
        c2: { verdict: 'contradicted', source: 's1', explanation: 'Source 1 says only 31 of the 72 labs had reliable internet.' },
        c3: { verdict: 'contradicted', source: 's2', explanation: 'Source 2 reports 6% growth, not 25%.' },
        c4: { verdict: 'contradicted', source: 's3', explanation: 'Source 3 says never to share your PIN, even with people claiming to be from the provider.' },
        c5: { verdict: 'unsupported', source: 'none', explanation: 'None of the sources talk about exam scores, so this claim cannot be verified from them.' },
      },
    },
    hints: [
      'Take one claim at a time. Find the number or the advice in a source, and compare it carefully.',
      'Watch for words like "every" and for numbers that are different from the source. One claim has no matching source at all.',
      'If a source gives a different number or opposite advice, the claim is contradicted. If no source covers it, it is unsupported.',
    ],
  },

  /* ---- Cyber: Spot the Phishing Message ---- */
  {
    slug: 'spot-the-phishing-message',
    academy: 'cyber',
    lesson: 'cyber-phishing',
    title: 'Spot the Phishing Message',
    brief: 'You received this email. Decide if it is safe, tap every suspicious part, and choose the right response.',
    instructions: [
      'Read the email carefully. Do not worry, nothing here is clickable.',
      'Tap each part of the email that looks suspicious. Tap again to remove a flag.',
      'Choose your verdict and what you would do next.',
      'Submit to see which red flags you found.',
    ],
    taskType: 'phishing',
    skill: 'Phishing Detection',
    difficulty: 'Beginner',
    order: 1,
    passScore: 70,
    config: {
      elements: [
        { id: 'from', label: 'Sender address', text: 'MoMo Security Team <support@momo-verify-rw.com>' },
        { id: 'subject', label: 'Subject line', text: 'URGENT!!! Your account will be BLOCKED in 24 hours' },
        { id: 'greeting', label: 'Greeting', text: 'Dear Customer,' },
        { id: 'link', label: 'Link', text: 'Click here to verify: http://momo-verify-rw.com/secure-login' },
        { id: 'ask', label: 'Request', text: 'Reply to this email with your PIN and National ID number to keep your account active.' },
        { id: 'footer', label: 'Footer', text: 'Thank you for being a valued customer.' },
        { id: 'date', label: 'Time received', text: 'Received: Monday, 14:02' },
      ],
      actions: [
        { id: 'click', label: 'Click the link to check my account' },
        { id: 'reply', label: 'Reply with the information they asked for' },
        { id: 'report', label: 'Do not click. Report it as phishing and delete it' },
        { id: 'ignore', label: 'Ignore it and leave it in my inbox' },
      ],
    },
    rubric: {
      verdict: 'phishing',
      suspicious: ['from', 'subject', 'greeting', 'link', 'ask'],
      action: 'report',
      explanations: {
        from: 'The domain is not the official one. Scammers use names that look similar.',
        subject: 'Panic and deadlines are used to stop you from thinking.',
        greeting: 'A general greeting suggests a mass message. Real providers use your name.',
        link: 'The web address is not the provider\'s official site, so it likely leads to a fake login page.',
        ask: 'No real provider asks for your PIN or ID number by email.',
      },
      distractorNotes: {
        footer: 'A polite closing line is normal and proves nothing.',
        date: 'The time an email arrives does not tell you if it is safe.',
      },
    },
    hints: [
      'Look at who it says it is from, then at what it wants you to do. Which parts try to rush you or collect secrets?',
      'Check the sender domain, the greeting, the link address and the request. Polite closing lines and timestamps are normal.',
      'Five parts are suspicious: sender, subject, greeting, link and the request for secrets. The safest response is to report it.',
    ],
  },
  {"hints":["Check which messages ask for a PIN or SMS code.","Messages 1 and 4 are safe school updates.","Mark 2 and 3 as Phishing, 1 and 4 as Safe."],"title":"Student Group Chat Triage","lesson":"comms-safety","config":{"messages":[{"subject":"Physics Lab","from":"Class Rep Jean","body":"Group B meets in Lab 2 tomorrow at 10:00 AM.","isPhishing":false,"id":"m1"},{"subject":"Free 50GB Student Data!","from":"Unknown","body":"Click http://rw-free-gb.xyz and enter your MoMo PIN!","isPhishing":true,"id":"m2"},{"subject":"Verify WhatsApp","from":"Fake Admin","body":"Reply with your 6-digit SMS code now.","isPhishing":true,"id":"m3"},{"subject":"Debate Notes","from":"Science Club","body":"Uploaded the summary PDF to our class folder.","isPhishing":false,"id":"m4"}]},"academy":"comms","passScore":80,"skill":"Digital Communication Safety","brief":"Separate safe school updates from scams in a study group.","order":5,"difficulty":"Beginner","slug":"audit-group-chat","rubric":{"messages":[{"label":"Message 1 is a normal schedule","isPhishing":false,"id":"m1","keywords":["lab","schedule","normal"]},{"label":"Message 2 asks for a MoMo PIN","isPhishing":true,"id":"m2","keywords":["pin","link","free"]},{"label":"Message 3 steals an SMS code","isPhishing":true,"id":"m3","keywords":["code","sms","6-digit"]},{"label":"Message 4 is a safe update","isPhishing":false,"id":"m4","keywords":["notes","folder","safe"]}]},"taskType":"phishing","instructions":["Inspect sender and link in each message.","Mark scams as Phishing and school posts as Safe.","Explain your reason."]},
  {"hints":["Start formulas with =.","Use range B2:B5.","Use =SUM(B2:B5), =AVERAGE(B2:B5), =MAX(B2:B5)."],"title":"District Rainfall Data Summary","lesson":"data-cleaning","config":{"editable":["B6","B7","B8"],"rows":[["Jan",95],["Feb",110],["Mar",165],["Apr",190],["Total",""],["Average",""],["Peak",""]],"columns":["Month","Rainfall (mm)"]},"academy":"data","passScore":80,"skill":"Data Analysis & Formulas","brief":"Calculate total, average, and peak rainfall in Musanze using formulas.","order":6,"difficulty":"Intermediate","slug":"rainfall-summary","rubric":{"cells":[{"expected":560,"cell":"B6","requireFormula":true,"label":"Total (=SUM(B2:B5))"},{"expected":140,"cell":"B7","requireFormula":true,"label":"Average (=AVERAGE(B2:B5))"},{"expected":190,"cell":"B8","requireFormula":true,"label":"Peak (=MAX(B2:B5))"}]},"taskType":"spreadsheet","instructions":["Enter =SUM(B2:B5) in B6.","Enter =AVERAGE(B2:B5) in B7.","Enter =MAX(B2:B5) in B8."]},
  {"hints":["Use code.trim() on line 4.","Use && instead of || on line 5.","const clean = code.trim(); return clean.startsWith(\"DF-\") && clean.length >= 8;"],"title":"Fix the Registration Validator","lesson":"web-validation","config":{"starterCode":"function isValidBadge(code) {\n  if (typeof code !== 'string') return false;\n  const clean = code;\n  return clean.startsWith('DF-') || clean.length >= 8;\n}\n","language":"javascript","functionName":"isValidBadge"},"academy":"web","passScore":80,"skill":"Web Input Validation","brief":"Fix two bugs so isValidBadge checks trimmed codes starting with DF- and length >= 8.","order":7,"difficulty":"Intermediate","slug":"badge-validator","rubric":{"tests":[{"label":"Accepts DF-10249","args":["DF-10249"],"id":"t1","expected":true},{"label":"Trims spaces","args":["  DF-90812  "],"id":"t2","expected":true},{"label":"Rejects XX-10249","args":["XX-10249"],"id":"t3","expected":false},{"label":"Rejects DF-12","args":["DF-12"],"id":"t4","expected":false}],"functionName":"isValidBadge"},"taskType":"code-fix","instructions":["Trim spaces on line 4.","Change || to && on line 5.","Submit to run tests."]},
  {"hints":["Read the last sentence of the Audit.","3 diagrams have empty alt attributes.","Claim 1 Supported, Claim 2 Supported, Claim 3 Contradicted."],"title":"Poster & UI Accessibility Review","lesson":"design-a11y","config":{"sources":[{"title":"Accessibility Audit","id":"s1","text":"Contrast passed at 12.4:1. Status badges show Passed/Needs work text. However, 3 diagrams have empty alt attributes."}],"passage":"Notes: (1) High contrast passed. (2) Status uses text and colour. (3) All diagrams have alt text.","claims":[{"id":"c1","text":"Primary buttons meet high-contrast standards."},{"id":"c2","text":"Status feedback uses text labels."},{"id":"c3","text":"All diagrams contain descriptive alt text."}]},"academy":"design","passScore":80,"skill":"Accessible Visual Design","brief":"Verify design notes against the accessibility inspection report.","order":8,"difficulty":"Intermediate","slug":"design-audit","rubric":{"claims":[{"label":"Claim 1 supported","verdict":"supported","id":"c1","keywords":["contrast","12.4","passed"]},{"label":"Claim 2 supported","verdict":"supported","id":"c2","keywords":["text","passed"]},{"label":"Claim 3 contradicted (3 empty alt tags)","verdict":"contradicted","id":"c3","keywords":["empty","alt","3"]}]},"taskType":"fact-check","instructions":["Compare each claim to the Audit.","Mark Supported or Contradicted.","Explain with evidence."]},
  {"hints":["Use =SUM(B2:B4) in B5.","Use =SUM(C2:C4) in C5.","Use =B5-C5 in D5."],"title":"Student Startup Profit Model","lesson":"biz-margins","config":{"editable":["B5","C5","D5"],"rows":[["Market",120000,75000,45000],["Co-op",180000,110000,70000],["Online",90000,55000,35000],["Total","","",""]],"columns":["Channel","Revenue","Expenses","Net"]},"academy":"business","passScore":80,"skill":"Startup Financial Modelling","brief":"Compute total revenue, expenses, and net profit using formulas.","order":9,"difficulty":"Advanced","slug":"startup-profit","rubric":{"cells":[{"expected":390000,"cell":"B5","requireFormula":true,"label":"Revenue (=SUM(B2:B4))"},{"expected":240000,"cell":"C5","requireFormula":true,"label":"Expenses (=SUM(C2:C4))"},{"expected":150000,"cell":"D5","requireFormula":true,"label":"Net (=B5-C5)"}]},"taskType":"spreadsheet","instructions":["Enter =SUM(B2:B4) in B5.","Enter =SUM(C2:C4) in C5.","Enter =B5-C5 in D5."]},
  {"hints":["Check CLIENT_ORIGIN in the Audit.","CLIENT_ORIGIN is wildcard *.","Claim 1 Supported, Claim 2 Contradicted, Claim 3 Supported."],"title":"Production Release Security Audit","lesson":"cloud-deploy","config":{"sources":[{"title":"Server Config Audit","id":"s1","text":".gitignore excludes .env. CLIENT_ORIGIN is set to wildcard *. CI shows 29/29 checks passed."}],"passage":"Notes: (1) DB secrets excluded from Git. (2) CORS locked to Vercel. (3) Unit tests passed.","claims":[{"id":"c1","text":"Database credentials are ignored by Git."},{"id":"c2","text":"CORS is restricted strictly to Vercel."},{"id":"c3","text":"All automated unit tests passed."}]},"academy":"cloud","passScore":80,"skill":"Cloud Deployment & Release QA","brief":"Audit deployment claims against the server config log.","order":10,"difficulty":"Advanced","slug":"release-audit","rubric":{"claims":[{"label":"Claim 1 supported","verdict":"supported","id":"c1","keywords":["env","gitignore","excluded"]},{"label":"Claim 2 contradicted (CLIENT_ORIGIN is *)","verdict":"contradicted","id":"c2","keywords":["*","wildcard","client_origin"]},{"label":"Claim 3 supported","verdict":"supported","id":"c3","keywords":["29","passed","ci"]}]},"taskType":"fact-check","instructions":["Compare claims to Server Config Audit.","Mark Supported or Contradicted.","Cite the exact setting."]},
];
