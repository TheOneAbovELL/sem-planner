/* Semester data: BIT Mesra, Patna Campus. B.Tech 6th semester, Spring 2027.
   Timetable effective 05-01-2027. Course details from the NEP 2020 syllabus books. */
(function (root) {
  'use strict';

  var PERIODS = [
    { n: 1, start: '09:00', end: '09:50' },
    { n: 2, start: '10:00', end: '10:50' },
    { n: 3, start: '11:00', end: '11:50' },
    { n: 4, start: '12:00', end: '12:50' },
    { n: 5, start: '14:00', end: '14:50' },
    { n: 6, start: '15:00', end: '15:50' },
    { n: 7, start: '16:00', end: '16:50' }
  ];

  var FACULTY = {
    SCP: 'Dr. S. C. Pandey',
    AN: 'Ms. Anvita',
    RSP: 'Dr. R. S. Pandey',
    AJK: 'Dr. Ajit Kumar Keshri',
    KAS: 'Dr. Kumar Abhimanyu Singh',
    UPK: 'Dr. Upendra Kumar',
    HA: 'Dr. Hazique Aetesam',
    NR: 'Dr. Naela Rizvi',
    RTM: 'Dr. Ratnesh Mishra',
    RS: 'Dr. Richa Singh',
    MJ: 'Dr. Mrityunjay Jaiswal',
    NP: 'Dr. Nilay Pandey',
    NM: 'Dr. Nidhi Mishra',
    AK: 'Dr. Anand Kumar',
    ARV: 'Dr. Amit Raghuvanshi'
  };

  /* Open Elective III as printed: subjects, faculty and rooms are listed in the same order.
     The pairing is read from that order, so it can be edited in Settings. */
  var ELECTIVES = [
    { code: 'DM', faculty: 'MJ', room: 'LH-18' },
    { code: 'CNS', faculty: 'RTM', room: 'SH-2' },
    { code: 'IAIF', faculty: 'SCP', room: 'DS-3' },
    { code: 'M&I', faculty: 'NP', room: 'LH-12' },
    { code: 'IPE', faculty: 'NM', room: 'LH-13' },
    { code: 'ENDP', faculty: 'AK', room: 'LH-14' },
    { code: 'FL', faculty: 'ARV', room: 'LG-1' },
    /* An online course taken for credit instead of a classroom elective: no slot, no attendance. */
    { code: 'MOOC', online: true, courseCode: { AIML: 'AIMC302' } }
  ];

  var THEORY_EVAL = [
    { name: 'Mid semester exam', max: 25 },
    { name: 'Quizzes', max: 10 },
    { name: 'Assignment', max: 10 },
    { name: "Teacher's assessment", max: 5 },
    { name: 'End semester exam', max: 50 }
  ];
  var LAB_EVAL = [
    { name: 'Day-to-day work and lab file', max: 30 },
    { name: 'Lab quiz', max: 10 },
    { name: 'Viva', max: 20 },
    { name: 'End semester experiment', max: 30 },
    { name: 'End semester quiz', max: 10 }
  ];

  var COURSES = {
    ML: {
      code: 'CS24313', title: 'Machine Learning', short: 'ML', type: 'Theory', category: 'Programme core', credits: 3, color: 1,
      prereq: 'CS24303 Data Mining Concepts and Techniques',
      objectives: ['Understand the basic concepts of learning techniques', 'Explore the applications of machine learning', 'Understand supervised learning', 'Explore unsupervised learning', 'Implement supervised and unsupervised learning in real-world applications'],
      outcomes: ['Explain the core components of machine learning techniques', 'Frame machine learning problems for different applications: data, model selection, model complexity', 'Implement supervised and unsupervised learning models on real-world datasets', 'Evaluate and optimise models using performance metrics and validation techniques', 'Apply machine learning to complex engineering and societal problems'],
      modules: [
        { title: 'Introduction to machine learning and data exploration', hours: 6, topics: ['Need for machine learning', 'Types, challenges and applications', 'Univariate, bivariate and multivariate statistics', 'Essential statistics for multivariate data'] },
        { title: 'Learning theory and similarity-based learning', hours: 6, topics: ['Learning and its types', 'Computational learning theory', 'Design of a learning system', 'Hypothesis representation and hypothesis space', 'Bias, variance and their tradeoff', 'Model selection and evaluation', 'Resampling methods', 'Instance vs model-based learning', 'Nearest neighbour learning'] },
        { title: 'Prediction and classification techniques', hours: 10, topics: ['Regression analysis: linearity, correlation and causation', 'Linear regression and its validation', 'Multiple linear regression', 'Logistic regression', 'Ridge and Lasso regression', 'Decision trees: ID3, C4.5, CART', 'Tree pruning and validation'] },
        { title: 'Support vector machines and ensemble learning', hours: 10, topics: ['SVM and the optimal hyperplane', 'Hard and soft margin SVM', 'Kernels and non-linear SVM', 'Voting, bootstrap and bagging', 'Random forest', 'Incremental ensembles and stacking', 'Sequential ensembles and AdaBoost'] },
        { title: 'Clustering algorithms', hours: 8, topics: ['Clustering approaches and proximity measures', 'Hierarchical clustering: single, complete, average linkage', 'Mean shift', 'K-Means and K-Medoid', 'DBSCAN and density methods', 'Probability model-based methods', 'Fuzzy clustering'] }
      ],
      textbooks: ['S. Sridhar, M. Vijayalakshmi, Machine Learning, Oxford University Press, 2021'],
      references: ['C. M. Bishop, Pattern Recognition and Machine Learning, Springer, 2009', 'Tom M. Mitchell, Machine Learning, McGraw Hill, 2017', 'M. Gopal, Applied Machine Learning, 2nd ed., McGraw Hill, 2021'],
      evaluation: THEORY_EVAL
    },
    MLL: {
      code: 'CS24314', title: 'Machine Learning Lab', short: 'ML Lab', type: 'Lab', category: 'Programme core', credits: 1.5, color: 1,
      prereq: 'Data Structures and Algorithms',
      objectives: ['Implement machine learning algorithms with ML libraries such as scikit-learn and TensorFlow', 'Preprocess and analyse real-world datasets', 'Practise supervised, unsupervised and reinforcement learning', 'Select models and tune hyperparameters', 'Solve classification, regression, clustering and recommendation problems'],
      outcomes: ['Implement core algorithms using libraries', 'Preprocess and analyse datasets for training', 'Build and evaluate supervised and unsupervised models', 'Tune parameters and improve accuracy with validation', 'Develop solutions for classification, regression and clustering'],
      modules: [
        { title: 'Introduction and environment setup', hours: 2, topics: ['Setting up Anaconda or Jupyter', 'NumPy, pandas, matplotlib', 'Data loading and exploratory analysis', 'Basic statistics', 'Dimensionality reduction with PCA and SVD'] },
        { title: 'Data visualisation and regression', hours: 2, topics: ['Dataset balancing', 'Histograms, scatter plots, heatmaps', 'Linear and polynomial regression', 'Overfitting and underfitting', 'MSE, RMSE and R² metrics'] },
        { title: 'Supervised learning', hours: 4, topics: ['Classifiers on Iris and Breast Cancer data', 'k-Nearest Neighbour', 'Decision tree', 'Logistic regression', 'Naive Bayes', 'Confusion matrix, ROC and AUC'] },
        { title: 'Unsupervised learning', hours: 3, topics: ['K-Means and K-Medoid', 'Hierarchical clustering: AGNES, DIANA', 'DBSCAN', 'Visualising and evaluating clusters'] },
        { title: 'Advanced topics and mini projects', hours: 2, topics: ['Neural networks with TensorFlow or Keras', 'Hyperparameter tuning', 'Real-world ML project with evaluation'] }
      ],
      textbooks: ['Aurélien Géron, Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow, 3rd ed., O\'Reilly'],
      references: ['Sebastian Raschka and Vahid Mirjalili, Python Machine Learning, 2nd ed., Packt, 2017', 'Joel Grus, Data Science from Scratch, O\'Reilly, 2015'],
      evaluation: LAB_EVAL
    },
    ICS: {
      code: 'CS24315', title: 'Introduction to Cyber Security', short: 'Cyber Security', type: 'Theory', category: 'Programme core', credits: 3, color: 2,
      prereq: 'Security principles and computer networks',
      objectives: ['Understand threats, vulnerabilities, attacks and controls', 'Classify cybercrimes, including cloud and mobile crimes', 'Build hands-on skill with scanning, penetration testing and network analysis tools', 'Understand quantum and post-quantum cryptography', 'Know cyber laws including the Indian IT Act 2000'],
      outcomes: ['Identify and analyse security threats and attack vectors', 'Run network vulnerability assessments with OpenVAS, Metasploit, Netcat and Socat', 'Apply digital forensics to collect and analyse evidence', 'Explain the role of quantum and post-quantum cryptography', 'Apply cybercrime law and plan incident response'],
      modules: [
        { title: 'Introduction to cyber security', hours: 8, topics: ['Basic concepts and terminology', 'Real-world cyberattacks and branches of security', 'Threats, harm, vulnerabilities and controls', 'Authentication and access control', 'Cryptography'] },
        { title: 'Cyber attacks and defence', hours: 6, topics: ['Virus, worm, trojan, rootkit', 'Zombie, bot, botnet, ransomware', 'Buffer and integer overflow, TOCTTOU', 'Covert channels', 'Threat and trust models, trusted computing base', 'Security principles and countermeasures'] },
        { title: 'Web security', hours: 8, topics: ['Security architecture of the web, servers and clients', 'Browser attacks', 'Cross-site scripting and request forgery', 'SQL injection', 'Email attacks', 'Content Security Policy', 'Session management and authentication'] },
        { title: 'Network vulnerabilities', hours: 6, topics: ['Vulnerability scanning, port and service identification', 'Banner and version checks, probes', 'OpenVAS', 'Netcat and Socat', 'Network sniffers and injection', 'DoS and DDoS', 'Wireless network attacks'] },
        { title: 'Web application and network defence tools', hours: 10, topics: ['Nikto, W3af, curl, OpenSSL, Stunnel', 'ZAP, sqlmap, DVWA, WebGoat', 'John the Ripper, L0phtCrack, pwdump', 'Firewalls and packet filters', 'Stateless vs stateful firewalls, NAT', 'VPN basics', 'Linux and Windows firewalls', 'Snort intrusion detection'] },
        { title: 'Cyber crime, law and investigation', hours: 2, topics: ['Types of cybercrime and attack vectors', 'Incident response and digital forensics', 'History of the internet and computer crime', 'Indian IT Act 2000'] }
      ],
      textbooks: ['William Stallings and Lawrie Brown, Computer Security: Principles and Practice, Pearson, 2018'],
      references: ['Stuttard and Pinto, The Web Application Hacker\'s Handbook, Wiley, 2011', 'Bernstein, Buchmann, Dahmen (eds.), Post-Quantum Cryptography, Springer, 2009', 'Holt, Bossler, Seigfried-Spellar, Cybercrime and Digital Forensics, Routledge, 2017', 'Chris McNab, Network Security Assessment, O\'Reilly, 2016'],
      evaluation: [{ name: 'Mid semester exam', max: 25 }, { name: 'Quiz 1', max: 10 }, { name: 'Quiz 2', max: 10 }, { name: 'Assignment', max: 5 }, { name: 'End semester exam', max: 50 }]
    },
    EMB: {
      code: 'CS24318', title: 'Embedded Systems Lab', short: 'Embedded Lab', type: 'Lab', category: 'Programme core', credits: 1.5, color: 3,
      prereq: '',
      objectives: ['Understand microcontroller boards, pin configurations and interfacing', 'Interface LEDs, buttons and sensors', 'Use timers, interrupts, ADC and PWM', 'Program motors, displays, joysticks and motion sensors'],
      outcomes: ['Configure microcontroller pins and interface LEDs and push buttons', 'Handle external interrupts and use timers', 'Acquire analog signals with ADC and drive outputs with PWM', 'Control LCDs, seven-segment displays, RGB LEDs and motors', 'Integrate buzzers, keypads, joysticks, photoresistors and motion sensors'],
      modules: [
        { title: 'Introductory experiments', hours: 2, topics: ['Boards and pin layouts', 'Connecting and controlling LEDs', 'Breadboards'] },
        { title: 'Buttons, interrupts and timers', hours: 2, topics: ['Push buttons', 'Multi-colour LEDs', 'Simple interrupt handlers', 'Timers'] },
        { title: 'ADC based experiments', hours: 3, topics: ['How the ADC works', 'Analog sensors and temperature measurement', 'Potentiometers', 'PWM pins'] },
        { title: 'Interfacing peripherals', hours: 3, topics: ['LCD displays', 'Single and multiple seven-segment displays', 'RGB LED bars', 'Motors', 'Distance and motion sensors, IR remotes'] },
        { title: 'Advanced peripherals', hours: 3, topics: ['Buzzers and keypads', 'Analog joysticks', 'Photoresistors', 'Accelerometers and gyroscopes'] }
      ],
      textbooks: ['Raj Kamal, Embedded Systems: Architecture, Programming and Design, McGraw Hill'],
      references: ['Michael Barr and Anthony Massa, Programming Embedded Systems in C and C++, O\'Reilly', 'Lee and Seshia, Introduction to Embedded Systems, UC Berkeley'],
      evaluation: LAB_EVAL
    },
    WSN: {
      code: 'CS24371', title: 'Wireless Sensor Networks', short: 'WSN', type: 'Theory', category: 'Programme elective', credits: 3, color: 4,
      prereq: '',
      objectives: ['Learn sensor nodes, deployment and architectures', 'Know data transmission and routing protocols', 'Compare routing and MAC protocols', 'Evaluate MAC protocols and clustering', 'Compute throughput and channel utilisation'],
      outcomes: ['Understand WSN architecture', 'Know the characteristics of sensor networks and nodes', 'Understand data transmission, clustering and routing', 'Evaluate coverage, power, security and collision constraints', 'Design new sensor network architectures'],
      modules: [
        { title: 'Introduction', hours: 6, topics: ['Wireless channel and communication fundamentals', 'Features and design principles of WSNs', 'Service interfaces and gateways', 'Applications and hardware components', 'Sensor deployment'] },
        { title: 'Network and component technologies', hours: 10, topics: ['Topologies and characteristics', 'Energy consumption model', 'Power management', 'Localisation', 'Hierarchical and cluster-based topology control'] },
        { title: 'Data transmission and routing', hours: 8, topics: ['Data processing, aggregation and storage', 'Clustering protocols', 'Multi-hop communication', 'Energy-efficient routing', 'Data-centric routing'] },
        { title: 'Protocols', hours: 8, topics: ['MAC protocols', 'Framing and error control', 'Medium access control', 'Congestion and rate control'] },
        { title: 'Quality of service', hours: 8, topics: ['Coverage and deployment', 'Reliable data transport', 'Single packet and block delivery', 'Congestion and rate control', 'Collision avoidance'] }
      ],
      textbooks: ['Holger Karl and Andreas Willig, Protocols and Architectures for Wireless Sensor Networks', 'E. H. Callaway, Wireless Sensor Networks: Architectures and Protocols'],
      references: ['Yan Zhang et al., Wireless Mesh Networking: Architectures, Protocols and Standards'],
      evaluation: THEORY_EVAL
    },
    CG: {
      code: 'CS24367', title: 'Computer Graphics', short: 'Graphics', type: 'Theory', category: 'Programme elective', credits: 3, color: 5,
      prereq: 'Design and Analysis of Algorithms',
      objectives: ['Understand the fundamentals of computer graphics', 'Develop practical graphics skills', 'Explore graphics applications', 'Learn the mathematics behind graphics'],
      outcomes: ['Know the algorithms, data structures and mathematics of graphics', 'Create and modify graphical content', 'Evaluate and compare graphics algorithms', 'Create 2D and 3D content', 'Apply graphics skills in industry'],
      modules: [
        { title: 'Mathematics for computer graphics', hours: 10, topics: ['Coordinate frames: Cartesian, polar, 3D, curvilinear', 'Solid angle', 'Points, vectors, orthonormal basis, metric tensor', 'Non-parametric and parametric representations', 'Fitting curves to data'] },
        { title: 'Output primitives', hours: 8, topics: ['Points and lines', 'Line drawing algorithms', 'Circle generating algorithms', 'Conic sections', 'Pixel addressing', 'Filled area primitives'] },
        { title: '2D transformations and viewing', hours: 8, topics: ['Basic and composite 2D transformations', 'Viewing pipeline', 'Line, polygon and curve clipping'] },
        { title: '3D transformations, modelling and viewing', hours: 6, topics: ['Basic and composite 3D transformations', '2D and 3D projections'] },
        { title: '3D concepts and object representation', hours: 8, topics: ['3D display methods', 'Polygon surfaces and curved surfaces', 'Quadric surfaces', 'Spline representations', 'Visible surface detection'] }
      ],
      textbooks: ['Hearn and Baker, Computer Graphics, 2nd ed., Pearson, 2005'],
      references: ['Foley et al., Fundamentals of Computer Graphics, Addison-Wesley, 1993', 'N. Krishnamurthy, Introduction to Computer Graphics, TMH, 2002', 'D. F. Rogers, Mathematical Elements of Computer Graphics, McGraw Hill, 1989'],
      evaluation: [{ name: 'Mid semester exam', max: 25 }, { name: 'Quiz I', max: 10 }, { name: 'Quiz II', max: 10 }, { name: 'Assessment and assignment', max: 5 }, { name: 'End semester exam', max: 50 }]
    },
    CGL: {
      code: 'CS24368', title: 'Computer Graphics Lab', short: 'Graphics Lab', type: 'Lab', category: 'Programme elective', credits: 1.5, color: 5,
      prereq: '',
      objectives: ['Learn graphics programming', 'Implement 2D and 3D algorithms', 'Visualise 2D and 3D objects', 'Build graphical applications'],
      outcomes: ['Create pictures with 2D and 3D graphics', 'Develop rendering, clipping and transformation techniques', 'Implement algorithms for 2D and 3D models', 'Create animated scenes', 'Build graphics solutions for applications'],
      modules: [
        { title: 'Geometrical figures and graphics foundations', labs: 2, topics: ['Programs on geometrical figures and graphics basics'] },
        { title: 'Transformations, clipping and viewing', labs: 3, topics: ['Transformation, clipping and viewing algorithms'] },
        { title: 'Projection and 3D graphics', labs: 3, topics: ['Projection and 3D programs'] },
        { title: 'Curves and surfaces', labs: 2, topics: ['Curve and surface programs'] },
        { title: '2D and 3D geometry, applications', labs: 3, topics: ['Geometry programs', 'Graphical application'] }
      ],
      textbooks: ['Yashavant Kanetkar, Graphics Under C, BPB Publications'],
      references: ['OpenGL Programming Guide, 3rd ed., Pearson'],
      evaluation: LAB_EVAL
    },
    DL: {
      code: 'AI24313', title: 'Deep Learning', short: 'DL', type: 'Theory', category: 'Programme core', credits: 3, color: 4,
      prereq: 'Mathematics for AI-ML',
      objectives: ['Understand the components of deep learning', 'Map problems to neural networks', 'Design convolutional networks', 'Design recurrent networks', 'Explore generative models'],
      outcomes: ['Understand the foundation and applications of deep networks', 'Design deep networks and fit models', 'Implement CNNs and pre-trained models', 'Implement RNN-based models', 'Apply generative models'],
      modules: [
        { title: 'Introduction', hours: 8, topics: ['Logical computation with neurons', 'Hidden layers and activation functions', 'Loss functions and cross entropy', 'Perceptron and backpropagation', 'Industry use cases'] },
        { title: 'Fitting models', hours: 8, topics: ['Training a DNN', 'Gradient descent, SGD, momentum, Adam', 'Hyperparameters and derivatives', 'Parameter initialisation', 'Vanishing and exploding gradients', 'Reusing pretrained layers', 'L1, L2 regularisation and dropout'] },
        { title: 'Deep neural networks I', hours: 8, topics: ['Convolutional layers, filters, stacking', 'Pooling layers', 'CNN architectures', 'VGG16, VGG19, AlexNet, ResNet'] },
        { title: 'Deep neural networks II', hours: 8, topics: ['Recurrent neurons and unrolling', 'Input and output sequences', 'Training RNNs and deep RNNs', 'LSTM and GRU cells'] },
        { title: 'Generative learning', hours: 8, topics: ['Data representations', 'Linear and stacked autoencoders', 'Variational autoencoders'] }
      ],
      textbooks: ['Simon J. D. Prince, Understanding Deep Learning, MIT Press, 2024'],
      references: ['C. Bishop and H. Bishop, Deep Learning: Foundations and Concepts, Springer, 2024', 'J. Dawani, Hands-On Mathematics for Deep Learning, Packt, 2020', 'Francois Chollet, Deep Learning with Python, 2nd ed., Manning, 2021'],
      evaluation: THEORY_EVAL
    },
    DLL: {
      code: 'AI24314', title: 'Deep Learning Lab', short: 'DL Lab', type: 'Lab', category: 'Programme core', credits: 1.5, color: 4,
      prereq: '',
      objectives: [], outcomes: [], modules: [], textbooks: [], references: [],
      note: 'The syllabus book has no course information sheet for this lab. It follows the Deep Learning theory course.',
      evaluation: LAB_EVAL
    },
    SML: {
      code: 'AI24373', title: 'Statistical Machine Learning', short: 'Stat ML', type: 'Theory', category: 'Programme elective', credits: 3, color: 1,
      prereq: 'Basic probability, linear algebra, basic machine learning',
      objectives: ['Understand probability, statistics and inference', 'Apply statistical methods in ML models', 'Analyse uncertainty with probabilistic frameworks', 'Design ML systems with statistical rigour'],
      outcomes: ['Apply probability distributions and statistical inference', 'Derive and apply maximum likelihood and Bayesian estimation', 'Model supervised and unsupervised problems probabilistically', 'Implement Expectation-Maximisation and Gaussian mixtures', 'Apply Bayesian reasoning and decision theory'],
      modules: [
        { title: 'Probability review', hours: 8, topics: ["Probability theory and Bayes' theorem", 'Random variables and distributions', 'Joint and marginal distributions', 'Correlation and covariance', 'Applications in ML'] },
        { title: 'Sampling and estimation', hours: 8, topics: ['Sampling', 'Maximum likelihood estimation', 'Hypothesis testing: t, z, chi-square, ANOVA', 'Confidence intervals', 'Bayesian estimation'] },
        { title: 'Regression and classification', hours: 8, topics: ['Regression and generalised linear models', 'Logistic regression', 'Cross-validation', 'Naive Bayes', 'Gaussian discriminant analysis, LDA, QDA', 'Bias-variance decomposition'] },
        { title: 'Unsupervised learning', hours: 8, topics: ['Gaussian mixture models', 'Expectation-Maximisation', 'Latent variable models', 'PCA and factor analysis', 'Hidden Markov models'] },
        { title: 'Bayesian methods', hours: 8, topics: ['Bayesian decision theory', 'Bayesian linear and logistic regression', 'Variational inference, ELBO, mean field', 'Markov chain Monte Carlo', 'Bayesian non-parametrics', 'Bayesian neural networks'] }
      ],
      textbooks: ['C. M. Bishop, Pattern Recognition and Machine Learning, Springer, 2006', 'K. P. Murphy, Machine Learning: A Probabilistic Perspective, MIT Press, 2012'],
      references: ['D. Barber, Bayesian Reasoning and Machine Learning, Cambridge, 2012', 'Hastie, Tibshirani, Friedman, The Elements of Statistical Learning, 2nd ed., Springer, 2009'],
      evaluation: [{ name: 'Mid semester exam', max: 25 }, { name: 'Quiz / assignment 1', max: 10 }, { name: 'Quiz / assignment 2', max: 10 }, { name: "Teacher's assessment", max: 5 }, { name: 'End semester exam', max: 50 }]
    },
    EC: {
      code: 'AI24361', title: 'Evolutionary Computing', short: 'Evo Computing', type: 'Theory', category: 'Programme elective', credits: 3, color: 5,
      prereq: '',
      objectives: ['Understand evolutionary algorithms and variants', 'Learn crossover and mutation operators', 'Apply selection schemes', 'Handle constraints', 'Use constraint handling on complex problems'],
      outcomes: ['Understand the foundation and applications of evolutionary algorithms', 'Classify and apply crossover and mutation', 'Design and apply selection schemes', 'Implement constraint handling', 'Solve multi-objective optimisation problems'],
      modules: [
        { title: 'Principles of evolutionary computation', hours: 8, topics: ['Optimisation and generalised formulation', 'Biological and artificial evolution', 'GA, EP, ES and GP', 'A simple evolutionary algorithm', 'Advantages and limitations'] },
        { title: 'Crossover and mutation operators', hours: 8, topics: ['One-point, multi-point, uniform crossover', 'Whole arithmetic recombination', 'Bit-flip mutation', 'Crossover and mutation rates', 'Real-valued recombination and mutation'] },
        { title: 'Selection schemes', hours: 8, topics: ['Roulette wheel and stochastic universal sampling', 'Boltzmann, rank and tournament selection', 'Selection pressure', 'Steady state and elitism', 'Termination', 'Combinatorial optimisation and TSP'] },
        { title: 'Constraint handling', hours: 8, topics: ['Constraint formulation', 'Penalty and repair methods', 'KKT conditions', "Deb's parameter-less method", 'Case studies'] },
        { title: 'Multi-objective optimisation', hours: 8, topics: ['Formulation', 'Dominance and Pareto optimality', 'Difference from single-objective', 'Approaches', 'Hybrid evolutionary and local search'] }
      ],
      textbooks: ['D. E. Goldberg, Genetic Algorithms in Search, Optimization and Machine Learning, Addison-Wesley, 2005'],
      references: ['Melanie Mitchell, An Introduction to Genetic Algorithms, MIT Press, 1996', 'K. Deb, Multi-objective Optimization using Evolutionary Algorithms, Wiley, 2001', 'Coello Coello, Lamont, Van Veldhuizen, Evolutionary Algorithms for Solving Multi-Objective Problems, Springer, 2007'],
      evaluation: THEORY_EVAL
    },
    ECL: {
      code: 'AI24362', title: 'Evolutionary Computing Lab', short: 'EC Lab', type: 'Lab', category: 'Programme elective', credits: 1.5, color: 5,
      prereq: '',
      objectives: ['Practise evolutionary algorithms and variants', 'Learn crossover and mutation operators', 'Apply selection schemes', 'Handle constraints on complex problems'],
      outcomes: ['Write basic evolutionary algorithms', 'Develop crossover and mutation operators', 'Develop selection schemes', 'Develop constraint handling', 'Code multi-objective optimisation problems'],
      modules: [
        { title: 'Evolutionary computation steps', labs: 3, topics: ['Programs on basic EC steps'] },
        { title: 'Crossover and mutation', labs: 3, topics: ['Compare operator efficiency on simple problems'] },
        { title: 'Selection schemes', labs: 2, topics: ['Selection schemes and performance', 'Complex combinatorial problems'] },
        { title: 'Constraint handling', labs: 2, topics: ['Penalty methods and KKT conditions'] },
        { title: 'Multi-objective optimisation', labs: 3, topics: ['Multi-objective and hybrid search programs'] }
      ],
      textbooks: ['L. A. Scardua, Applied Evolutionary Algorithms for Engineers Using Python, CRC Press, 2021'],
      references: ['Ivan Gridin, Learning Genetic Algorithms with Python, BPB'],
      evaluation: LAB_EVAL
    },
    OE3: {
      code: 'Open elective', title: 'Open Elective III', short: 'OE-3', type: 'Theory', category: 'Open elective', credits: 3, color: 6,
      prereq: '',
      objectives: [], outcomes: [], modules: [], textbooks: [], references: [],
      note: 'Choose your elective in Settings: DM, CNS, IAIF, M&I, IPE, ENDP or FL.',
      evaluation: THEORY_EVAL
    },
    COI: {
      code: 'MT24304', title: 'Constitution of India', short: 'COI', type: 'Theory', category: 'Mandatory, non-credit', credits: 0, color: 7,
      prereq: '',
      objectives: [], outcomes: [], modules: [], textbooks: [], references: [],
      note: 'A two-lecture, zero-credit course held online. The syllabus books give no course information sheet for it.',
      evaluation: []
    }
  };

  function project(code) {
    return {
      code: code, title: 'Project II', short: 'Project', type: 'Project', category: 'Programme core', credits: 2, color: 6, prereq: '',
      objectives: [], outcomes: [], modules: [], textbooks: [], references: [], evaluation: [],
      note: 'In the course structure for this semester. It has no timetable slot, so there is no attendance to mark here. Meet your supervisor.'
    };
  }
  COURSES.PRJ = project('CS24350');
  COURSES.PRJA = project('AI24350');

  COURSES.CG.beyond = ['Computer animation', 'Illumination models', 'Surface rendering'];
  COURSES.CGL.beyond = ['Multimedia software and tools'];

  var SOURCES = {
    CSE: 'https://bitmesra.ac.in/UploadedDocuments/admincse/files/BTECH-CSE-NEP%20CourseStructure2024-25.pdf',
    AIML: 'https://bitmesra.ac.in/Courses/deanugpg/DeptFiles/NEPb66ed6a2f17b47299b44d0a63dbd4f11_AI-ML.pdf'
  };

  /* [period, course, number of periods] for Monday (1) to Friday (5) */
  var BRANCHES = {
    CSE: {
      name: 'Computer Science and Engineering', room: 'SH-2',
      courses: ['ML', 'WSN', 'CG', 'ICS', 'OE3', 'COI', 'MLL', 'CGL', 'EMB', 'PRJ'],
      teachers: { ML: 'SCP', MLL: 'SCP', WSN: 'AN', CG: 'RSP', CGL: 'RSP', ICS: 'AJK', EMB: 'UPK', COI: 'KAS' },
      week: {
        1: [[1, 'MLL', 3], [4, 'COI']],
        2: [[2, 'ML'], [3, 'WSN'], [4, 'CG'], [6, 'ICS'], [7, 'OE3']],
        3: [[1, 'COI'], [2, 'CG'], [3, 'ML'], [4, 'OE3'], [5, 'CGL', 3]],
        4: [[2, 'ML'], [3, 'WSN'], [4, 'CG'], [5, 'ICS']],
        5: [[2, 'ICS'], [3, 'WSN'], [4, 'OE3'], [5, 'EMB', 3]]
      }
    },
    AIML: {
      name: 'Artificial Intelligence and Machine Learning', room: 'DS-3',
      courses: ['DL', 'SML', 'EC', 'ICS', 'OE3', 'COI', 'DLL', 'ECL', 'EMB', 'PRJA'],
      teachers: { DL: 'HA', DLL: 'HA', SML: 'NR', EC: 'RS', ECL: 'AN / RS', ICS: 'RTM', EMB: 'UPK', COI: 'KAS' },
      week: {
        1: [[2, 'DL'], [3, 'SML'], [4, 'COI'], [5, 'EMB', 3]],
        2: [[2, 'ICS'], [3, 'DL'], [4, 'SML'], [7, 'OE3']],
        3: [[1, 'COI'], [2, 'EC'], [3, 'DL'], [4, 'OE3'], [5, 'DLL', 3]],
        4: [[2, 'EC'], [3, 'SML'], [4, 'ICS']],
        5: [[2, 'ICS'], [3, 'EC'], [4, 'OE3'], [5, 'ECL', 3]]
      }
    }
  };

  /* Academic calendar for UG students, Spring 2027 (APO/2026-27/31, 6 November 2026).
     `noClass` days have no timetabled classes. */
  var EVENTS = [
    { from: '2026-12-15', to: '2027-01-03', type: 'admin', name: 'Course registration on the ERP portal' },
    { from: '2027-01-05', type: 'admin', name: 'Classes begin' },
    { from: '2027-01-30', to: '2027-02-01', type: 'activity', name: 'Annual Sports Meet (Mesra campus)' },
    { from: '2027-02-02', to: '2027-02-09', type: 'exam', name: 'First quiz' },
    { from: '2027-02-11', to: '2027-02-15', type: 'activity', name: 'Chetan Devraj cricket tournament (Mesra campus)' },
    { from: '2027-02-23', to: '2027-03-02', type: 'exam', name: 'Mid semester examination', noClass: true },
    { from: '2027-03-26', to: '2027-03-28', type: 'activity', name: 'BITOTSAV (Mesra campus)' },
    { from: '2027-04-01', to: '2027-04-08', type: 'exam', name: 'Assignment and second quiz' },
    { from: '2027-04-22', type: 'admin', name: 'Last day of classes' },
    { from: '2027-04-23', to: '2027-04-26', type: 'exam', name: 'Preparatory leave', noClass: true },
    { from: '2027-04-23', type: 'admin', name: 'Attendance shortage list displayed' },
    { from: '2027-04-24', type: 'admin', name: 'Internal assessment marks locked on ERP' },
    { from: '2027-04-27', to: '2027-05-06', type: 'exam', name: 'End semester examination', noClass: true },
    { from: '2027-05-10', type: 'admin', name: 'Last day to show end semester answer scripts' },
    { from: '2027-05-11', type: 'admin', name: 'End semester marks locked on ERP' },
    { from: '2027-05-17', type: 'admin', name: 'End semester result' },
    { from: '2027-05-19', to: '2027-05-21', type: 'admin', name: 'Registration for make-up examinations' },
    { from: '2027-05-24', to: '2027-05-28', type: 'exam', name: 'Make-up examination' },
    { from: '2027-06-01', type: 'admin', name: 'Last day to show make-up answer scripts' },
    { from: '2027-06-02', type: 'admin', name: 'Make-up marks locked on ERP' },
    { from: '2027-06-05', type: 'admin', name: 'Make-up examination result' }
  ];

  /* Institute holiday list for 2027 (Notice 30, 16 December 2026), the whole year.
     Optional holidays apply to staff only: classes run as usual. */
  var HOLIDAY_LIST = [
    ['2027-01-01', "New Year's Day"], ['2027-01-12', 'Sohrai', 'optional'], ['2027-01-14', 'Makar Sankranti'],
    ['2027-01-26', 'Republic Day'], ['2027-02-11', 'Basant Panchami'], ['2027-03-06', 'Maha Shivaratri'],
    ['2027-03-10', 'Eid-ul-Fitr'], ['2027-03-22', 'Holi'], ['2027-03-23', 'Holi'], ['2027-03-26', 'Good Friday'],
    ['2027-04-09', 'Sarhul'], ['2027-04-14', 'Dr. B. R. Ambedkar Jayanti'], ['2027-04-15', 'Rama Navami'],
    ['2027-04-19', 'Mahavir Jayanti'], ['2027-05-17', 'Eid-ul-Zoha'], ['2027-05-20', 'Buddha Purnima'],
    ['2027-06-16', 'Muharram'], ['2027-07-05', 'Rath Yatra'], ['2027-08-15', 'Independence Day / Id-e-Milad-un-Nabi'],
    ['2027-08-17', 'Raksha Bandhan', 'optional'], ['2027-08-25', 'Janmashtami'], ['2027-09-11', 'Karma Puja'],
    ['2027-09-17', 'Vishwakarma Puja', 'optional'], ['2027-10-02', 'Gandhi Jayanti'], ['2027-10-06', 'Durga Puja'],
    ['2027-10-07', 'Durga Puja'], ['2027-10-08', 'Durga Puja'], ['2027-10-09', 'Dussehra'], ['2027-10-29', 'Deepawali'],
    ['2027-10-30', 'Govardhan Puja', 'optional'], ['2027-11-04', 'Chhath Puja'], ['2027-11-05', 'Chhath Puja'],
    ['2027-11-14', 'Guru Nanak Jayanti'], ['2027-11-15', 'Birsa Jayanti / Jharkhand Foundation Day'], ['2027-12-25', 'Christmas']
  ];

  var DATA = {
    SOURCES: SOURCES, EVENTS: EVENTS, HOLIDAY_LIST: HOLIDAY_LIST,
    PERIODS: PERIODS, FACULTY: FACULTY, ELECTIVES: ELECTIVES, COURSES: COURSES, BRANCHES: BRANCHES,
    SEMESTER: { start: '2027-01-05', end: '2027-04-22', session: 'Spring 2027' }
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = DATA;
  else root.SEM = DATA;
})(this);
