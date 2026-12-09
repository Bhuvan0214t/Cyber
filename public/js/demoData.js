(function () {
  window.LearnMate = window.LearnMate || {};

  function isoDaysFromToday(offsetDays) {
    var d = new Date();
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().slice(0, 10);
  }

  var INITIAL_SUBJECTS = [
    {
      id: 'c-prog',
      name: 'C Programming',
      color: '#8b5cf6',
      topics: ['Loops in C', 'Arrays in C', 'Pointers & Memory', 'Functions & Recursion']
    },
    {
      id: 'math',
      name: 'Mathematics',
      color: '#38bdf8',
      topics: ['Matrices', 'Eigenvalues', 'Differential Equations', 'Vector Calculus']
    },
    {
      id: 'physics',
      name: 'Physics',
      color: '#f472b6',
      topics: ['Laws of Motion', 'Wave Optics', 'Quantum Tunneling', 'Thermodynamics']
    },
    {
      id: 'beee',
      name: 'Basic Electrical and Electronics Engineering',
      color: '#34d399',
      topics: ["Ohm's Law", 'Mesh Analysis', 'Nodal Analysis', 'PN Junction Diodes']
    }
  ];

  var INITIAL_QUIZ_RESULTS = [
    {
      id: 'q-101',
      subject: 'C Programming',
      topic: 'Loops in C',
      difficulty: 'Intermediate',
      quizType: 'MCQ',
      totalQuestions: 5,
      correctAnswers: 4,
      scorePercent: 80,
      date: isoDaysFromToday(-5),
      durationSec: 165
    },
    {
      id: 'q-102',
      subject: 'Mathematics',
      topic: 'Matrices',
      difficulty: 'Beginner',
      quizType: 'MCQ',
      totalQuestions: 5,
      correctAnswers: 5,
      scorePercent: 100,
      date: isoDaysFromToday(-4),
      durationSec: 140
    },
    {
      id: 'q-103',
      subject: 'Basic Electrical and Electronics Engineering',
      topic: 'Mesh Analysis',
      difficulty: 'Intermediate',
      quizType: 'MCQ',
      totalQuestions: 5,
      correctAnswers: 3,
      scorePercent: 60,
      date: isoDaysFromToday(-3),
      durationSec: 210
    },
    {
      id: 'q-104',
      subject: 'Mathematics',
      topic: 'Eigenvalues',
      difficulty: 'Intermediate',
      quizType: 'MCQ',
      totalQuestions: 5,
      correctAnswers: 2,
      scorePercent: 40,
      date: isoDaysFromToday(-2),
      durationSec: 230
    },
    {
      id: 'q-105',
      subject: 'Basic Electrical and Electronics Engineering',
      topic: "Ohm's Law",
      difficulty: 'Beginner',
      quizType: 'MCQ',
      totalQuestions: 5,
      correctAnswers: 4,
      scorePercent: 80,
      date: isoDaysFromToday(-1),
      durationSec: 125
    },
    {
      id: 'q-106',
      subject: 'C Programming',
      topic: 'Arrays in C',
      difficulty: 'Intermediate',
      quizType: 'MCQ',
      totalQuestions: 5,
      correctAnswers: 3,
      scorePercent: 60,
      date: isoDaysFromToday(0),
      durationSec: 185
    }
  ];

  var INITIAL_TASKS = [
    {
      id: 't-1',
      subject: 'C Programming',
      topic: 'Arrays in C',
      title: 'Practice 2D matrix traversal in C',
      dueDate: isoDaysFromToday(0),
      status: 'In Progress',
      priority: 'High',
      estimatedMinutes: 45
    },
    {
      id: 't-2',
      subject: 'Mathematics',
      topic: 'Eigenvalues',
      title: 'Solve characteristic equation det(A - λI) = 0 problems',
      dueDate: isoDaysFromToday(0),
      status: 'Not Started',
      priority: 'High',
      estimatedMinutes: 50
    },
    {
      id: 't-3',
      subject: 'Basic Electrical and Electronics Engineering',
      topic: "Ohm's Law",
      title: 'Review series-parallel resistor reduction sheet',
      dueDate: isoDaysFromToday(0),
      status: 'Completed',
      priority: 'Medium',
      estimatedMinutes: 30
    },
    {
      id: 't-4',
      subject: 'Basic Electrical and Electronics Engineering',
      topic: 'Mesh Analysis',
      title: 'Re-work 3 supermesh circuit equations',
      dueDate: isoDaysFromToday(1),
      status: 'Not Started',
      priority: 'High',
      estimatedMinutes: 40
    },
    {
      id: 't-5',
      subject: 'Physics',
      topic: 'Wave Optics',
      title: 'Summarize Young double-slit interference fringe width',
      dueDate: isoDaysFromToday(2),
      status: 'Not Started',
      priority: 'Medium',
      estimatedMinutes: 35
    },
    {
      id: 't-6',
      subject: 'C Programming',
      topic: 'Pointers & Memory',
      title: 'Trace pointer swap function in C',
      dueDate: isoDaysFromToday(-1),
      status: 'Not Started',
      priority: 'High',
      estimatedMinutes: 45
    }
  ];

  var INITIAL_MATERIALS = [
    {
      id: 'mat-1',
      fileName: 'C_Loops_and_Arrays_Notes.txt',
      fileType: 'TXT',
      fileSize: 2140,
      uploadedAt: isoDaysFromToday(-2),
      subject: 'C Programming',
      extractedText: [
        'C Programming Unit 2: Control Loops and Contiguous Arrays',
        '',
        '1. Loops in C:',
        'A loop executes a block of statements repeatedly until a termination condition evaluates to false (0).',
        '- for loop: Ideal when the iteration count is known beforehand. Syntax: for(initialization; condition; update).',
        '- while loop: Entry-controlled loop checked before the body executes. If the condition is initially false, the body runs zero times.',
        '- do-while loop: Exit-controlled loop that executes the loop body at least once before evaluating the condition.',
        'Control statements: break terminates the enclosing loop immediately, whereas continue skips the remaining statements in the current iteration and jumps to the next iteration check.',
        '',
        '2. Arrays in C:',
        'An array is a fixed-size, homogeneous collection of elements stored in contiguous memory locations.',
        'Array indexing in C starts at 0 and ends at N - 1 for an array of size N. Accessing index N or higher causes undefined behavior (buffer overflow).',
        'Because elements are contiguous, the address of arr[i] is computed in O(1) time as base_address + i * sizeof(element).',
        'When passed to a function, an array decays into a pointer to its first element (&arr[0]).'
      ].join('\n'),
      analysis: {
        mode: 'demo',
        summary: 'These notes cover C iteration constructs (for, while, do-while, break, continue) and 1D arrays stored in contiguous memory with zero-based indexing and O(1) address arithmetic.',
        importantPoints: [
          'for loops suit known iteration counts; while is entry-controlled (0+ runs); do-while is exit-controlled (at least 1 run).',
          'break exits the loop immediately, while continue skips to the next iteration.',
          'Arrays store same-type elements in contiguous memory, enabling O(1) random access.',
          'Valid indices for size N are 0 to N - 1; out-of-bounds access causes undefined behavior.',
          'Passing an array to a function passes a pointer to its first element (array decay).'
        ],
        definitions: [
          { term: 'Entry-Controlled Loop', definition: 'A loop (for or while) that tests its condition before running the loop body.' },
          { term: 'Exit-Controlled Loop', definition: 'A loop (do-while) that executes the body once before checking the condition.' },
          { term: 'Array Decay', definition: 'Automatic conversion of an array name into a pointer to its first element when passed to a function.' },
          { term: 'Contiguous Memory', definition: 'Adjacent memory addresses allocated back-to-back without gaps.' }
        ]
      },
      qaHistory: []
    },
    {
      id: 'mat-2',
      fileName: 'BEEE_Ohms_Law_and_Mesh_Analysis.txt',
      fileType: 'TXT',
      fileSize: 1980,
      uploadedAt: isoDaysFromToday(-1),
      subject: 'Basic Electrical and Electronics Engineering',
      extractedText: [
        'BEEE Module 1: DC Circuit Fundamentals',
        '',
        "Ohm's Law:",
        "At constant temperature and physical conditions, the electric current I flowing through a metallic conductor is directly proportional to the potential difference V across its ends: V = I * R, where R is resistance in Ohms.",
        'Electrical power dissipated in a resistor is P = V * I = I^2 * R = V^2 / R.',
        'Non-ohmic devices such as PN junction diodes and thermistors do not obey a linear V-I relationship.',
        '',
        'Mesh Analysis:',
        'A mesh is a closed loop in a planar circuit that contains no other loops inside it.',
        "Mesh analysis applies Kirchhoff's Voltage Law (KVL) around each independent mesh to solve for unknown mesh currents.",
        'If a current source is shared between two adjacent meshes, those meshes are combined into a supermesh, and a constraint equation relating the two mesh currents is written.'
      ].join('\n'),
      analysis: null,
      qaHistory: []
    }
  ];

  var INITIAL_FLASHCARDS = [
    {
      id: 'fc-1',
      subject: 'C Programming',
      topic: 'Loops in C',
      question: 'What is the key difference between a `while` loop and a `do-while` loop in C?',
      answer: '`while` is entry-controlled (checks condition first, so body may run 0 times). `do-while` is exit-controlled (runs body at least once before checking the condition).',
      difficulty: 'Easy'
    },
    {
      id: 'fc-2',
      subject: 'C Programming',
      topic: 'Pointers & Memory',
      question: 'What do the `&` and `*` operators do with pointers in C?',
      answer: '`&` (address-of) returns the memory address of a variable. `*` (dereference) accesses or modifies the value stored at a pointer address.',
      difficulty: 'Medium'
    },
    {
      id: 'fc-3',
      subject: 'Mathematics',
      topic: 'Eigenvalues',
      question: 'What is the characteristic equation used to find eigenvalues of a square matrix A?',
      answer: 'det(A - λI) = 0, where λ represents the eigenvalues and I is the identity matrix of the same order as A.',
      difficulty: 'Medium'
    },
    {
      id: 'fc-4',
      subject: 'Mathematics',
      topic: 'Matrices',
      question: 'When is a square matrix A invertible (non-singular)?',
      answer: 'When its determinant is non-zero (det(A) ≠ 0).',
      difficulty: 'Easy'
    },
    {
      id: 'fc-5',
      subject: 'Physics',
      topic: 'Wave Optics',
      question: "What is the fringe width formula in Young's Double-Slit Experiment?",
      answer: 'β = (λ × D) / d, where λ is wavelength, D is screen distance, and d is slit separation.',
      difficulty: 'Medium'
    },
    {
      id: 'fc-6',
      subject: 'Physics',
      topic: 'Laws of Motion',
      question: "State Newton's Second Law in terms of momentum.",
      answer: 'Net external force equals the rate of change of linear momentum: F = dp/dt (or F = ma when mass is constant).',
      difficulty: 'Easy'
    },
    {
      id: 'fc-7',
      subject: 'Basic Electrical and Electronics Engineering',
      topic: "Ohm's Law",
      question: 'Write the three power formulas derived from Ohm\'s Law for a resistor.',
      answer: 'P = V × I, P = I² × R, and P = V² / R.',
      difficulty: 'Easy'
    },
    {
      id: 'fc-8',
      subject: 'Basic Electrical and Electronics Engineering',
      topic: 'Mesh Analysis',
      question: 'When do you create a Supermesh in Mesh Analysis?',
      answer: 'When an independent or dependent current source lies in a branch shared between two adjacent meshes.',
      difficulty: 'Difficult'
    }
  ];

  var INITIAL_WEEKLY_ACTIVITY = [
    { day: 'Mon', minutes: 75, quizzes: 1, tasks: 2 },
    { day: 'Tue', minutes: 95, quizzes: 1, tasks: 2 },
    { day: 'Wed', minutes: 60, quizzes: 1, tasks: 1 },
    { day: 'Thu', minutes: 110, quizzes: 1, tasks: 3 },
    { day: 'Fri', minutes: 85, quizzes: 1, tasks: 2 },
    { day: 'Sat', minutes: 120, quizzes: 1, tasks: 2 },
    { day: 'Sun', minutes: 55, quizzes: 0, tasks: 1 }
  ];

  function createInitialState() {
    return {
      profile: {
        name: 'Aarav Sharma',
        course: 'B.Tech Computer Science & Engineering',
        semester: 'B.Tech 2nd Semester',
        focusSubjects: ['C Programming', 'Mathematics', 'Basic Electrical and Electronics Engineering'],
        learningLevel: 'Intermediate',
        examDate: isoDaysFromToday(10),
        learningGoals: 'Score above 85% in C Programming and Linear Algebra mid-terms while mastering DC circuit analysis.',
        dailyGoalHours: 2.5,
        streakDays: 6
      },
      preferences: {
        defaultDifficulty: 'Intermediate',
        defaultQuizCount: 5,
        autoShowExplanations: true
      },
      subjects: JSON.parse(JSON.stringify(INITIAL_SUBJECTS)),
      quizResults: JSON.parse(JSON.stringify(INITIAL_QUIZ_RESULTS)),
      tasks: JSON.parse(JSON.stringify(INITIAL_TASKS)),
      materials: JSON.parse(JSON.stringify(INITIAL_MATERIALS)),
      flashcards: JSON.parse(JSON.stringify(INITIAL_FLASHCARDS)),
      feedbackLog: [],
      weeklyActivity: JSON.parse(JSON.stringify(INITIAL_WEEKLY_ACTIVITY)),
      totalStudyMinutes: 740,
      completedSessionsCount: 8,
      tutorSessions: {}
    };
  }

  // Rich Predefined AI Tutor Knowledge Bank for all 4 core subjects and 16 topics
  var TUTOR_KB = {
    'Loops in C': {
      analogy: 'Think of washing a stack of 10 dinner plates: while plates remain in the sink, you pick one up, scrub it, rinse it, and re-check the stack.',
      summary: 'A loop repeats a block of C statements until a condition becomes false (`0`).',
      steps: [
        '**Initialize** a counter variable (e.g., `int i = 1;`).',
        '**Test condition** (`i <= 5`): any non-zero value is true; `0` stops the loop.',
        '**Execute body** inside `{ ... }` using the current counter value.',
        '**Update** the counter (`i++`) so the loop makes progress toward termination.'
      ],
      code: '#include <stdio.h>\nint main() {\n    for (int i = 1; i <= 5; i++) {\n        if (i == 3) continue; // skip 3\n        printf("%d ", i);\n    }\n    return 0;\n}',
      advanced: 'Compilers often unroll fixed-count `for` loops; avoid modifying loop variables inside the body in two places and guard against signed integer overflow.'
    },
    'Arrays in C': {
      analogy: 'Picture a row of numbered campus lockers (`#0` to `#N-1`): because every locker is identical in size and side-by-side, jumping to Locker `#4` takes one direct step.',
      summary: 'An array stores fixed-size, same-type elements in contiguous memory with zero-based indexing.',
      steps: [
        '**Declare** with type and constant size: `int scores[5] = {88, 92, 75, 81, 95};`.',
        '**Access** elements in `O(1)` time via `scores[index]` (`0` to `4`).',
        '**Traverse** cleanly using a `for` loop (`for (int i = 0; i < 5; i++)`).',
        '**Avoid bounds bugs**: accessing `scores[5]` causes undefined behavior because C does not check array bounds at runtime.'
      ],
      code: '#include <stdio.h>\nint main() {\n    int a[4] = {10, 20, 30, 40}, sum = 0;\n    for (int i = 0; i < 4; i++) sum += a[i];\n    printf("Average = %.1f\\n", sum / 4.0);\n    return 0;\n}',
      advanced: 'When passed to a function, `int arr[]` decays into `int *arr` (pointer to `&arr[0]`), so always pass array length separately as `size_t n`.'
    },
    'Pointers & Memory': {
      analogy: 'A regular variable is a house with furniture inside; a pointer is a sticky note holding the street address of that house.',
      summary: 'A pointer stores the memory address of another variable, enabling dynamic memory and call-by-reference in C.',
      steps: [
        '**Get an address** with `&`: `int x = 42; int *p = &x;`.',
        '**Dereference** with `*`: `*p = 99;` changes `x` directly to `99`.',
        '**Pass by reference** to functions so they can swap or modify caller variables.',
        '**Initialize safely**: set unused pointers to `NULL` and `free()` every `malloc()` allocation once.'
      ],
      code: '#include <stdio.h>\nvoid swap(int *a, int *b) {\n    int tmp = *a;\n    *a = *b;\n    *b = tmp;\n}\nint main() {\n    int x = 5, y = 9;\n    swap(&x, &y);\n    printf("x=%d y=%d\\n", x, y);\n    return 0;\n}',
      advanced: 'Never dereference uninitialized wild pointers or return the address of a local stack variable after its function returns (dangling pointer).'
    },
    'Functions & Recursion': {
      analogy: 'A function is a kitchen recipe you call by name; recursion is opening nested Russian matryoshka dolls until you hit the smallest solid doll (the base case).',
      summary: 'Functions modularize C code into reusable units; recursion solves a problem by calling itself on smaller subproblems until a base case.',
      steps: [
        '**Prototype & Define** return type and parameters (`int fact(int n)`).',
        '**Base Case First**: handle the stopping condition (`if (n <= 1) return 1;`) to prevent stack overflow.',
        '**Recursive Step**: reduce the problem size (`return n * fact(n - 1);`).',
        '**Trace the Call Stack**: each call gets its own stack frame until returns unwind.'
      ],
      code: '#include <stdio.h>\nint factorial(int n) {\n    if (n <= 1) return 1;\n    return n * factorial(n - 1);\n}\nint main() {\n    printf("5! = %d\\n", factorial(5));\n    return 0;\n}',
      advanced: 'Deep recursion consumes `O(n)` stack frames; convert tail-recursive routines into iterative loops when `n` can be large.'
    },
    'Matrices': {
      analogy: 'A matrix is like a spreadsheet or timetable where rows represent days and columns represent subjects — every cell holds one value, and rules let you combine entire grids at once.',
      summary: 'A matrix is an `m × n` rectangular array of numbers representing linear systems or geometric transformations.',
      steps: [
        '**Read Dimensions (`rows × cols`)**: always state rows first, columns second.',
        '**Add/Subtract**: match dimensions and add corresponding cells.',
        '**Multiply (`A × B`)**: columns of `A` must equal rows of `B`; compute dot products of `A`\'s rows with `B`\'s columns.',
        '**Check Invertibility**: a square matrix is invertible iff `det(A) ≠ 0`.'
      ],
      advanced: 'Row-reduction (Gaussian elimination) to Reduced Row Echelon Form reveals rank, null space basis, and exact solution sets for `Ax = b`.'
    },
    'Eigenvalues': {
      analogy: 'Stretch a rubber sheet horizontally by 2× and vertically by 3×: most arrows tilt, but arrows pointing straight right or straight up keep their exact direction — those are eigenvectors with eigenvalues `2` and `3`.',
      summary: 'An eigenvector `v ≠ 0` keeps its direction under matrix `A`, scaling only by its eigenvalue `λ`: `A v = λ v`.',
      steps: [
        '**Rewrite** `A v = λ v` as `(A - λ I) v = 0`.',
        '**Characteristic Equation**: solve `det(A - λ I) = 0` for the roots `λ`.',
        '**Find Eigenvectors**: plug each `λ` back into `(A - λ I) v = 0` and solve for non-zero `v`.',
        '**Sanity Check**: `sum(λᵢ) = trace(A)` and `product(λᵢ) = det(A)`.'
      ],
      advanced: 'Real symmetric matrices always have real eigenvalues and orthogonal eigenvectors (`A = Q Λ Qᵀ`), powering PCA and vibration mode analysis.'
    },
    'Differential Equations': {
      analogy: 'Knowing your speed at every instant (`dy/dt`) tells how your position changes; solving a differential equation reconstructs the entire road trip from the speedometer log.',
      summary: 'A differential equation relates a function to one or more of its derivatives.',
      steps: [
        '**Classify Order & Linearity**: highest derivative present determines the order.',
        '**First-Order Separable**: move all `y` terms to `dy` and `x` terms to `dx`, then integrate both sides.',
        '**Integrating Factor**: for `y\' + P(x)y = Q(x)`, multiply by `μ(x) = e^(∫P dx)`.',
        '**Apply Initial Conditions**: solve for constant `C` using `y(x₀) = y₀`.'
      ],
      advanced: 'Second-order constant-coefficient ODEs `ay\'\' + by\' + cy = 0` map directly to characteristic roots `ar² + br + c = 0`, distinguishing overdamped, critically damped, and oscillatory systems.'
    },
    'Vector Calculus': {
      analogy: 'Think of wind blowing across a hillside: Gradient points straight uphill, Divergence measures air expanding out of a point, and Curl measures how strongly a pinwheel spins in the breeze.',
      summary: 'Vector calculus extends differentiation and integration to multivariable scalar and vector fields via `∇` (del).',
      steps: [
        '**Gradient (`∇f`)**: vector of partial derivatives pointing toward steepest increase.',
        '**Divergence (`∇ · F`)**: scalar measuring outward flux density at a point.',
        '**Curl (`∇ × F`)**: vector measuring local rotation/circulation (`0` means conservative field).',
        '**Integral Theorems**: Green, Stokes, and Gauss Divergence theorems connect boundary integrals to interior integrals.'
      ],
      advanced: 'If `∇ × F = 0` on a simply connected domain, `F = ∇φ` is conservative and line integrals depend only on endpoints.'
    },
    'Laws of Motion': {
      analogy: 'On an icy rink, a hockey puck glides until friction or a stick pushes it (1st Law); pushing a shopping cart empty vs. loaded shows acceleration drops as mass rises (2nd Law); pushing off a wall rolls your skateboard backward (3rd Law).',
      summary: "Newton's three laws connect forces, mass, acceleration, and action-reaction pairs.",
      steps: [
        '**Draw a Free-Body Diagram (FBD)**: isolate the object and sketch every contact and field force.',
        '**Choose Axes**: align one axis with expected acceleration (e.g., parallel to an incline).',
        '**Apply `ΣF = ma`** independently along `x` and `y` axes.',
        '**Check Action-Reaction Pairs**: equal and opposite forces act on *different* bodies, never cancelling on the same body.'
      ],
      advanced: 'In non-inertial (accelerating or rotating) frames, pseudo-forces such as `-m a_frame` or centrifugal/Coriolis terms must be included.'
    },
    'Wave Optics': {
      analogy: 'Drop two pebbles simultaneously into a calm pond: where two wave crests meet, ripples double in height (constructive); where a crest meets a trough, the water flattens (destructive).',
      summary: 'Wave optics treats light as a wave, explaining interference, diffraction, and polarization.',
      steps: [
        '**Coherence Check**: stable interference requires sources with constant phase difference and equal frequency.',
        '**Path Difference (`Δx`)**: bright fringes occur at `Δx = nλ`; dark fringes at `Δx = (n + 1/2)λ`.',
        '**Double-Slit Fringe Width**: `β = (λ D) / d` (wider fringes for longer `λ` or closer slits `d`).',
        '**Single-Slit Diffraction**: central maximum is twice as wide (`2λD/a`) as secondary fringes.'
      ],
      advanced: 'Thin-film interference includes an extra `λ/2` phase shift upon reflection from a medium of higher refractive index.'
    },
    'Quantum Tunneling': {
      analogy: 'Classically, a ball rolled gently at a tall hill always rolls back; at the atomic scale, a particle behaves like a wave whose faint tail leaks straight through a thin wall.',
      summary: 'Quantum tunneling allows a particle to cross a potential barrier higher than its classical kinetic energy because its wavefunction decays exponentially rather than dropping to zero.',
      steps: [
        '**Inside Barrier (`E < V₀`)**: wavefunction solution is exponentially decaying `ψ(x) ~ e^(-κx)`.',
        '**Decay Constant**: `κ = √(2m(V₀ - E)) / ħ`.',
        '**Transmission Probability**: `T ≈ e^(-2κL)` drops sharply with wider barrier `L` or heavier mass `m`.',
        '**Real Applications**: drives Scanning Tunneling Microscopes (STM), flash memory, and nuclear fusion in stars.'
      ],
      advanced: 'Solving boundary continuity of `ψ` and `dψ/dx` at `x = 0` and `x = L` yields exact transmission resonance conditions.'
    },
    'Thermodynamics': {
      analogy: 'A heat engine is like a waterwheel: thermal energy flows from a hot boiler to a cold condenser, and you can harvest only part of that flow as mechanical work.',
      summary: 'Thermodynamics governs energy conservation (`ΔU = Q - W`), entropy increase, and limits on heat-to-work conversion.',
      steps: [
        '**Identify System & Process**: isothermal (`ΔT=0`), adiabatic (`Q=0`), isobaric (`ΔP=0`), or isochoric (`W=0`).',
        '**First Law**: `ΔU = Q - W` (watch sign convention for work done *by* vs *on* the gas).',
        '**Second Law & Entropy**: total entropy of an isolated system never decreases (`ΔS_univ ≥ 0`).',
        '**Carnot Ceiling**: maximum efficiency is `η = 1 - T_cold / T_hot` (temperatures strictly in Kelvin).'
      ],
      advanced: 'Gibbs free energy `ΔG = ΔH - TΔS` predicts spontaneity at constant temperature and pressure.'
    },
    "Ohm's Law": {
      analogy: 'Think of water in a garden hose: Voltage (`V`) is water pressure, Current (`I`) is flow rate, and Resistance (`R`) is pinching the hose narrower.',
      summary: "Ohm's Law states `V = I × R` for linear ohmic conductors at constant temperature.",
      steps: [
        '**Read Known Quantities**: identify any two of Voltage (`V`), Current (`I`), Resistance (`R`).',
        '**Convert Prefixes**: change `mA` to `A` (`×10⁻³`) and `kΩ` to `Ω` (`×10³`).',
        '**Compute Third Value**: `V = I × R`, `I = V / R`, or `R = V / I`.',
        '**Calculate Power**: `P = V × I = I²R = V²/R` in Watts.'
      ],
      advanced: 'Semiconductor diodes, LEDs, and filament lamps deviate from linearity and require piecewise-linear or exponential `I-V` modeling.'
    },
    'Mesh Analysis': {
      analogy: 'Imagine two swirling air currents in adjacent rooms sharing a doorway: the net breeze through the doorway is simply Room 1\'s loop current minus Room 2\'s loop current.',
      summary: "Mesh analysis applies Kirchhoff's Voltage Law (KVL) around each minimal closed window-pane loop in a planar circuit.",
      steps: [
        '**Label Clockwise Currents** `I₁, I₂, ...` inside every non-overlapping mesh.',
        '**Write KVL per Mesh**: sum voltage drops `(I_own - I_neighbor)R` on shared branches.',
        '**Supermesh Rule**: if two meshes share a current source, merge them into one big loop and add a constraint equation `I₂ - I₁ = I_src`.',
        '**Solve Simultaneous Equations** using substitution or Cramer\'s rule.'
      ],
      advanced: 'Mesh matrices are symmetric (`R_ij = R_ji`) when circuits contain only resistors and independent sources, speeding up verification.'
    },
    'Nodal Analysis': {
      analogy: 'Node voltages are like water heights in interconnected tanks above ground level (`0 V`): water naturally flows from higher voltage tanks to lower ones.',
      summary: "Nodal analysis applies Kirchhoff's Current Law (KCL) at non-reference nodes to solve for node potentials.",
      steps: [
        '**Pick a Reference Node (Ground = 0 V)** — choose the node with the most connections.',
        '**Label Unknown Node Voltages** `V₁, V₂, ...`.',
        '**Write KCL at Each Node**: sum outgoing currents `(V_node - V_adj)/R = 0`.',
        '**Supernode Rule**: if a voltage source connects two non-reference nodes, form a supernode with constraint `V_a - V_b = V_src`.'
      ],
      advanced: 'Nodal analysis works on both planar and non-planar circuits and forms the basis of SPICE circuit simulators.'
    },
    'PN Junction Diodes': {
      analogy: 'A diode acts like a one-way check valve in plumbing: forward pressure pushes the flap open easily (`~0.7 V` for silicon), while reverse pressure slams it shut.',
      summary: 'A PN junction diode conducts strongly in forward bias above its barrier potential (`~0.7 V` Si) and blocks current in reverse bias up to breakdown.',
      steps: [
        '**Unbiased Depletion Region**: diffusion creates a built-in electric field opposing further carrier flow.',
        '**Forward Bias (`P` to `+`, `N` to `-`)**: narrows the depletion layer; current rises exponentially past `0.7 V`.',
        '**Reverse Bias (`P` to `-`, `N` to `+`)**: widens depletion layer; only tiny leakage current flows.',
        '**Circuit Model**: replace conducting silicon diode with a `0.7 V` drop and open-circuit when reverse-biased.'
      ],
      advanced: 'Zener diodes operate intentionally in controlled reverse breakdown to regulate constant reference voltages.'
    }
  };

  function buildTutorDemoReply(subject, topic, level, question, history) {
    var qLower = String(question || '').toLowerCase();
    var tName = String(topic || '').trim();
    var sName = String(subject || '').trim();
    var isFollowUp = Array.isArray(history) && history.length > 0;

    // Match topic or prompt keywords
    var kbKey = Object.keys(TUTOR_KB).find(function (k) {
      return k.toLowerCase() === tName.toLowerCase();
    });
    if (!kbKey) {
      if (qLower.includes('loop')) kbKey = 'Loops in C';
      else if (qLower.includes('array')) kbKey = 'Arrays in C';
      else if (qLower.includes('pointer')) kbKey = 'Pointers & Memory';
      else if (qLower.includes('recurs') || qLower.includes('function')) kbKey = 'Functions & Recursion';
      else if (qLower.includes('ohm')) kbKey = "Ohm's Law";
      else if (qLower.includes('mesh')) kbKey = 'Mesh Analysis';
      else if (qLower.includes('nodal')) kbKey = 'Nodal Analysis';
      else if (qLower.includes('diode') || qLower.includes('pn')) kbKey = 'PN Junction Diodes';
      else if (qLower.includes('matrix') || qLower.includes('matric')) kbKey = 'Matrices';
      else if (qLower.includes('eigen')) kbKey = 'Eigenvalues';
      else if (qLower.includes('differential') || qLower.includes('ode')) kbKey = 'Differential Equations';
      else if (qLower.includes('vector') || qLower.includes('curl') || qLower.includes('gradient')) kbKey = 'Vector Calculus';
      else if (qLower.includes('newton') || qLower.includes('motion')) kbKey = 'Laws of Motion';
      else if (qLower.includes('optic') || qLower.includes('interference') || qLower.includes('slit')) kbKey = 'Wave Optics';
      else if (qLower.includes('tunnel') || qLower.includes('quantum')) kbKey = 'Quantum Tunneling';
      else if (qLower.includes('thermo') || qLower.includes('entropy') || qLower.includes('carnot')) kbKey = 'Thermodynamics';
    }

    var entry = kbKey ? TUTOR_KB[kbKey] : null;

    // Contextual Follow-Up Handlers
    if (isFollowUp && (qLower.includes('simpl') || qLower.includes('easier') || qLower.includes('eli5'))) {
      return [
        `### Simpler Explanation: ${kbKey || tName} (Beginner Refresh)`,
        entry ? `**In One Sentence:** ${entry.summary}` : `**In One Sentence:** Focus on what goes in, what rule transforms it, and what comes out.`,
        '',
        '#### Everyday Picture',
        entry ? entry.analogy : `Imagine practicing one small step of ${tName} with numbers you can count on your fingers before adding formulas.`,
        '',
        '#### Quick Check',
        'Try explaining that one-sentence idea back in your own words, then ask me for a small numerical or code example!'
      ].join('\n');
    }

    if (isFollowUp && (qLower.includes('example') || qLower.includes('code') || qLower.includes('problem') || qLower.includes('work'))) {
      if (entry && entry.code) {
        return [
          `### Worked Code Example: ${kbKey}`,
          'Run through each line carefully to see how the state changes at runtime:',
          '```c\n' + entry.code + '\n```',
          '1. Trace the initial variable values before line 1 executes.',
          '2. Follow each iteration or function call step by step.',
          '3. Verify the output matches what you predicted before checking `printf`.',
          '',
          '*Follow-up suggestion: Ask "What common mistake should I avoid here?" or test yourself with a Smart Quiz!*'
        ].join('\n');
      }
      if (kbKey === "Ohm's Law") {
        return [
          "### Worked Numerical Example: Ohm's Law",
          'A **12 V** DC source supplies a **6 kΩ** resistor:',
          '1. Convert resistance: `6 kΩ = 6000 Ω`',
          '2. Current: `I = V / R = 12 / 6000 = 0.002 A = 2 mA`',
          '3. Power dissipated: `P = V × I = 12 × 0.002 = 0.024 W = 24 mW`',
          '',
          '*Notice how converting `kΩ` to `Ω` first prevents a 1000× error!*'
        ].join('\n');
      }
      if (kbKey === 'Matrices' || kbKey === 'Eigenvalues') {
        return [
          `### Worked 2×2 Example (${kbKey})`,
          'Consider diagonal matrix `A = [[3, 0], [0, 5]]`:',
          '1. Compute `A - λI = [[3 - λ, 0], [0, 5 - λ]]`.',
          '2. Set `det(A - λI) = (3 - λ)(5 - λ) = 0`.',
          '3. Therefore `λ₁ = 3` and `λ₂ = 5` (trace `3 + 5 = 8`, determinant `3 × 5 = 15`).',
          '',
          '*Want to try a non-diagonal matrix next?*'
        ].join('\n');
      }
    }

    if (isFollowUp && (qLower.includes('mistake') || qLower.includes('error') || qLower.includes('trap') || qLower.includes('pitfall'))) {
      return [
        `### Common Exam & Lab Mistakes in ${kbKey || tName}`,
        '1. **Skipping unit or type checks:** Mixing `mA` with `V` or forgetting zero-based array limits causes silent errors.',
        '2. **Memorizing formulas without conditions:** Always check *when* a rule applies (e.g., `det(A) ≠ 0`, constant temperature for Ohm\'s Law, base case in recursion).',
        '3. **Not testing with a tiny base case:** Plugging in `n = 1` or a 1-loop circuit catches sign errors immediately.'
      ].join('\n');
    }

    if (entry) {
      var sections = [
        `### ${kbKey} — ${level} Explanation`,
        `**Core Idea:** ${entry.summary}`,
        '',
        '#### Real-World Analogy',
        entry.analogy,
        '',
        '#### Step-by-Step Guide',
        entry.steps.map(function (st, idx) { return (idx + 1) + '. ' + st; }).join('\n')
      ];
      if (entry.code) {
        sections.push('', '#### C Code Example', '```c\n' + entry.code + '\n```');
      }
      if (level === 'Advanced' && entry.advanced) {
        sections.push('', '#### Advanced Deep Dive', entry.advanced);
      } else if (level === 'Intermediate' && entry.advanced) {
        sections.push('', '**Intermediate Tip:** ' + entry.advanced);
      }
      sections.push('', '*Follow-up ideas: "Show me a worked example", "Explain simpler", or "What common mistakes occur?"*');
      return sections.join('\n');
    }

    // Fallback for custom subjects/topics outside the 16 predefined topics
    return [
      `### ${tName || 'Concept'} in ${sName || 'Your Course'} (${level} Level)`,
      `**Simulated Demo Explanation for:** *"${question}"*`,
      '',
      '#### Real-World Analogy',
      `Think of **${tName || 'this topic'}** like mastering a foundational building block in **${sName || 'engineering'}**: once you understand how the inputs influence the outcome in a simple 1-step case, multi-step problems follow the exact same rule.`,
      '',
      '#### Step-by-Step Approach',
      `1. **Define the rule:** Write down the core definition and symbols for **${tName || question}**.`,
      '2. **Check assumptions:** Verify units, boundary values, and preconditions.',
      '3. **Work a small example:** Test with simple numbers and verify the result makes physical or logical sense.',
      '',
      '*Tip: Ask a follow-up like "Explain simpler" or switch to Smart Quiz to test what you just learned.*'
    ].join('\n');
  }

  function analyzeMaterialDemo(title, content) {
    var clean = String(content || '').replace(/\r/g, '');
    var lines = clean.split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
    var sentences = clean
      .replace(/\n+/g, ' ')
      .split(/(?<=[.!?])\s+/)
      .map(function (s) { return s.trim(); })
      .filter(function (s) { return s.length > 22; });

    var summaryParts = sentences.slice(0, 3);
    var summary = summaryParts.length
      ? summaryParts.join(' ')
      : ('Uploaded notes "' + title + '" contain ' + lines.length + ' lines of extracted study text.');

    var importantPoints = [];
    for (var i = 0; i < lines.length && importantPoints.length < 5; i++) {
      var line = lines[i].replace(/^[-*•\d.)\s]+/, '').trim();
      if (line.length >= 25 && line.length <= 240 && importantPoints.indexOf(line) === -1) {
        importantPoints.push(line);
      }
    }
    if (importantPoints.length === 0 && sentences.length > 0) {
      importantPoints = sentences.slice(0, 4);
    }

    var definitions = [];
    for (var j = 0; j < lines.length && definitions.length < 5; j++) {
      var match = lines[j].match(/^[-*•]?\s*([A-Za-z0-9'()/\s-]{2,42}):\s+(.{15,240})$/);
      if (match) {
        definitions.push({ term: match[1].trim(), definition: match[2].trim() });
      }
    }
    if (definitions.length === 0) {
      var words = clean.match(/\b[A-Z][A-Za-z]{3,18}\b/g) || [];
      var seen = {};
      for (var w = 0; w < words.length && definitions.length < 3; w++) {
        var term = words[w];
        if (!seen[term] && term !== 'Unit' && term !== 'Module') {
          seen[term] = true;
          var foundSentence = sentences.find(function (s) { return s.indexOf(term) !== -1; });
          if (foundSentence) {
            definitions.push({ term: term, definition: foundSentence });
          }
        }
      }
    }

    return {
      mode: 'demo',
      summary: summary,
      importantPoints: importantPoints,
      definitions: definitions
    };
  }

  function askMaterialDemo(title, content, question) {
    var stopWords = {
      what: 1, is: 1, are: 1, the: 1, a: 1, an: 1, in: 1, of: 1, to: 1, for: 1,
      and: 1, or: 1, how: 1, why: 1, when: 1, explain: 1, about: 1, from: 1, this: 1, that: 1, does: 1, do: 1
    };
    var keywords = String(question || '')
      .toLowerCase()
      .replace(/[^a-z0-9'\s-]/g, ' ')
      .split(/\s+/)
      .filter(function (w) { return w.length > 2 && !stopWords[w]; });

    var segments = String(content || '')
      .split(/\n+|(?<=[.!?])\s+/)
      .map(function (s) { return s.trim(); })
      .filter(function (s) { return s.length > 15; });

    var scored = segments.map(function (seg) {
      var lower = seg.toLowerCase();
      var hits = 0;
      keywords.forEach(function (kw) {
        if (lower.indexOf(kw) !== -1) hits += 1;
      });
      return { seg: seg, hits: hits };
    }).filter(function (item) { return item.hits > 0; });

    scored.sort(function (a, b) { return b.hits - a.hits; });

    if (scored.length > 0) {
      var topEvidence = scored.slice(0, 2).map(function (s) { return s.seg; });
      return {
        mode: 'demo',
        sourceType: 'document',
        answer: 'Extracted from "' + title + '": ' + topEvidence.join(' '),
        evidence: topEvidence
      };
    }

    return {
      mode: 'demo',
      sourceType: 'general',
      answer: 'Not found in "' + title + '". Sample Demo Explanation: This question goes beyond the extracted text in your uploaded notes. Try checking another document, pasting the relevant section, or asking AI Tutor for a general explanation.',
      evidence: []
    };
  }

  // Predefined MCQ Question Banks across all 4 core subjects
  var QUIZ_BANK = {
    'Loops in C': [
      { question: 'Which C loop is guaranteed to execute its body at least once even if the condition is initially false?', options: ['for loop', 'while loop', 'do-while loop', 'nested if'], correctIndex: 2, explanation: 'do-while is exit-controlled: the body runs first, then the condition is tested at the bottom.' },
      { question: 'What does the `continue` statement do inside a `for` loop in C?', options: ['Terminates the entire program', 'Exits the loop immediately', 'Skips the rest of the current iteration and jumps to the update step', 'Restarts main()'], correctIndex: 2, explanation: '`continue` skips remaining statements in the current pass and proceeds to the loop update.' },
      { question: 'How many times does `for (int i = 0; i < 5; i++)` execute?', options: ['4 times', '5 times', '6 times', 'Infinite times'], correctIndex: 1, explanation: 'It runs for i = 0, 1, 2, 3, and 4 — exactly 5 iterations.' },
      { question: 'In C, what numeric value represents a false loop condition?', options: ['-1', '0', '1', 'NULL only'], correctIndex: 1, explanation: 'In C, zero (0) evaluates to false, whereas any non-zero value evaluates to true.' },
      { question: 'Which statement immediately exits the innermost enclosing loop?', options: ['continue', 'goto_next', 'break', 'skip'], correctIndex: 2, explanation: '`break` terminates the innermost loop right away.' },
      { question: 'What happens if you place a semicolon right after `while (i < 5);` when `i = 0`?', options: ['Compilation error', 'Runs 5 times', 'Infinite loop because the empty statement repeats forever', 'Skips the loop'], correctIndex: 2, explanation: 'The trailing semicolon creates an empty loop body, so `i` is never incremented.' },
      { question: 'Which part of `for (init; cond; update)` executes only once?', options: ['cond', 'update', 'init', 'Loop body'], correctIndex: 2, explanation: 'The initialization expression runs once before the first condition check.' },
      { question: 'In nested loops, how many total inner iterations run for an outer loop of 3 and inner loop of 4?', options: ['7', '12', '4', '3'], correctIndex: 1, explanation: '3 outer passes × 4 inner passes = 12 total iterations.' },
      { question: 'Which loop syntax creates a classic infinite loop in C?', options: ['for(;;)', 'while(0)', 'do {} while(0)', 'for(i=0; i<0; i++)'], correctIndex: 0, explanation: 'An omitted condition in `for(;;)` defaults to true.' },
      { question: 'What is printed by `int i = 3; do { printf("%d", i); i++; } while (i < 3);`?', options: ['Nothing', '3', '34', 'Infinite 3s'], correctIndex: 1, explanation: 'The body runs once and prints 3, then `4 < 3` is false so it stops.' }
    ],
    'Arrays in C': [
      { question: 'What is the valid index range for `int arr[8];` in C?', options: ['1 to 8', '0 to 8', '0 to 7', '1 to 7'], correctIndex: 2, explanation: 'C uses zero-based indexing, so size 8 has indices 0 through 7.' },
      { question: 'How are elements of a C array stored in memory?', options: ['Linked randomly via pointers', 'In contiguous memory locations', 'Sorted automatically', 'On disk'], correctIndex: 1, explanation: 'Array elements occupy consecutive memory bytes.' },
      { question: 'If `int a[5] = {10, 20};`, what are the values of `a[2]`, `a[3]`, and `a[4]`?', options: ['Garbage values', '0', '10', 'Compilation error'], correctIndex: 1, explanation: 'Partially initialized arrays zero-fill all remaining elements.' },
      { question: 'What happens when you pass an array name `arr` to a function in C?', options: ['A full copy is pushed onto the stack', 'It decays to a pointer to `arr[0]`', 'It converts to a struct', 'It throws a runtime error'], correctIndex: 1, explanation: 'Array decay passes the base address `&arr[0]`.' },
      { question: 'Which expression calculates the number of elements in `int nums[6];`?', options: ['sizeof(nums)', 'sizeof(nums) / sizeof(nums[0])', 'length(nums)', 'nums.size()'], correctIndex: 1, explanation: 'Total array bytes divided by one element\'s bytes gives element count.' },
      { question: 'What is the time complexity to read `arr[k]` given index `k`?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'], correctIndex: 0, explanation: 'Address arithmetic takes constant O(1) time.' },
      { question: 'What occurs if a C program writes to `arr[10]` on a 5-element array?', options: ['Array auto-resizes', 'IndexError', 'Undefined behavior / memory corruption', 'Returns -1'], correctIndex: 2, explanation: 'C does no automatic bounds checking.' },
      { question: 'Which declaration correctly initializes a 2D array with 2 rows and 3 columns?', options: ['int m[2,3];', 'int m[2][3] = {{1,2,3},{4,5,6}};', 'int m(2)(3);', 'array int m[2][3];'], correctIndex: 1, explanation: 'C 2D arrays use separate brackets `[rows][cols]`.' },
      { question: 'In `int a[] = {4, 7, 9};`, what is `*(a + 2)`?', options: ['4', '7', '9', 'Memory address'], correctIndex: 2, explanation: '`*(a + 2)` equals `a[2]`, which is 9.' },
      { question: 'Which string terminator marks the end of a C character array string?', options: ["'\\n'", "'\\0'", "'EOF'", "' '"], correctIndex: 1, explanation: 'C strings are null-terminated with `\\0`.' }
    ],
    'Pointers & Memory': [
      { question: 'Which operator retrieves the memory address of a variable `x` in C?', options: ['*', '&', '->', '%'], correctIndex: 1, explanation: 'The address-of operator `&x` yields the memory address of `x`.' },
      { question: 'What does `*ptr` evaluate to when `ptr` holds `&x`?', options: ['Address of ptr', 'The value stored in `x`', 'Size of `x`', 'Always 0'], correctIndex: 1, explanation: 'The dereference operator `*ptr` accesses the value at the pointed address.' },
      { question: 'Which standard library function allocates a block of uninitialized heap memory?', options: ['malloc()', 'printf()', 'sizeof()', 'scanf()'], correctIndex: 0, explanation: '`malloc(bytes)` allocates dynamic memory on the heap and returns a `void*`.' },
      { question: 'What is a dangling pointer?', options: ['A pointer set to NULL', 'A pointer referencing memory that has already been freed or gone out of scope', 'A pointer to `main()`', 'An integer variable'], correctIndex: 1, explanation: 'Dereferencing freed or out-of-scope memory leads to undefined behavior.' },
      { question: 'Which function releases dynamically allocated memory in C?', options: ['delete()', 'clear()', 'free()', 'release()'], correctIndex: 2, explanation: '`free(ptr)` returns heap memory allocated by `malloc`/`calloc`/`realloc`.' }
    ],
    'Functions & Recursion': [
      { question: 'Every recursive function in C must have a ______ to prevent infinite recursion.', options: ['for loop', 'base case', 'global variable', 'struct'], correctIndex: 1, explanation: 'A base case terminates recursive calls so the call stack can unwind.' },
      { question: 'Where are local variables and function call frames stored in C?', options: ['In the call stack', 'In ROM', 'In the CPU cache only', 'In a text file'], correctIndex: 0, explanation: 'Each active function invocation pushes a frame onto the call stack.' },
      { question: 'What return type indicates a function returns no value?', options: ['int', 'null', 'void', 'empty'], correctIndex: 2, explanation: '`void` specifies that a function does not return a value.' },
      { question: 'In C, default function parameter passing is:', options: ['Call by value', 'Call by reference', 'Call by name', 'Call by macro'], correctIndex: 0, explanation: 'C copies argument values into parameters unless pointers are passed explicitly.' },
      { question: 'What error occurs if recursion never reaches its base case?', options: ['Syntax error', 'Stack overflow', 'Zero division', 'Linker error'], correctIndex: 1, explanation: 'Unbounded recursive calls exhaust the call stack, causing a stack overflow.' }
    ],
    'Matrices': [
      { question: 'When can two matrices A and B be multiplied as A × B?', options: ['When both have the same number of rows', 'When columns of A equal rows of B', 'Only when both are square', 'Always'], correctIndex: 1, explanation: 'For `A (m × n)` and `B (p × q)`, multiplication requires `n = p`.' },
      { question: 'What is the determinant of the 2×2 identity matrix `[[1, 0], [0, 1]]`?', options: ['0', '1', '2', '-1'], correctIndex: 1, explanation: 'det(I) = (1×1) - (0×0) = 1.' },
      { question: 'If matrix A has dimensions 3×2, what are the dimensions of its transpose Aᵀ?', options: ['3×2', '2×3', '2×2', '3×3'], correctIndex: 1, explanation: 'Transpose swaps rows and columns: 3×2 becomes 2×3.' },
      { question: 'A square matrix A has an inverse A⁻¹ if and only if:', options: ['All entries are positive', 'det(A) ≠ 0', 'A is symmetric', 'Trace(A) = 1'], correctIndex: 1, explanation: 'A square matrix is invertible iff its determinant is non-zero.' },
      { question: 'Is matrix multiplication commutative (A × B = B × A) in general?', options: ['Yes, always', 'No, order matters', 'Only for 3×3 matrices', 'Only for integers'], correctIndex: 1, explanation: 'Matrix multiplication is generally non-commutative.' },
      { question: 'What is the determinant of `[[4, 2], [3, 5]]`?', options: ['14', '26', '6', '-14'], correctIndex: 0, explanation: 'det = (4 × 5) - (2 × 3) = 20 - 6 = 14.' },
      { question: 'What is the trace of matrix `[[2, 7], [-1, 6]]`?', options: ['5', '8', '19', '12'], correctIndex: 1, explanation: 'Trace is the diagonal sum: 2 + 6 = 8.' },
      { question: 'Multiplying any compatible matrix A by the identity matrix I gives:', options: ['Zero matrix', 'Transpose of A', 'A itself', 'Inverse of A'], correctIndex: 2, explanation: 'A · I = A.' },
      { question: 'A matrix A is symmetric when:', options: ['A = -Aᵀ', 'A = Aᵀ', 'det(A) = 0', 'A² = 0'], correctIndex: 1, explanation: 'A symmetric matrix equals its transpose.' },
      { question: 'If A is 2×4 and B is 4×5, what is the size of A × B?', options: ['4×4', '2×5', '5×2', 'Undefined'], correctIndex: 1, explanation: 'Outer dimensions give 2×5.' }
    ],
    'Eigenvalues': [
      { question: 'Which equation defines an eigenvector v and eigenvalue λ of matrix A?', options: ['A + v = λv', 'Av = λv', 'Aᵀv = 0', 'vA = λ'], correctIndex: 1, explanation: 'An eigenvector satisfies Av = λv.' },
      { question: 'How do you find the eigenvalues of a square matrix A?', options: ['Solve det(A - λI) = 0', 'Compute A + Aᵀ', 'Invert A', 'Set trace(A) = 0'], correctIndex: 0, explanation: 'Roots of det(A - λI) = 0 are the eigenvalues.' },
      { question: 'For any square matrix, the sum of its eigenvalues equals:', options: ['Its determinant', 'Its trace (sum of diagonal entries)', 'Zero', 'Its rank'], correctIndex: 1, explanation: 'Sum of eigenvalues equals trace(A).' },
      { question: 'What are the eigenvalues of diagonal matrix `[[5, 0], [0, -2]]`?', options: ['0 and 0', '5 and -2', '3 and 1', '10 and -1'], correctIndex: 1, explanation: 'Eigenvalues of a diagonal matrix are its diagonal entries.' },
      { question: 'If one eigenvalue of A is λ = 0, what does that imply?', options: ['A is identity', 'det(A) = 0 (A is singular)', 'A is symmetric', 'All entries are zero'], correctIndex: 1, explanation: 'det(A) equals the product of eigenvalues, so λ = 0 implies det(A) = 0.' },
      { question: 'For a real symmetric matrix, all eigenvalues are:', options: ['Purely imaginary', 'Real numbers', 'Negative', 'Equal to 1'], correctIndex: 1, explanation: 'The Spectral Theorem guarantees real eigenvalues.' },
      { question: 'If λ is an eigenvalue of invertible matrix A, what is the eigenvalue of A⁻¹?', options: ['-λ', '1 / λ', 'λ²', 'λ + 1'], correctIndex: 1, explanation: 'A⁻¹v = (1/λ)v.' },
      { question: 'Can the zero vector `0` be an eigenvector?', options: ['Yes', 'No, eigenvectors must be non-zero', 'Only when λ = 0', 'Only in 3D'], correctIndex: 1, explanation: 'Eigenvectors are non-zero by definition.' },
      { question: 'If A has eigenvalues 2 and 3, what is det(A)?', options: ['5', '6', '1', '-1'], correctIndex: 1, explanation: 'Product of eigenvalues: 2 × 3 = 6.' },
      { question: 'What is the eigenvalue of A² if A has eigenvalue λ?', options: ['2λ', 'λ²', '√λ', 'λ + 2'], correctIndex: 1, explanation: 'A²v = λ²v.' }
    ],
    'Laws of Motion': [
      { question: "Newton's First Law of Motion is also known as the law of:", options: ['Gravitation', 'Inertia', 'Conservation of Energy', 'Thermodynamics'], correctIndex: 1, explanation: 'An object maintains rest or uniform motion unless acted on by a net external force.' },
      { question: 'A net force of 20 N acts on a 4 kg block. What is its acceleration?', options: ['80 m/s²', '5 m/s²', '16 m/s²', '0.2 m/s²'], correctIndex: 1, explanation: 'By F = ma, a = 20 / 4 = 5 m/s².' },
      { question: 'Action and reaction forces in Newton’s Third Law:', options: ['Act on the same object and cancel out', 'Act on two different interacting bodies', 'Only exist in space', 'Have different magnitudes'], correctIndex: 1, explanation: 'They are equal and opposite forces acting on distinct bodies.' },
      { question: 'What is the SI unit of linear momentum?', options: ['N·m', 'kg·m/s', 'J/s', 'kg/m'], correctIndex: 1, explanation: 'Momentum p = m × v has units kg·m/s.' },
      { question: 'If net external force on a system is zero, total linear momentum is:', options: ['Zero', 'Doubled', 'Conserved (constant)', 'Decreasing'], correctIndex: 2, explanation: 'Since F = dp/dt = 0, momentum remains constant.' }
    ],
    'Wave Optics': [
      { question: "In Young's Double-Slit Experiment, what happens to fringe width β if slit separation `d` is halved?", options: ['Halved', 'Doubled', 'Unchanged', 'Zero'], correctIndex: 1, explanation: 'β = λD/d, so halving `d` doubles fringe width `β`.' },
      { question: 'Constructive interference occurs when path difference between two coherent waves is:', options: ['(n + 1/2)λ', 'nλ', 'λ/4', '3λ/4'], correctIndex: 1, explanation: 'Integer multiples of wavelength align crests with crests.' },
      { question: 'Which phenomenon proves light behaves as a transverse wave?', options: ['Interference', 'Diffraction', 'Polarization', 'Refraction'], correctIndex: 2, explanation: 'Only transverse waves can be polarized.' },
      { question: 'Two sources are called coherent when they have:', options: ['Different frequencies', 'Same frequency and constant phase difference', 'Equal amplitudes only', 'Different wavelengths'], correctIndex: 1, explanation: 'Coherence requires constant phase relationship and identical frequency.' },
      { question: 'In single-slit diffraction, the central bright fringe is ______ the secondary maxima.', options: ['Half as wide as', 'Twice as wide as', 'Equal in width to', 'Darker than'], correctIndex: 1, explanation: 'Central maximum spans `2λD/a`, twice the secondary width `λD/a`.' }
    ],
    'Quantum Tunneling': [
      { question: 'Quantum tunneling is possible because a particle\'s wavefunction inside a finite barrier:', options: ['Drops instantly to zero', 'Decays exponentially with non-zero probability beyond the barrier', 'Travels faster than light', 'Turns into heat'], correctIndex: 1, explanation: 'Exponential decay leaves a finite amplitude on the far side of a thin barrier.' },
      { question: 'Increasing the barrier width `L` causes tunneling probability to:', options: ['Increase linearly', 'Decrease exponentially', 'Stay constant', 'Become 100%'], correctIndex: 1, explanation: 'Transmission scales roughly as `e^(-2κL)`, dropping sharply with `L`.' },
      { question: 'Which instrument relies directly on quantum tunneling of electrons?', options: ['Mercury thermometer', 'Scanning Tunneling Microscope (STM)', 'Optical periscope', 'Barometer'], correctIndex: 1, explanation: 'STM measures tunneling current between a sharp tip and a surface.' },
      { question: 'For tunneling through a barrier of height `V₀`, the particle energy `E` satisfies:', options: ['E > V₀', 'E < V₀', 'E = 0 always', 'V₀ = 0'], correctIndex: 1, explanation: 'Tunneling refers to crossing a barrier where classically `E < V₀`.' },
      { question: 'Which lighter particle tunnels much more easily through the same barrier?', options: ['Electron', 'Proton', 'Alpha particle', 'Carbon atom'], correctIndex: 0, explanation: 'Smaller mass `m` reduces the decay factor `κ`, raising tunneling probability.' }
    ],
    'Thermodynamics': [
      { question: 'Which formula expresses the First Law of Thermodynamics?', options: ['ΔU = Q - W', 'P V = n R', 'η = 1 - T_h/T_c', 'F = ma'], correctIndex: 0, explanation: 'Change in internal energy equals heat added minus work done by the system.' },
      { question: 'In an adiabatic process, how much heat is exchanged with the surroundings?', options: ['Maximum heat', 'Q = 0', 'Infinite heat', 'Equal to work squared'], correctIndex: 1, explanation: 'Adiabatic means thermally insulated (`Q = 0`).' },
      { question: 'What is the Carnot efficiency of an engine operating between 600 K and 300 K?', options: ['25%', '50%', '75%', '100%'], correctIndex: 1, explanation: 'η = 1 - (300 / 600) = 0.5 = 50%.' },
      { question: 'The Second Law of Thermodynamics states that for any spontaneous process, total entropy of the universe:', options: ['Decreases', 'Increases', 'Remains negative', 'Equals zero'], correctIndex: 1, explanation: 'Irreversible real processes increase universal entropy.' },
      { question: 'Which temperature scale must always be used in Carnot efficiency calculations?', options: ['Celsius', 'Fahrenheit', 'Kelvin', 'Rankine only'], correctIndex: 2, explanation: 'Absolute thermodynamic temperature in Kelvin is required.' }
    ],
    "Ohm's Law": [
      { question: "Which equation correctly expresses Ohm's Law?", options: ['V = I / R', 'V = I × R', 'I = V × R', 'R = V × I'], correctIndex: 1, explanation: "Voltage V equals current I times resistance R." },
      { question: 'A 10 V source is connected across a 5 Ω resistor. What current flows through it?', options: ['50 A', '0.5 A', '2 A', '15 A'], correctIndex: 2, explanation: 'I = 10 / 5 = 2 A.' },
      { question: 'What is the SI unit of electrical resistance?', options: ['Volt (V)', 'Ampere (A)', 'Ohm (Ω)', 'Watt (W)'], correctIndex: 2, explanation: 'Resistance is measured in Ohms (Ω).' },
      { question: 'If voltage stays constant and resistance doubles, what happens to the current?', options: ['It doubles', 'It halves', 'It stays the same', 'It quadruples'], correctIndex: 1, explanation: 'Current is inversely proportional to resistance.' },
      { question: 'Which device is NON-ohmic?', options: ['Carbon resistor', 'Copper wire at constant temp', 'PN junction diode', 'Precision shunt resistor'], correctIndex: 2, explanation: 'A diode has a nonlinear exponential V-I curve.' },
      { question: 'How much power is dissipated when 3 A flows through a 4 Ω resistor?', options: ['12 W', '36 W', '7 W', '48 W'], correctIndex: 1, explanation: 'P = I²R = 9 × 4 = 36 W.' },
      { question: 'What condition is required for a metallic conductor to obey Ohm\'s Law?', options: ['Constant temperature and physical state', 'Zero current', 'AC voltage only', 'Vacuum'], correctIndex: 0, explanation: 'Resistance varies with temperature.' },
      { question: 'A resistor drops 24 V with 4 mA flowing through it. What is R?', options: ['6 Ω', '60 Ω', '6 kΩ', '96 Ω'], correctIndex: 2, explanation: 'R = 24 / 0.004 = 6000 Ω = 6 kΩ.' },
      { question: 'What is the slope of an I-vs-V graph for an ohmic resistor?', options: ['R', '1 / R (conductance G)', 'R²', 'V × I'], correctIndex: 1, explanation: 'Since I = (1/R)V, slope is 1/R.' },
      { question: 'Two 6 Ω resistors in series carry 2 A. What is the total voltage across them?', options: ['6 V', '12 V', '24 V', '3 V'], correctIndex: 2, explanation: 'R_eq = 12 Ω; V = 2 × 12 = 24 V.' }
    ],
    'Mesh Analysis': [
      { question: 'Mesh analysis is directly based on which fundamental circuit law?', options: ["Kirchhoff's Current Law (KCL)", "Kirchhoff's Voltage Law (KVL)", "Faraday's Law", "Coulomb's Law"], correctIndex: 1, explanation: 'Mesh analysis applies KVL around closed meshes.' },
      { question: 'What is a "mesh" in circuit analysis?', options: ['Any node with 3+ branches', 'A closed loop with no other loops inside it', 'A grounded wire', 'A parallel pair'], correctIndex: 1, explanation: 'A mesh encloses no inner loops.' },
      { question: 'Mesh analysis applies directly to which category of circuits?', options: ['Planar circuits', 'Only 3D non-planar circuits', 'Only digital gates', 'Only capacitive circuits'], correctIndex: 0, explanation: 'Standard mesh analysis requires planar circuits.' },
      { question: 'When a current source lies between two adjacent meshes, what is formed?', options: ['Open circuit', 'A supermesh', 'Short circuit', 'Norton bridge'], correctIndex: 1, explanation: 'Both meshes are combined into a supermesh.' },
      { question: 'If clockwise Mesh 1 (I₁) and Mesh 2 (I₂) share a 5 Ω resistor, the Mesh 1 drop is:', options: ['5(I₁ + I₂)', '5(I₁ - I₂)', '5(I₁ × I₂)', '5I₂'], correctIndex: 1, explanation: 'Clockwise mesh currents oppose in the shared branch: I₁ - I₂.' }
    ],
    'Nodal Analysis': [
      { question: 'Nodal analysis primarily applies which circuit law at each non-reference node?', options: ["Kirchhoff's Current Law (KCL)", "Kirchhoff's Voltage Law (KVL)", 'Lenz Law', 'Biot-Savart Law'], correctIndex: 0, explanation: 'Nodal analysis sums currents leaving/entering each node using KCL.' },
      { question: 'What voltage is assigned to the chosen reference (ground) node?', options: ['1 V', '5 V', '0 V', '12 V'], correctIndex: 2, explanation: 'Ground serves as the 0 V reference potential.' },
      { question: 'When a voltage source connects two non-reference nodes, you form a:', options: ['Supermesh', 'Supernode', 'Thevenin loop', 'Shorted ground'], correctIndex: 1, explanation: 'Both nodes are combined into a supernode with a voltage constraint equation.' },
      { question: 'Which analysis method works even on non-planar circuits?', options: ['Mesh Analysis only', 'Nodal Analysis', 'Supermesh only', 'None'], correctIndex: 1, explanation: 'Nodal analysis does not require planarity.' },
      { question: 'If Node A is at 10 V and Node B is at 4 V across a 2 Ω resistor, current from A to B is:', options: ['7 A', '3 A', '12 A', '0.33 A'], correctIndex: 1, explanation: 'I = (10 - 4) / 2 = 3 A.' }
    ],
    'PN Junction Diodes': [
      { question: 'What is the approximate forward barrier potential of a silicon PN junction diode?', options: ['0.1 V', '0.7 V', '3.3 V', '5.0 V'], correctIndex: 1, explanation: 'A silicon diode begins conducting significantly around 0.7 V.' },
      { question: 'In forward bias, the P-type side of the diode is connected to:', options: ['Negative terminal', 'Positive terminal', 'Ground only', 'Open air'], correctIndex: 1, explanation: 'Positive voltage on P and negative on N narrows the depletion region.' },
      { question: 'What happens to the depletion region width under reverse bias?', options: ['Narrows to zero', 'Widens', 'Becomes superconducting', 'Turns into copper'], correctIndex: 1, explanation: 'Reverse bias pulls majority carriers away, widening the depletion zone.' },
      { question: 'Which diode is specifically designed to regulate voltage in reverse breakdown?', options: ['LED', 'Zener diode', 'Photodiode', 'Varactor'], correctIndex: 1, explanation: 'Zener diodes maintain a steady voltage across reverse breakdown.' },
      { question: 'In an ideal diode model under forward bias, the diode acts like:', options: ['An open switch', 'A closed switch (0 V drop)', 'A 10 kΩ resistor', 'A capacitor'], correctIndex: 1, explanation: 'An ideal forward-biased diode conducts with zero voltage drop.' }
    ]
  };

  // Predefined Short Answer Question Banks across all 4 core subjects
  var SHORT_ANSWER_BANK = {
    'C Programming': [
      {
        question: 'Explain the difference between `while` and `do-while` loops in C.',
        expectedKeywords: [['entry', 'before', 'first'], ['exit', 'after', 'at least once', 'once']],
        minMatches: 2,
        sampleAnswer: 'A `while` loop is entry-controlled (checks condition before running, so it may run 0 times), whereas a `do-while` loop is exit-controlled and executes its body at least once before checking the condition.',
        explanation: 'Checking the condition at the top vs. bottom determines whether the body always runs once.'
      },
      {
        question: 'Why does accessing `arr[N]` in a C array of size `N` cause a bug?',
        expectedKeywords: [['0', 'zero', 'n-1', 'n - 1'], ['out of bounds', 'undefined', 'overflow', 'bounds']],
        minMatches: 1,
        sampleAnswer: 'C arrays use zero-based indexing (`0` to `N - 1`), and C performs no bounds checking, so `arr[N]` reads or writes outside allocated memory, causing undefined behavior.',
        explanation: 'Valid indices for size N always end at N - 1.'
      },
      {
        question: 'What does `array decay` mean when passing an array to a C function?',
        expectedKeywords: [['pointer', 'address', 'first element', '&arr[0]']],
        minMatches: 1,
        sampleAnswer: 'Array decay means the array name automatically converts into a pointer to its first element (`&arr[0]`) instead of copying all elements.',
        explanation: 'Because only the base address is passed, functions usually need the array length as a separate parameter.'
      },
      {
        question: 'What is a base case in recursion, and why is it mandatory?',
        expectedKeywords: [['stop', 'terminat', 'end', 'condition'], ['infinite', 'stack overflow', 'forever']],
        minMatches: 1,
        sampleAnswer: 'A base case is the stopping condition where the function returns directly without calling itself; without it, recursion runs infinitely until stack overflow.',
        explanation: 'Every recursive chain must converge to a non-recursive base case.'
      },
      {
        question: 'Distinguish between `break` and `continue` inside a C loop.',
        expectedKeywords: [['exit', 'terminat', 'stop'], ['skip', 'next iteration']],
        minMatches: 2,
        sampleAnswer: '`break` exits the enclosing loop immediately, while `continue` skips the rest of the current iteration and jumps to the next iteration.',
        explanation: 'Both alter loop flow, but `break` ends the loop while `continue` advances to the next pass.'
      }
    ],
    'Mathematics': [
      {
        question: 'State the condition required to multiply matrix A (m × n) by matrix B (p × q), and give the result size.',
        expectedKeywords: [['n = p', 'columns of a', 'equal', 'match'], ['m', 'q']],
        minMatches: 1,
        sampleAnswer: 'The number of columns of A (`n`) must equal the number of rows of B (`p`), and the resulting product matrix has dimensions `m × q`.',
        explanation: 'Inner dimensions must match (`n = p`); outer dimensions determine the output shape.'
      },
      {
        question: 'How do you find the eigenvalues of a square matrix A?',
        expectedKeywords: [['det', 'determinant', 'characteristic'], ['lambda', 'λ', 'a - λi', 'a - lambda']],
        minMatches: 1,
        sampleAnswer: 'Solve the characteristic equation `det(A - λI) = 0` for the scalar roots `λ`.',
        explanation: 'Non-zero eigenvectors exist only when `(A - λI)` is singular.'
      },
      {
        question: 'What is the geometric meaning of an eigenvector and eigenvalue?',
        expectedKeywords: [['direction', 'same line', 'unchanged'], ['scale', 'stretch', 'factor']],
        minMatches: 1,
        sampleAnswer: 'An eigenvector keeps its direction unchanged when transformed by matrix A, and the eigenvalue is the factor by which it is stretched or scaled.',
        explanation: 'Mathematically, `Av = λv` means the output vector stays parallel to `v`.'
      },
      {
        question: 'When is a square matrix singular (not invertible)?',
        expectedKeywords: [['determinant', 'det'], ['0', 'zero']],
        minMatches: 2,
        sampleAnswer: 'A square matrix is singular when its determinant equals zero (`det(A) = 0`).',
        explanation: 'A zero determinant means rows/columns are linearly dependent and no inverse exists.'
      },
      {
        question: 'What does the Curl (`∇ × F`) of a vector field measure?',
        expectedKeywords: [['rotat', 'spin', 'circulat', 'twist']],
        minMatches: 1,
        sampleAnswer: 'Curl measures the local rotation or circulation tendency of a vector field around a point.',
        explanation: 'When `∇ × F = 0` everywhere in a simply connected region, the field is irrotational/conservative.'
      }
    ],
    'Physics': [
      {
        question: "State the formula for fringe width in Young's Double-Slit Experiment and explain each symbol.",
        expectedKeywords: [['lambda', 'λ', 'wavelength'], ['d', 'distance', 'slit']],
        minMatches: 2,
        sampleAnswer: 'Fringe width `β = (λ × D) / d`, where `λ` is light wavelength, `D` is the distance from slits to screen, and `d` is slit separation.',
        explanation: 'Wider spacing occurs with longer wavelength, farther screen, or narrower slit separation.'
      },
      {
        question: 'What condition on path difference causes destructive interference?',
        expectedKeywords: [['half', '0.5', '1/2', 'odd'], ['wavelength', 'lambda', 'λ']],
        minMatches: 1,
        sampleAnswer: 'Destructive interference occurs when the path difference equals an odd half-integer multiple of wavelength: `(n + 1/2)λ`.',
        explanation: 'A crest meets a trough, cancelling the net wave amplitude.'
      },
      {
        question: 'Why do action and reaction forces never cancel each other out?',
        expectedKeywords: [['different', 'two', 'separate', 'other'], ['bodies', 'objects', 'body']],
        minMatches: 1,
        sampleAnswer: 'Action and reaction forces act on two different interacting bodies, whereas forces can only cancel if they act on the same object.',
        explanation: 'You draw only forces acting *on* the chosen body in its Free-Body Diagram.'
      },
      {
        question: 'Explain briefly why quantum tunneling happens even when particle energy `E < V₀`.',
        expectedKeywords: [['wave', 'wavefunction', 'psi'], ['decay', 'exponential', 'non-zero', 'leak', 'probability']],
        minMatches: 1,
        sampleAnswer: 'Because a particle\'s wavefunction decays exponentially inside the barrier rather than dropping immediately to zero, leaving a non-zero probability of emerging on the other side.',
        explanation: 'Thin barriers and low mass increase transmission probability.'
      },
      {
        question: 'State the First Law of Thermodynamics and define `ΔU`, `Q`, and `W`.',
        expectedKeywords: [['internal energy', 'u'], ['heat', 'q', 'work', 'w']],
        minMatches: 2,
        sampleAnswer: '`ΔU = Q - W`: change in internal energy `ΔU` equals heat added `Q` minus work done by the system `W`.',
        explanation: 'It is conservation of energy applied to thermal processes.'
      }
    ],
    'Basic Electrical and Electronics Engineering': [
      {
        question: "State Ohm's Law and name one condition required for it to hold.",
        expectedKeywords: [['proportional', 'v = i', 'v=ir', 'voltage', 'current'], ['temperature', 'constant']],
        minMatches: 2,
        sampleAnswer: "At constant temperature and physical conditions, current `I` through a conductor is proportional to voltage `V` (`V = I × R`).",
        explanation: 'Temperature changes alter resistance, causing non-ohmic behavior.'
      },
      {
        question: 'When is a Supermesh formed during Mesh Analysis?',
        expectedKeywords: [['current source', 'shared', 'between'], ['two', 'mesh', 'adjacent']],
        minMatches: 1,
        sampleAnswer: 'A supermesh is formed when a current source lies in a branch shared between two adjacent meshes.',
        explanation: 'Combining both meshes avoids introducing an unknown voltage across the current source.'
      },
      {
        question: 'What is the main difference between Mesh Analysis and Nodal Analysis?',
        expectedKeywords: [['kvl', 'voltage', 'loop'], ['kcl', 'current', 'node']],
        minMatches: 2,
        sampleAnswer: 'Mesh analysis applies KVL around closed loops to find mesh currents, whereas Nodal analysis applies KCL at circuit nodes to find node voltages.',
        explanation: 'Nodal analysis also works on non-planar circuits.'
      },
      {
        question: 'Why is a PN junction diode called a non-ohmic device?',
        expectedKeywords: [['non-linear', 'nonlinear', 'exponential', 'not linear', '0.7']],
        minMatches: 1,
        sampleAnswer: 'Because its V-I curve is nonlinear/exponential rather than a straight line through the origin (it conducts strongly above ~0.7 V in forward bias and blocks in reverse bias).',
        explanation: 'Resistance of a diode is not constant across voltages.'
      },
      {
        question: 'Write the equation for electrical power in a resistor using only current `I` and resistance `R`.',
        expectedKeywords: [['i^2', 'i²', 'i*i', 'i * i', 'squared'], ['r']],
        minMatches: 2,
        sampleAnswer: 'Power dissipated in a resistor is `P = I² × R`.',
        explanation: 'Substituting `V = I × R` into `P = V × I` gives `P = I² × R`.'
      }
    ]
  };

  function generateDemoQuiz(subject, topic, difficulty, count, quizType) {
    var total = Number(count) === 10 ? 10 : 5;
    var type = quizType || 'MCQ';

    if (type === 'Short Answer') {
      var saPool = SHORT_ANSWER_BANK[subject] || [];
      if (saPool.length === 0) {
        // Check partial subject match
        var matchedSubj = Object.keys(SHORT_ANSWER_BANK).find(function (k) {
          return k.toLowerCase().includes(String(subject || '').toLowerCase()) ||
                 String(subject || '').toLowerCase().includes(k.toLowerCase());
        });
        saPool = matchedSubj ? SHORT_ANSWER_BANK[matchedSubj] : [];
      }
      var generatedSA = [];
      for (var i = 0; i < total; i++) {
        if (i < saPool.length) {
          generatedSA.push(Object.assign({ id: i + 1, type: 'short' }, saPool[i]));
        } else {
          generatedSA.push({
            id: i + 1,
            type: 'short',
            question: `[${difficulty}] Explain a key principle or real-world application of "${topic}" in ${subject}.`,
            expectedKeywords: [[String(topic || '').toLowerCase().split(' ')[0] || 'concept', 'formula', 'rule', 'step', 'example', 'used', 'when']],
            minMatches: 1,
            sampleAnswer: `In ${subject}, ${topic} connects fundamental principles with practical problem-solving by checking assumptions, applying the core rule step by step, and verifying units or outputs.`,
            explanation: `A strong short answer states the core rule of ${topic} and briefly notes when or how it applies.`
          });
        }
      }
      return generatedSA;
    }

    // MCQ generation
    var exact = QUIZ_BANK[topic];
    if (!exact) {
      var matchedKey = Object.keys(QUIZ_BANK).find(function (k) {
        return k.toLowerCase().includes(String(topic || '').toLowerCase()) ||
               String(topic || '').toLowerCase().includes(k.toLowerCase());
      });
      exact = matchedKey ? QUIZ_BANK[matchedKey] : null;
    }

    var pool = [];
    if (exact && exact.length > 0) {
      pool = exact.slice();
    }

    // Pad up to 10 questions cleanly if a topic bank has 5 items and user chose 10
    if (pool.length < total) {
      var subjTopics = INITIAL_SUBJECTS.find(function (s) { return s.name === subject; });
      if (subjTopics) {
        (subjTopics.topics || []).forEach(function (altTopic) {
          if (altTopic !== topic && QUIZ_BANK[altTopic]) {
            QUIZ_BANK[altTopic].forEach(function (item) {
              if (pool.length < total) pool.push(item);
            });
          }
        });
      }
    }

    if (pool.length >= total) {
      return pool.slice(0, total).map(function (q, idx) {
        return Object.assign({ id: idx + 1, type: 'mcq' }, q);
      });
    }

    // Custom topic fallback
    var templates = [
      {
        question: `[${difficulty}] Which foundational principle best describes "${topic}" in ${subject}?`,
        options: [`A structured relationship connecting core variables and rules within ${topic}`, 'An unverified guess ignoring constraints', 'A random trial-and-error procedure', 'An unrelated hardware rule'],
        correctIndex: 0,
        explanation: `Understanding ${topic} starts with how its governing rules link inputs and outputs.`
      },
      {
        question: `[${difficulty}] When solving an exam problem on "${topic}", what should you verify first?`,
        options: ['Only the final number', 'Given assumptions, units/types, and boundary conditions', 'Skip intermediate steps', 'Assume all variables equal 1'],
        correctIndex: 1,
        explanation: `Checking assumptions and units prevents the most common mistakes in ${topic}.`
      },
      {
        question: `[${difficulty}] What is a key benefit of mastering "${topic}" early in ${subject}?`,
        options: ['It replaces all practice problems', 'It builds intuition needed for advanced multi-step syllabus topics', 'It applies only to essays', 'It removes edge cases'],
        correctIndex: 1,
        explanation: `${topic} serves as a foundation for advanced problems in ${subject}.`
      },
      {
        question: `[${difficulty}] If an intermediate result in "${topic}" fails a sanity check, what should you do?`,
        options: ['Submit it anyway', 'Trace back each step and test with a simple known base case', 'Change the question', 'Double every coefficient'],
        correctIndex: 1,
        explanation: 'Testing against a base case catches sign errors and misapplied rules.'
      },
      {
        question: `[${difficulty}] Which study technique produces the strongest retention for "${topic}"?`,
        options: ['Passive re-reading once', 'Active recall through practice problems and self-explanation', 'Memorizing without examples', 'Skipping weak topics'],
        correctIndex: 1,
        explanation: 'Active recall strengthens long-term understanding.'
      }
    ];
    while (templates.length < total) {
      var n = templates.length + 1;
      templates.push({
        question: `[${difficulty}] Question ${n}: How should complex derivations or code in "${topic}" be approached?`,
        options: ['Break into small verifiable step-by-step stages', 'Memorize without checking preconditions', 'Skip boundary tests', 'Avoid worked examples'],
        correctIndex: 0,
        explanation: 'Step-by-step decomposition makes verification straightforward.'
      });
    }
    return templates.slice(0, total).map(function (q, idx) {
      return Object.assign({ id: idx + 1, type: 'mcq' }, q);
    });
  }

  function evaluateShortAnswer(questionObj, studentAnswer) {
    var raw = String(studentAnswer || '').trim();
    if (!raw) {
      return { isCorrect: false, isPartial: false, feedback: 'No answer entered.' };
    }
    var normalized = raw.toLowerCase().replace(/[^a-z0-9λ²\-+*/=.\s]/g, ' ');
    var groups = questionObj.expectedKeywords || [];
    var minMatches = questionObj.minMatches || 1;
    var matchedGroups = 0;

    groups.forEach(function (group) {
      var hit = group.some(function (kw) {
        return normalized.indexOf(String(kw).toLowerCase()) !== -1;
      });
      if (hit) matchedGroups += 1;
    });

    if (matchedGroups >= minMatches && raw.length >= 12) {
      return {
        isCorrect: true,
        isPartial: false,
        feedback: 'Good answer! Your explanation covers the expected key concepts (' + matchedGroups + '/' + groups.length + ' concept checks matched).'
      };
    }
    if (matchedGroups > 0 || raw.length >= 18) {
      return {
        isCorrect: false,
        isPartial: true,
        feedback: 'Partially on track — compare your wording against the expected sample answer below to make sure no key condition is missing.'
      };
    }
    return {
      isCorrect: false,
      isPartial: false,
      feedback: 'Needs review — check the sample answer and explanation below to understand the core concept.'
    };
  }

  window.LearnMate.demoData = {
    createInitialState: createInitialState,
    buildTutorDemoReply: buildTutorDemoReply,
    analyzeMaterialDemo: analyzeMaterialDemo,
    askMaterialDemo: askMaterialDemo,
    generateDemoQuiz: generateDemoQuiz,
    evaluateShortAnswer: evaluateShortAnswer
  };
})();
