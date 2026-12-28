export const SUBJECT_PACKS = [
  {
    id: 'commerce-accounting',
    name: 'Commerce & Accounting',
    description: 'Core accounting principles, double-entry, depreciation, and ratio analysis.',
    topics: [
      {
        id: 'acc-equation',
        subject: 'Commerce & Accounting',
        title: 'Accounting Equation & Double-Entry',
        summary:
          'Every business transaction affects at least two accounts so that Assets always equal Liabilities plus Owner’s Equity. Think of it like a balanced weighing scale: whatever you add to one side must be balanced on the other.',
        keyTerms: [
          { term: 'Assets', definition: 'Resources owned by a business that provide future economic value (e.g., Cash, Inventory, Equipment).' },
          { term: 'Liabilities', definition: 'Debts or obligations owed to outsiders (e.g., Accounts Payable, Bank Loans).' },
          { term: 'Owner’s Equity', definition: 'The owner’s residual claim on assets after deducting liabilities.' },
          { term: 'Double-Entry', definition: 'Every transaction has equal debits and credits.' },
        ],
        formulas: [
          'Assets = Liabilities + Owner’s Equity',
          'Net Income = Revenue - Expenses',
          'Ending Equity = Beginning Equity + Net Income - Drawings',
        ],
        workedExample: {
          problem: 'A business buys equipment for ₹50,000, paying ₹20,000 in cash and ₹30,000 on credit. How does the accounting equation change?',
          steps: [
            'Equipment (Asset) increases by +₹50,000.',
            'Cash (Asset) decreases by -₹20,000. Net change in Assets = +₹30,000.',
            'Accounts Payable (Liability) increases by +₹30,000.',
            'Both sides of Assets = Liabilities + Equity increase by +₹30,000, keeping it balanced.',
          ],
        },
        understandingCheck: {
          question: 'If a business pays ₹10,000 cash to settle an existing supplier bill (Accounts Payable), what happens?',
          options: [
            'Assets decrease by ₹10,000 and Liabilities decrease by ₹10,000',
            'Assets increase by ₹10,000 and Equity decreases by ₹10,000',
            'Liabilities increase by ₹10,000 and Equity increases by ₹10,000',
            'No change to any account',
          ],
          correctIndex: 0,
          explanation: 'Cash (Asset) goes down by ₹10,000, and Accounts Payable (Liability) also goes down by ₹10,000.',
        },
        drills: {
          easy: {
            prompt: 'If Assets = ₹1,20,000 and Liabilities = ₹45,000, calculate Owner’s Equity (enter the number).',
            answer: '75000',
            keywords: ['75000', '75,000'],
            hint: 'Use Equity = Assets - Liabilities.',
            solutionSteps: [
              'Start with: Assets = Liabilities + Equity',
              'Rearrange: Equity = 1,20,000 - 45,000',
              'Equity = ₹75,000.',
            ],
          },
          medium: {
            prompt: 'A company starts with ₹80,000 Equity, earns ₹25,000 Revenue, incurs ₹10,000 Expenses, and the owner withdraws ₹5,000. What is Ending Equity?',
            answer: '90000',
            keywords: ['90000', '90,000'],
            hint: 'Net Income = Revenue - Expenses. Then add Net Income and subtract Drawings.',
            solutionSteps: [
              'Net Income = 25,000 - 10,000 = ₹15,000',
              'Ending Equity = 80,000 + 15,000 - 5,000 = ₹90,000.',
            ],
          },
          hard: {
            prompt: 'Total Assets increased by ₹40,000 during the year, while Total Liabilities decreased by ₹15,000. By how much did Owner’s Equity change?',
            answer: '55000',
            keywords: ['55000', '55,000', '+55000'],
            hint: 'ΔAssets = ΔLiabilities + ΔEquity -> +40,000 = -15,000 + ΔEquity.',
            solutionSteps: [
              'ΔAssets = ΔLiabilities + ΔEquity',
              '+40,000 = -15,000 + ΔEquity',
              'ΔEquity = 40,000 + 15,000 = +₹55,000.',
            ],
          },
          veryHardTheory: {
            prompt: 'Very Hard Theory Challenge: Explain why "Revenue" is credited and "Expenses" are debited under the modern rules of accounting, linking it to Owner’s Equity.',
            keywords: ['equity', 'credit', 'debit', 'increase', 'decrease'],
            modelAnswer: 'Owner’s Equity has a normal credit balance. Revenue increases Owner’s Equity, so Revenue is credited. Expenses decrease Owner’s Equity, so Expenses are debited.',
            solutionSteps: [
              '1. Equity increases on the Credit side and decreases on the Debit side.',
              '2. Revenue increases profit, which increases Equity -> Credit Revenue.',
              '3. Expenses reduce profit, which reduces Equity -> Debit Expenses.',
            ],
          },
        },
      },
      {
        id: 'acc-depreciation',
        subject: 'Commerce & Accounting',
        title: 'Depreciation Methods (SLM & WDV)',
        summary:
          'Depreciation allocates the cost of a tangible asset over its useful life. Straight-Line Method (SLM) charges a fixed amount every year, while Written-Down Value (WDV) charges a fixed percentage on the remaining book value.',
        keyTerms: [
          { term: 'Straight-Line Method (SLM)', definition: 'Equal depreciation expense each year over the asset’s useful life.' },
          { term: 'Written-Down Value (WDV)', definition: 'Depreciation calculated as a fixed % on the reducing balance each year.' },
          { term: 'Salvage Value', definition: 'Estimated resale/scrap value of an asset at the end of its useful life.' },
        ],
        formulas: [
          'SLM Annual Depreciation = (Cost - Salvage Value) / Useful Life',
          'WDV Depreciation = Book Value at Start of Year × Rate%',
        ],
        workedExample: {
          problem: 'A machine costs ₹1,00,000 with a salvage value of ₹10,000 and a useful life of 5 years. Find annual depreciation under SLM.',
          steps: [
            'Depreciable Base = 1,00,000 - 10,000 = ₹90,000',
            'Annual Depreciation = 90,000 / 5 = ₹18,000 per year.',
          ],
        },
        understandingCheck: {
          question: 'Which depreciation method results in higher depreciation in the earlier years and lower in later years?',
          options: ['Written-Down Value (WDV)', 'Straight-Line Method (SLM)', 'Both are identical', 'Neither'],
          correctIndex: 0,
          explanation: 'WDV applies a fixed percentage to a larger book value in early years, so depreciation is higher initially.',
        },
        drills: {
          easy: {
            prompt: 'An asset costs ₹60,000, has ₹10,000 salvage value, and a 5-year life. What is the annual SLM depreciation?',
            answer: '10000',
            keywords: ['10000', '10,000'],
            hint: '(Cost - Salvage) / Useful Life.',
            solutionSteps: ['(60,000 - 10,000) / 5 = 50,000 / 5 = ₹10,000.'],
          },
          medium: {
            prompt: 'A vehicle costs ₹2,00,000. Using WDV at 20% per annum, what is the depreciation in Year 2?',
            answer: '32000',
            keywords: ['32000', '32,000'],
            hint: 'Find Year 1 depreciation, subtract it to get Year 2 opening book value, then take 20%.',
            solutionSteps: [
              'Year 1 Dep = 20% of 2,00,000 = ₹40,000',
              'Year 2 Opening Value = 2,00,000 - 40,000 = ₹1,60,000',
              'Year 2 Dep = 20% of 1,60,000 = ₹32,000.',
            ],
          },
          hard: {
            prompt: 'An asset bought for ₹1,50,000 has accumulated SLM depreciation of ₹45,000 after 3 years. If its useful life is 8 years, what was its estimated salvage value?',
            answer: '30000',
            keywords: ['30000', '30,000'],
            hint: 'Annual dep = 45,000 / 3 = 15,000. Total 8-year dep = 15,000 × 8.',
            solutionSteps: [
              'Annual Dep = 45,000 / 3 = ₹15,000',
              'Total Depreciable Amount = 15,000 × 8 = ₹1,20,000',
              'Salvage Value = 1,50,000 - 1,20,000 = ₹30,000.',
            ],
          },
          veryHardTheory: {
            prompt: 'Very Hard Theory Challenge: Why does the Matching Principle require charging depreciation rather than expensing the entire machine cost in Year 1?',
            keywords: ['matching', 'revenue', 'useful life', 'expense', 'period'],
            modelAnswer: 'The Matching Principle states that expenses should be recognized in the same period as the revenues they help generate. Since a machine generates revenue over multiple years, its cost must be spread across its useful life.',
            solutionSteps: [
              '1. Capital expenditure benefits multiple accounting periods.',
              '2. Expensing it all in Year 1 would understate Year 1 profit and overstate future profits.',
              '3. Depreciation matches asset cost with the revenue earned each year.',
            ],
          },
        },
      },
    ],
  },
  {
    id: 'statistics',
    name: 'Statistics',
    description: 'Central tendency, dispersion, variance, and probability fundamentals.',
    topics: [
      {
        id: 'stat-central',
        subject: 'Statistics',
        title: 'Mean, Median & Mode',
        summary:
          'Measures of central tendency summarize a dataset with a single representative value. Mean is the arithmetic average, Median is the middle value when sorted, and Mode is the most frequent value.',
        keyTerms: [
          { term: 'Mean', definition: 'Sum of all observations divided by the number of observations.' },
          { term: 'Median', definition: 'The middle value in an ordered dataset; robust against outliers.' },
          { term: 'Mode', definition: 'The value that appears most frequently in a dataset.' },
        ],
        formulas: [
          'Mean (x̄) = Σx / n',
          'Median Position (odd n) = (n + 1) / 2',
          'Empirical Relation: Mode ≈ 3(Median) - 2(Mean)',
        ],
        workedExample: {
          problem: 'Find the Mean and Median of: 4, 8, 6, 10, 2.',
          steps: [
            'Mean = (4 + 8 + 6 + 10 + 2) / 5 = 30 / 5 = 6.',
            'Sort data: 2, 4, 6, 8, 10.',
            'Middle value (3rd position) = 6, so Median = 6.',
          ],
        },
        understandingCheck: {
          question: 'Which measure of central tendency is LEAST affected by extreme outliers (e.g., one billionaire in a room of students)?',
          options: ['Median', 'Mean', 'Range', 'Variance'],
          correctIndex: 0,
          explanation: 'The Median depends only on the middle position, not the magnitude of extreme values.',
        },
        drills: {
          easy: {
            prompt: 'Find the Mean of: 10, 20, 30, 40, 50.',
            answer: '30',
            keywords: ['30'],
            hint: 'Sum the 5 numbers and divide by 5.',
            solutionSteps: ['(10 + 20 + 30 + 40 + 50) / 5 = 150 / 5 = 30.'],
          },
          medium: {
            prompt: 'Find the Median of: 12, 5, 8, 20, 15, 10.',
            answer: '11',
            keywords: ['11'],
            hint: 'Sort the 6 numbers and average the 3rd and 4th values.',
            solutionSteps: [
              'Sorted: 5, 8, 10, 12, 15, 20',
              'Middle two: 10 and 12 -> (10 + 12) / 2 = 11.',
            ],
          },
          hard: {
            prompt: 'The Mean of 4 numbers is 15. A 5th number is added and the new Mean becomes 18. What is the 5th number?',
            answer: '30',
            keywords: ['30'],
            hint: 'Total of 4 numbers = 4 × 15. Total of 5 numbers = 5 × 18.',
            solutionSteps: [
              'Sum of 4 numbers = 4 × 15 = 60',
              'Sum of 5 numbers = 5 × 18 = 90',
              '5th number = 90 - 60 = 30.',
            ],
          },
          veryHardTheory: {
            prompt: 'Very Hard Theory Challenge: In a positively skewed distribution, what is the order of Mean, Median, and Mode, and why?',
            keywords: ['mean', 'median', 'mode', 'tail', 'right'],
            modelAnswer: 'In a positively skewed distribution, Mean > Median > Mode because the long right tail of high values pulls the Mean upward more than the Median.',
            solutionSteps: [
              '1. Mode is at the peak (lowest of the three).',
              '2. Median is pulled slightly right.',
              '3. Mean is pulled furthest right by extreme high values.',
            ],
          },
        },
      },
    ],
  },
  {
    id: 'economics',
    name: 'Economics',
    description: 'Demand & supply, elasticity, and macroeconomic indicators.',
    topics: [
      {
        id: 'econ-elasticity',
        subject: 'Economics',
        title: 'Price Elasticity of Demand (PED)',
        summary:
          'Price Elasticity of Demand measures how sensitive the quantity demanded of a good is to a change in its price. Essential goods like medicine are inelastic, while luxury goods are elastic.',
        keyTerms: [
          { term: 'Elastic Demand (|PED| > 1)', definition: 'Quantity demanded changes by a larger percentage than price.' },
          { term: 'Inelastic Demand (|PED| < 1)', definition: 'Quantity demanded changes by a smaller percentage than price.' },
          { term: 'Unitary Elastic (|PED| = 1)', definition: 'Percentage change in quantity equals percentage change in price.' },
        ],
        formulas: [
          'PED = (% Change in Quantity Demanded) / (% Change in Price)',
          '% Change = ((New - Old) / Old) × 100',
        ],
        workedExample: {
          problem: 'If price rises by 10% and quantity demanded falls by 20%, calculate PED.',
          steps: [
            'PED = (-20%) / (+10%) = -2.0',
            'Absolute value |PED| = 2.0 (> 1), so demand is Elastic.',
          ],
        },
        understandingCheck: {
          question: 'If a product has |PED| = 0.4, what happens to total revenue when the seller raises the price?',
          options: ['Total revenue increases', 'Total revenue decreases', 'Total revenue stays zero', 'Cannot be determined'],
          correctIndex: 0,
          explanation: 'Because demand is inelastic (0.4 < 1), quantity drops less than the price increase, so total revenue rises.',
        },
        drills: {
          easy: {
            prompt: 'Price increases by 20% and quantity demanded falls by 10%. What is |PED|?',
            answer: '0.5',
            keywords: ['0.5', '.5'],
            hint: 'Divide 10% by 20%.',
            solutionSteps: ['|PED| = 10% / 20% = 0.5 (Inelastic).'],
          },
          medium: {
            prompt: 'Price drops from ₹100 to ₹80, and quantity demanded rises from 50 to 70 units. Calculate |PED|.',
            answer: '2',
            keywords: ['2', '2.0'],
            hint: '%ΔQ = (20/50)×100 = 40%. %ΔP = (-20/100)×100 = -20%.',
            solutionSteps: [
              '%ΔQ = (70 - 50) / 50 = +40%',
              '%ΔP = (80 - 100) / 100 = -20%',
              '|PED| = 40% / 20% = 2.0.',
            ],
          },
          hard: {
            prompt: 'A product has |PED| = 1.5. If the firm cuts price by 12%, by what percentage will quantity demanded increase?',
            answer: '18',
            keywords: ['18', '18%'],
            hint: '%ΔQ = |PED| × %ΔP.',
            solutionSteps: ['%ΔQ = 1.5 × 12% = 18%.'],
          },
          veryHardTheory: {
            prompt: 'Very Hard Theory Challenge: Explain three determinants that make a good’s demand more price-inelastic.',
            keywords: ['substitutes', 'necessity', 'income', 'time'],
            modelAnswer: '1) Few close substitutes (e.g., insulin), 2) Necessity rather than luxury, 3) Small share of consumer income, and 4) Short time horizon.',
            solutionSteps: [
              '1. Availability of substitutes: fewer substitutes = more inelastic.',
              '2. Necessity vs. Luxury: necessities are inelastic.',
              '3. Time horizon: shorter time = less ability to adjust = more inelastic.',
            ],
          },
        },
      },
    ],
  },
  {
    id: 'general-study',
    name: 'General Study',
    description: 'Evidence-based learning science: Spaced Repetition, Active Recall, and Feynman Technique.',
    topics: [
      {
        id: 'gen-feynman',
        subject: 'General Study',
        title: 'Feynman Technique & Active Recall',
        summary:
          'The Feynman Technique forces deep understanding by explaining a concept in plain, simple language as if teaching a fresher. Combined with Active Recall (testing yourself without notes), it builds durable long-term memory.',
        keyTerms: [
          { term: 'Active Recall', definition: 'Retrieving information from memory rather than passively re-reading.' },
          { term: 'Feynman Technique', definition: 'Explain simply -> Identify gaps -> Review -> Simplify further.' },
          { term: 'Spaced Repetition', definition: 'Reviewing material at increasing intervals to beat the forgetting curve.' },
        ],
        formulas: [
          'Cycle: Study -> Teach Simply -> Spot Gaps -> Drill Weak Areas',
        ],
        workedExample: {
          problem: 'How do you apply the Feynman Technique to "Inflation"?',
          steps: [
            '1. Write "Inflation" at the top of a blank page.',
            '2. Explain it simply: "Inflation means prices go up over time, so ₹100 buys less today than last year."',
            '3. Spot gaps: "Why does it happen?" -> Review demand-pull vs. cost-push.',
            '4. Simplify with an everyday analogy.',
          ],
        },
        understandingCheck: {
          question: 'Which study habit produces the highest long-term retention?',
          options: [
            'Self-testing with active recall + spaced repetition',
            'Highlighting the textbook 3 times',
            'Re-reading notes the night before the exam',
            'Copying slides word-for-word',
          ],
          correctIndex: 0,
          explanation: 'Active retrieval strengthens neural pathways far more than passive re-reading.',
        },
        drills: {
          easy: {
            prompt: 'What is the first step of the Feynman Technique after choosing a concept? (Type: explain / highlight / memorize)',
            answer: 'explain',
            keywords: ['explain', 'teach'],
            hint: 'You pretend you are teaching a beginner.',
            solutionSteps: ['Explain the concept in plain, simple language as if teaching a fresher.'],
          },
          medium: {
            prompt: 'If you review a topic on Day 1, Day 3, Day 7, and Day 21, which learning principle are you using?',
            answer: 'spaced repetition',
            keywords: ['spaced', 'repetition', 'spacing'],
            hint: 'Increasing intervals over time.',
            solutionSteps: ['Spaced Repetition (exploiting the psychological spacing effect).'],
          },
          hard: {
            prompt: 'Why does passive re-reading create an "illusion of competence"?',
            answer: 'familiarity',
            keywords: ['familiar', 'recognition', 'recall', 'passive'],
            hint: 'Recognizing text on a page feels like knowing it, even if you cannot recall it.',
            solutionSteps: ['Recognition is easier than recall; seeing familiar words tricks your brain into thinking you can retrieve them in an exam.'],
          },
          veryHardTheory: {
            prompt: 'Very Hard Theory Challenge: Design a 3-step weekly study loop combining Active Recall, Feynman Technique, and Weak-Topic Tagging.',
            keywords: ['recall', 'feynman', 'weak', 'review'],
            modelAnswer: '1) Learn & explain each topic simply (Feynman), 2) Test yourself without notes (Active Recall), 3) Tag missed concepts as Weak Topics and drill them at spaced intervals.',
            solutionSteps: [
              '1. Concept Guide: Break down & explain simply.',
              '2. Practice Drills: Test one problem at a time.',
              '3. Memory Bank: Tag mistakes as Weak Topics and re-test.',
            ],
          },
        },
      },
    ],
  },
];

export const ALL_BUILT_IN_TOPICS = SUBJECT_PACKS.flatMap((pack) => pack.topics);
