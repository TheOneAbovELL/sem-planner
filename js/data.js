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
    ARV: 'Dr. Amit Raghuvanshi',
    A: 'Dr. Anish',
    ADS: 'Dr. Adeeshree',
    AH: 'Dr. Asif Hassan',
    AS: 'Dr. Ashish',
    ASM: 'Dr. Angshuman Mandal',
    BM: 'Ms. Bandana Mahto',
    CK: 'Dr. Chandan Kumar',
    DPK: 'Dr. Debapriya Patra Karmakar',
    KSW: 'Dr. Kumari Sweta',
    MVNK: 'Dr. M. V. N. Krishna',
    ND: 'Naren Das',
    PA: 'Dr. Pulakraj Aryan',
    RKB: 'Dr. Ritesh Kr Bahdai',
    RSA: 'Dr. Ravi Shankar Anand',
    SA: 'Mrs. Shalini Agarwal',
    SHK: 'Dr. Shradha Kishore',
    SK: 'Shri Sanjay Kumar',
    SKC: 'Dr. S. K. Chaubey',
    SKP: 'Dr. Sudipta Kishore Pradhan',
    SM: 'Dr. Soumen Mandal',
    SP: 'Dr. Shipra',
    SWK: 'Dr. Sweta Kumari'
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
    { code: 'MOOC', online: true, courseCode: { AIML: 'AIMC302', ECE: 'MO24303', EEE: 'MO24303', ME: 'MO24303', CE: 'MO24303' } }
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

  var ECE_LAB_EVAL = [
    { name: 'Attendance', max: 12 },
    { name: 'Day-to-day performance', max: 6 },
    { name: 'Lab viva', max: 20 },
    { name: 'Lab file', max: 12 },
    { name: 'Lab quiz I', max: 10 },
    { name: 'Lab quiz II', max: 10 },
    { name: 'Lab performance test', max: 30 }
  ];
  var CE_LAB_EVAL = [
    { name: 'Lab journal', max: 30 },
    { name: 'Lab quizzes', max: 20 },
    { name: 'Progressive viva', max: 20 },
    { name: 'End semester exam', max: 30 }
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

  COURSES.DSP = {
      code: "EC24351", title: "Digital Signal Processing", short: "DSP", type: "Theory", category: "Programme core", credits: 4, color: 1, prereq: "Signals and Systems", objectives: ["Understand signals and systems in the frequency and Z domains", "Develop transfer functions and structures of digital systems", "Design and apply analog filters", "Design and implement digital FIR and IIR filters", "Understand multirate processing and spectrum estimation"], outcomes: ["Use DFT, FFT and z-transform for discrete-time systems", "Comprehend FIR and IIR structures", "Understand analog and digital filter characteristics and transformations", "Design digital filters with IIR and FIR techniques", "Apply DSP to advanced applications"],
      modules: [
        {"title": "Discrete-time signals and systems", "hours": 8, "topics": ["Difference equations", "LTI systems in the Z-domain", "LTI system as frequency selective filter", "Inverse system", "Periodic convolution", "FFT: decimation in time and frequency", "Overlap add and save"]},
        {"title": "Digital filter structures", "hours": 8, "topics": ["Direct form I and II", "Cascade and parallel", "Ladder realisation", "Lattice structure", "Coefficient quantisation", "Truncation and round-off effects"]},
        {"title": "Filter approximations and transformations", "hours": 8, "topics": ["Ideal analog response approximations", "Butterworth filter", "Chebyshev type I and II", "Elliptic filters", "Frequency transformation in analog and digital domains"]},
        {"title": "Design of IIR and FIR filters", "hours": 8, "topics": ["Impulse invariance method", "Matched Z-transformation", "Bilinear transformation", "Symmetric and anti-symmetric FIR filters", "Windows and frequency sampling", "Optimum equiripple design", "FIR vs IIR"]},
        {"title": "Multirate DSP", "hours": 8, "topics": ["Decimators and interpolators", "Sampling rate conversion", "Multistage decimator and interpolator", "Polyphase filters", "Spectrum estimation", "TMS C6X DSP processor"]}
      ],
      textbooks: ["John G. Proakis, Dimitris G. Manolakis, Digital Signal Processing: Principles, Algorithms and Applications, Pearson", "Alan V. Oppenheim, Ronald W. Schafer, Digital Signal Processing, PHI", "S. K. Mitra, Digital Signal Processing: A Computer-Based Approach, TMH, 2001"], references: ["A. Antoniou, Digital Filter Design, McGraw-Hill"],
      evaluation: THEORY_EVAL
  };
  COURSES.DSPL = {
      code: "EC24352", title: "Digital Signal Processing Lab", short: "DSP Lab", type: "Lab", category: "Programme core", credits: 1, color: 1, prereq: "Signals and Systems", objectives: ["Implement convolution and correlation in MATLAB", "Design systems and analyse them in the transform domain", "Design FIR and IIR filters", "Build MATLAB code and run it on a DSP processor", "Apply signal processing to applications"], outcomes: ["Use MATLAB for signal processing", "Design and analyse digital systems in the transform domain", "Design and implement FIR and IIR filters", "Solve signal processing problems in MATLAB", "Implement techniques on a DSP processor"],
      modules: [
        {"title": "List of experiments", "labs": 15, "topics": ["Familiarisation with MATLAB: unit sample, unit step, ramp, exponential and sine/cosine sequences", "Discrete-time signal from an analog signal using the sampling theorem, and the aliasing effect", "Verify linearity and time-invariance of LTI systems", "Linear convolution and correlation of two finite sequences", "Inverse Z-transform by partial fractions and stability test", "Cascade realisation of linear-phase FIR and IIR transfer functions", "Circular convolution of two periodic sequences", "N-point DFT and FFT in MATLAB and on a TMS DSP processor", "Design a digital filter (LP/HP/BP) and evaluate it", "Decimation, interpolation and sampling rate conversion", "Linear convolution on a TMS DSP processor in C or assembly", "Digital filter (LP/HP/BP) on a TMS DSP processor", "Optional: analog to digital frequencies using bilinear transformation", "Optional: design a Butterworth filter (LP, HP, BP, BR)", "Optional: design a Chebyshev filter (LP, HP, BP, BR)"]}
      ],
      textbooks: ["Rudra Pratap, Getting Started with MATLAB, Oxford", "Sanjit K. Mitra, Digital Signal Processing: A Computer-Based Approach, McGraw-Hill", "B. Venkataramani and M. Bhaskar, Digital Signal Processors, Tata McGraw-Hill"], references: ["Vinay K. Ingle and John G. Proakis, Digital Signal Processing using MATLAB, Cengage"],
      evaluation: ECE_LAB_EVAL
  };
  COURSES.CSY = {
      code: "EC24353", title: "Control Systems", short: "Control", type: "Theory", category: "Programme core", credits: 4, color: 2, prereq: "Mathematics, Signals and Systems", objectives: ["Understand control systems and their types", "Represent linear systems with transfer functions", "Explain system modelling", "Analyse behaviour in the time domain", "Analyse systems in the frequency domain"], outcomes: ["Understand control systems and their types", "Represent linear systems with transfer functions", "Explain system modelling", "Analyse linear and nonlinear behaviour in the time domain", "Analyse systems in the frequency domain"],
      modules: [
        {"title": "Introduction", "hours": 6, "topics": ["Examples and components of control systems", "Open and closed loop", "Effect of feedback", "Classification of control systems", "Mechanical and electrical analogy"]},
        {"title": "Components, block diagrams and signal flow graphs", "hours": 10, "topics": ["Sensors and encoders", "Potentiometer, tachometer, synchros", "Block diagram reduction", "Signal flow graph algebra", "Gain formula"]},
        {"title": "Time response and root locus", "hours": 8, "topics": ["Transient and steady state response", "Error constants", "Stability", "Dominant poles", "Root locus construction", "Root sensitivity and contours", "Transportation lag"]},
        {"title": "State variables", "hours": 10, "topics": ["State-space models", "State equations and transfer functions", "State transition matrix", "Controllability and observability", "State observers", "Pole placement", "P, PI, PD, PID controllers"]},
        {"title": "Bode analysis and frequency domain tools", "hours": 6, "topics": ["Frequency response specifications", "Bode plot and stability", "Compensation design", "Nyquist criterion", "Constant M and N circles", "Nichols chart"]}
      ],
      textbooks: ["I. J. Nagrath and M. Gopal, Control Systems Engineering, 4th ed., New Age", "K. Ogata, Modern Control Engineering, 3rd ed., Pearson"], references: ["Norman Nise, Control Systems Engineering, 4th ed., Wiley", "Graham C. Goodwin, Control System Design, PHI", "B. C. Kuo, Automatic Control Systems, 7th ed., PHI"],
      evaluation: [{ name: 'Mid semester exam', max: 25 }, { name: 'Quiz 1', max: 10 }, { name: 'Quiz 2', max: 10 }, { name: "Teacher's assessment", max: 5 }, { name: 'End semester exam', max: 50 }]
  };
  COURSES.ESY = {
      code: "EC24355", title: "Embedded Systems", short: "Embedded", type: "Theory", category: "Programme core", credits: 3, color: 3, prereq: "Microprocessors", objectives: ["Understand hardware-software co-design and integration", "Know microcontroller and processor architectures", "Design and implement systems using FPGA and IoT", "Implement UART, I2C, SPI, CAN and interface peripherals", "Design and simulate on FPGA platforms"], outcomes: ["Explain embedded design principles and co-design", "Program microcontrollers with peripherals and protocols", "Evaluate interfacing needs of sensors and actuators", "Assess performance using RTOS features", "Build applications with FPGA and IoT"],
      modules: [
        {"title": "Introduction to embedded systems", "hours": 8, "topics": ["Definition and characteristics", "Design metrics and challenges", "8051 microcontroller and instruction set", "Timers and counters", "Watchdog timer and RTC", "Interrupt handling"]},
        {"title": "ARM interconnect interface", "hours": 8, "topics": ["ARM processor architecture", "AMBA overview", "AHB and APB", "AXI channels, pipelining, bursts", "ACE and CHI"]},
        {"title": "Interfacing and communication protocols", "hours": 8, "topics": ["PWM interface", "Bus arbitration", "I2C and SPI", "CAN, Ethernet and Wi-Fi"]},
        {"title": "Real-time operating systems", "hours": 8, "topics": ["RTOS architecture and kernel", "Task scheduling and multitasking", "Inter-process communication", "Synchronisation and deadlock", "FreeRTOS and VxWorks"]},
        {"title": "FPGA-based embedded systems", "hours": 8, "topics": ["FPGA architecture", "Mux, decoder, ALU, adder, SSD, counter, register", "IoT interfacing"]}
      ],
      textbooks: ["Mazidi Muhammad Ali, The 8051 Microcontroller and Embedded Systems: Using Assembly and C, 2nd ed., Pearson", "Jonathan W. Valvano, Embedded Systems: Introduction to ARM Cortex-M Microcontrollers, 5th ed., CreateSpace", "Rajkamal, Embedded Systems: Architecture, Programming, and Design, 3rd ed., TMH"], references: ["James K. Peckol, Embedded Systems: A Contemporary Design Tool, 2nd ed., Wiley", "Santanu Chattopadhyay, Embedded System Design, 2nd ed., PHI", "Lyla B. Das, Embedded Systems: An Integrated Approach, 1st ed., Pearson"],
      evaluation: THEORY_EVAL
  };
  COURSES.ESL = {
      code: "EC24356", title: "Embedded Systems Lab", short: "Embedded Lab", type: "Lab", category: "Programme core", credits: 1, color: 3, prereq: "Microprocessors", objectives: ["Understand hardware-software design and integration", "Program microcontrollers", "Interface sensors, actuators and communication modules", "Work with UART, SPI and I2C", "Build systems on FPGA platforms"], outcomes: ["Integrate hardware and software into a working system", "Write microcontroller programs for embedded tasks", "Design peripheral interfacing solutions", "Implement and evaluate communication protocols", "Construct digital systems with FPGA and HDL"],
      modules: [
        {"title": "List of experiments", "labs": 8, "topics": ["Arduino basics: blink an LED; control LEDs and read push buttons", "Seven-segment display, also driven from an external keyboard", "DC or servo motor speed control with PWM; temperature or potentiometer through the ADC on a 16 x 2 LCD", "Temperature, humidity or RTC module over I2C; log sensor data to an SD card over SPI", "Wireless link with ZigBee or Bluetooth; send sensor data with ESP8266 or ESP32", "Multiple tasks with an RTOS such as FreeRTOS", "Design a 4-bit ALU on the FPGA board", "Design a pre-settable 8-bit counter on the FPGA board"]}
      ],
      textbooks: ["Mazidi Muhammad Ali, The 8051 Microcontroller and Embedded Systems: Using Assembly and C, 2nd ed., Pearson", "Jonathan W. Valvano, Embedded Systems: Introduction to ARM Cortex-M Microcontrollers, 5th ed., CreateSpace", "Rajkamal, Embedded Systems: Architecture, Programming, and Design, 3rd ed., TMH"], references: ["James K. Peckol, Embedded Systems: A Contemporary Design Tool, 2nd ed., Wiley", "Santanu Chattopadhyay, Embedded System Design, 2nd ed., PHI", "Lyla B. Das, Embedded Systems: An Integrated Approach, 1st ed., Pearson"],
      evaluation: ECE_LAB_EVAL
  };
  COURSES.FOC = {
      code: "EC24357", title: "Fiber Optic Communication", short: "Fiber Optics", type: "Theory", category: "Programme elective", credits: 3, color: 4, prereq: "Basic Electronics, Electronic Devices, Communication", objectives: ["Learn generations, link elements, losses and dispersion", "Identify couplers and optical sources", "Identify photodiodes and receivers, link power budget and dispersion limits", "Understand WDM, optical amplifiers and switching", "Understand network topologies and nonlinear effects"], outcomes: ["Understand fibers, sources and photodetectors", "Understand receivers, couplers, switches and amplifiers", "Evaluate attenuation, dispersion and loss budget", "Comprehend WDM, optical networks and nonlinear scattering", "Design fiber optic systems"],
      modules: [
        {"title": "Fibers and propagation", "hours": 8, "topics": ["Generations of optical communication", "Fiber types and parameters", "Materials and fabrication", "Ray analysis in step and graded index fibers", "Modes and power flow", "Attenuation and dispersion"]},
        {"title": "Optical sources and coupling", "hours": 8, "topics": ["LED and laser diode structures", "Operating and modulation characteristics", "Source to fiber coupling", "Lensing", "Splicing and OTDR"]},
        {"title": "Detectors and link design", "hours": 8, "topics": ["PIN and avalanche photodiodes", "Detector noise and response time", "Receiver configuration", "Pre-amplifier design", "Link power and rise time budget"]},
        {"title": "Optical components and amplifiers", "hours": 8, "topics": ["Optical switches and 2x2 couplers", "WDM and DWDM", "SOA and EDFA", "Fiber Bragg grating", "Add/drop multiplexer", "Wavelength converters"]},
        {"title": "Optical networks", "hours": 8, "topics": ["SONET/SDH and rings", "All optical WDM networks", "Single-hop and multi-hop", "Nonlinear effects: SRS, SBS, SPM", "Solitons"]}
      ],
      textbooks: ["G. Keiser, Optical Fiber Communications, 3rd ed., McGraw Hill", "J. M. Senior, Optical Fiber Communication, 2nd ed., PHI", "Walter Goralski, Optical Networking and WDM, Tata McGraw-Hill"], references: ["Ghatak and Thyagarajan, Introduction to Fiber Optics, Cambridge", "J. H. Franz and V. K. Jain, Optical Communications, Narosa", "Harold Kolimbiris, Fiber Optics Communication, Pearson", "B. P. Pal, Fundamentals of Fiber Optics in Telecommunication and Sensor Systems, New Age", "B. Mukherjee, Optical Communication Networks, McGraw Hill"],
      evaluation: THEORY_EVAL
  };
  COURSES.FOCL = {
      code: "EC24358", title: "Fiber Optic Communication Lab", short: "Fiber Lab", type: "Lab", category: "Programme elective", credits: 1, color: 4, prereq: "Basic Electronics, Electronic Devices, Communication", objectives: ["Demonstrate analog and digital fiber links", "Measure attenuation, coupling loss and numerical aperture", "Inspect modulation formats", "Design fibers and characterise optical amplifiers", "Realise wavelength division multiplexing"], outcomes: ["Measure optical fiber parameters", "Choose modulation for short and long-haul links", "Apply multiplexing and coding", "Design FBGs and characterise amplifiers", "Design a Mach-Zehnder electro-optic modulator"],
      modules: [
        {"title": "List of experiments", "labs": 12, "topics": ["Characteristics of an LED source and a photodetector", "Numerical aperture and attenuation of a plastic fiber", "PWM and PPM in a fiber link", "Digital time division multiplexing and framing", "Manchester coding and decoding in a fiber link", "Bit error rate and eye pattern", "Wavelength division multiplexing and de-multiplexing", "Excite LP modes and find power distribution using BeamProp", "Mach-Zehnder electro-optic modulator using BeamProp", "Manchester coding using OptiSystem", "Design of FBG and long period grating using GratingMOD", "Characterisation of an erbium doped fiber amplifier"]}
      ],
      textbooks: ["G. Keiser, Optical Fiber Communications, 3rd ed., McGraw Hill"], references: ["Ghatak and Thyagarajan, Introduction to Fiber Optics, Cambridge"],
      evaluation: ECE_LAB_EVAL
  };
  COURSES.WC = {
      code: "EC24359", title: "Wireless Communication", short: "Wireless", type: "Theory", category: "Programme elective", credits: 3, color: 4, prereq: "Analog and Digital Communication", objectives: ["Understand wireless systems and the EM spectrum", "Know wireless systems and standards", "Know wireless networks and their applications", "Understand channels, propagation and impairment removal", "Evaluate coding, diversity, combining and AI enabled networks"], outcomes: ["Demonstrate understanding of wireless systems and spectrum", "Explain wireless systems and standards", "Explain wireless networks and applications", "Explain channels, propagation and impairment removal", "Evaluate coding, diversity and combining techniques"],
      modules: [
        {"title": "Introduction to wireless communication", "hours": 6, "topics": ["Overview and history", "Future vision", "EM spectrum", "Basic components"]},
        {"title": "Systems and standards", "hours": 10, "topics": ["Satellite communication", "GPS", "Paging and cordless phone", "Wireless local loop", "RFID", "Cellular generations"]},
        {"title": "Wireless networks", "hours": 10, "topics": ["WPAN: Bluetooth, UWB, ZigBee", "WLAN and IEEE 802.11", "WiMAX", "Ad-hoc networks", "AI enabled wireless networks"]},
        {"title": "Propagation and fading", "hours": 7, "topics": ["Noise and interference", "Propagation mechanisms", "Channel models", "Fading environment", "Channel classification"]},
        {"title": "Impairment removal techniques", "hours": 7, "topics": ["Diversity and combining (SC, TC, MRC, EGC)", "Equalisation", "Channel coding", "Multicarrier systems"]}
      ],
      textbooks: ["Sanjay Kumar, Wireless Communication: The Fundamental and Advanced Concepts, River Publishers, 2015"], references: ["Vijay K. Garg, Wireless Communications and Networks, Morgan Kaufmann, 2009", "Simon Haykin and Michael Moher, Modern Wireless Communications, Pearson, 2005"],
      evaluation: THEORY_EVAL
  };
  COURSES.WCL = {
      code: "EC24360", title: "Wireless Communication Lab", short: "Wireless Lab", type: "Lab", category: "Programme elective", credits: 1, color: 4, prereq: "Communication", objectives: ["Design wired and wireless networks in a simulator", "Evaluate mobility in ad hoc and infrastructure modes", "Compare routing protocols and multicasting", "Examine wireless sensor network hardware", "Set up a 5G NR private network"], outcomes: ["Design wired and wireless networks", "Analyse the impact of mobility", "Compare routing protocols such as AODV and DYMO", "Examine RFID and sensor network hardware", "Configure a 5G NR private network"],
      modules: [
        {"title": "List of experiments", "labs": 18, "topics": ["Wired and wireless packet flow in QualNet", "Ad hoc and infrastructure mode scenarios in QualNet", "Effect of mobility on data transfer in ad hoc mode", "Effect of mobility on throughput in infrastructure mode", "Compare AODV and DYMO routing", "VoIP with H.323 in infrastructure mode", "Multicasting in wired and wireless scenarios", "Analog sensors with the Scientech 2311 sensor network setup", "Read temperature and light sensors with SENSnuts", "Convolutional encoding with hard and soft decision Viterbi decoding", "Test applications of an RFID system", "Set up a 5G NR private network", "Optional: PN sequence, Gold code and DSSS", "Optional: GPS position and survey plotting", "Optional: link two ZigBee modules", "Optional: AWGN samples from an SDR receiver", "Optional: hand-off power levels in a virtual lab", "Optional: level based routing multi-hop network in SENSnuts"]}
      ],
      textbooks: ["Vijay K. Garg, Wireless Communications and Networks, Morgan Kaufmann, 2009"], references: ["Theodore S. Rappaport, Wireless Communication: Principles and Practice, 2nd ed., PHI, 2006", "Lab manuals for each experiment"],
      evaluation: ECE_LAB_EVAL
  };
  COURSES.EM = {
      code: "EC24361", title: "Electronic Measurements", short: "Measurements", type: "Theory", category: "Programme elective", credits: 3, color: 4, prereq: "Basic Electronics", objectives: ["Understand measurement, calibration, standards, errors and characteristics", "Analyse AC and DC bridges", "Measure non-electrical parameters with transducers", "Explain analog instruments", "Demonstrate digital instruments"], outcomes: ["Find errors and explain static and dynamic characteristics", "Balance bridge networks to find unknowns", "Measure non-electrical parameters with transducers", "Explain PMMC and moving iron instruments and design multi-range meters", "Summarise digital instruments"],
      modules: [
        {"title": "Measurement fundamentals", "hours": 8, "topics": ["Methods of measurement", "Generalised measurement system", "Static characteristics", "Errors and calibration", "Accuracy and precision", "Linearity, hysteresis, resolution", "Loading effects"]},
        {"title": "DC and AC bridges", "hours": 8, "topics": ["Wheatstone and Kelvin double bridge", "Maxwell, Hay, Anderson, Schering, Wien bridges", "Errors, shielding and grounding", "Q meter"]},
        {"title": "Transducers", "hours": 8, "topics": ["Classification", "Strain gauge, POT, thermistor, RTD", "Capacitive, piezoelectric, thermocouple", "LVDT and RVDT", "Digital and optical transducers", "Pressure, level, flow and temperature"]},
        {"title": "Analogue instruments", "hours": 8, "topics": ["PMMC and moving iron", "DC ammeter and voltmeter", "Series and shunt ohmmeter", "Electronic voltmeter", "Chopper type DC amplifier"]},
        {"title": "Digital instruments", "hours": 8, "topics": ["Sample-and-hold circuit", "Digital voltmeter and multimeter", "Frequency meter", "Sampling and storage oscilloscopes", "DSO"]}
      ],
      textbooks: ["A. K. Sawhney, Electrical and Electronic Measurements and Instrumentation", "Helfrick and Cooper, Modern Electronic Instrumentation and Measurement Techniques"], references: ["H. S. Kalsi, Electronic Instrumentation"],
      evaluation: THEORY_EVAL
  };
  COURSES.EML = {
      code: "EC24362", title: "Measurements and Instrumentation Lab", short: "M&I Lab", type: "Lab", category: "Programme elective", credits: 1, color: 4, prereq: "Basic Electronics, Digital System Design", objectives: ["Practise measurement of flow, level and vibration", "Demonstrate actuators", "Use LabVIEW for virtual instrumentation", "Program PLCs for real-time control", "Demonstrate controller tuning"], outcomes: ["Demonstrate measuring techniques", "Actuate control signals for valves", "Design instruments in LabVIEW", "Program a PLC for an application", "Schematise industrial control loops"],
      modules: [
        {"title": "List of experiments", "labs": 12, "topics": ["Temperature with RTD, thermocouple or thermistor", "Pressure with a strain gauge", "Torque with a load cell", "Displacement with an LVDT", "Speed with photo-reflective and magnetic pickups", "Vibration with a piezoelectric accelerometer", "Calibrate pressure instruments with a dead weight tester", "AND/OR logic on a pneumatic trainer", "Flow measurement and control with orifice, U-tube manometer and rotameter", "Level measurement and control with capacitive sensors", "Logic gates and lift control on a PLC trainer", "Logic gates, CRO and function generator in LabVIEW"]}
      ],
      textbooks: ["Krishna Kant, Computer-Based Industrial Control, PHI", "Curtis D. Johnson, Process Control Instrumentation Technology, Pearson"], references: ["D. Patranabis, Sensors and Transducers, 2nd ed."],
      evaluation: ECE_LAB_EVAL
  };
  COURSES.PSA = {
      code: "EE24351", title: "Power System Analysis", short: "Power Systems", type: "Theory", category: "Programme core", credits: 3, color: 1, prereq: "Basics of Electrical Engineering, Power System Transmission and Distribution", objectives: ["Describe power systems by single line, impedance and reactance diagrams", "Explain steady state operation and solve load flow numerically", "Demonstrate symmetrical fault conditions", "Evaluate unsymmetrical faults with sequence networks", "Analyse stability and ways to improve it"], outcomes: ["Outline per unit representation", "Apply and compare load flow methods", "Solve symmetrical short circuits", "Build sequence networks for unsymmetrical faults", "Solve stability problems and recommend remedies"],
      modules: [
        {"title": "Power system representation", "hours": 8, "topics": ["Components", "Single line diagram", "Per unit system", "Transformers in per unit", "Reactance and impedance diagrams"]},
        {"title": "Load flow analysis", "hours": 10, "topics": ["Types of buses", "Ybus formulation", "Load flow equations", "Gauss-Seidel and Newton-Raphson", "Sparsity and Gaussian elimination"]},
        {"title": "Symmetrical short circuits", "hours": 6, "topics": ["Synchronous machine on no load", "Loaded synchronous machine", "Thevenin equivalent", "Z-bus formulation"]},
        {"title": "Symmetrical components and unsymmetrical faults", "hours": 10, "topics": ["Transformation", "Phase shift in star-delta", "Sequence impedances and networks", "Single line to ground", "Double line to ground", "Line to line"]},
        {"title": "Power system stability", "hours": 6, "topics": ["Swing equation", "Small disturbance response", "Power angle equation", "Equal area criterion", "Improving transient stability"]}
      ],
      textbooks: ["Olle I. Elgerd, Electric Energy Systems Theory: An Introduction, McGraw Hill", "Grainger and Stevenson, Power System Analysis, Tata McGraw Hill"], references: ["Nagrath and Kothari, Modern Power System Analysis, McGraw Hill, 2003", "C. L. Wadhwa, Electrical Power Systems, New Age, 2005"],
      evaluation: THEORY_EVAL
  };
  COURSES.ED = {
      code: "EE24353", title: "Electric Drives", short: "Drives", type: "Theory", category: "Programme core", credits: 3, color: 2, prereq: "Principles of Electrical Engineering, Electrical Machines, Power Electronics", objectives: ["Explain the components of an electric drive", "Describe electromechanical dynamics", "Choose a drive for an application", "Size the motor and develop closed loop control", "Plan and design complex power electronic drives"], outcomes: ["Define performance parameters of drives", "Model drive dynamics", "Analyse stability and dynamic performance", "Evaluate cost, efficiency and merit", "Design innovative drive systems"],
      modules: [
        {"title": "Introduction to electrical drives", "hours": 6, "topics": ["Parts of drives", "AC and DC drives", "Torque equations", "Multi-quadrant operation", "Equivalent parameters", "Load torques", "Steady state stability", "Load equalisation"]},
        {"title": "Motor rating and control", "hours": 6, "topics": ["Thermal model", "Duty classes", "Selection and rating", "Open and closed loop control", "Speed and current sensing"]},
        {"title": "DC motor drives", "hours": 6, "topics": ["Performance and starting", "Electric braking", "Converter controlled drives", "Single and three phase converters", "Dual converter", "Chopper drives", "Closed loop control"]},
        {"title": "Induction motor drives", "hours": 12, "topics": ["Phase controlled drives", "Starting and braking", "Stator voltage and rotor resistance control", "Slip power recovery", "Scalar and V/Hz control", "VSI with PWM", "CSI drives"]},
        {"title": "Synchronous motor drives", "hours": 5, "topics": ["Starting, pull-in and braking", "Variable speed drives", "PMAC machine control", "Closed loop speed control"]}
      ],
      textbooks: ["G. K. Dubey, Fundamentals of Electrical Drives, Narosa", "R. Krishnan, Electric Motor Drives: Modeling, Analysis and Control"], references: ["S. K. Bhattacharya and Brijinder Singh, Control of Electrical Machines", "Mukhtar Ahmad, Industrial Drives and Control", "S. K. Pillai, A First Course on Electrical Drives", "M. Chilikin, Electric Drives", "C. L. Wadhwa, Generation, Distribution and Utilization of Electrical Energy"],
      evaluation: THEORY_EVAL
  };
  COURSES.MLE = {
      code: "EE24383", title: "Machine Learning", short: "ML", type: "Theory", category: "Programme elective", credits: 3, color: 3, prereq: "MA 103 Mathematics I, MA 107 Mathematics II", objectives: ["Explain learning from data", "Design and implement learning algorithms", "Summarise techniques for program synthesis", "Apply ML to electrical engineering problems", "Develop hybrid models"], outcomes: ["Judge which algorithms suit the data", "Assess the state of the art", "Comprehend algorithms for knowledge discovery", "Formulate and solve practical ML problems", "Develop new hybrid models"],
      modules: [
        {"title": "Introduction", "hours": 10, "topics": ["Concept learning", "General-to-specific ordering", "Version spaces", "Inductive bias", "Over-fitting", "Cross-validation", "Applications"]},
        {"title": "Probabilistic models", "hours": 8, "topics": ["Maximum likelihood and MAP", "Bayes classifiers", "Minimum description length", "Bayesian networks and inference", "Structure learning"]},
        {"title": "Supervised learning", "hours": 10, "topics": ["Decision trees", "k-Nearest neighbour", "Support vector machines", "Kernel methods", "Neural networks and back-propagation", "Boosting, bagging, random forest"]},
        {"title": "Unsupervised learning", "hours": 10, "topics": ["K-means", "Hierarchical clustering", "Fuzzy C-means", "Gaussian mixtures", "EM algorithm", "Hidden Markov models"]},
        {"title": "Computational learning theory", "hours": 8, "topics": ["PAC learning", "Sample complexity", "Training complexity", "VC dimension", "Reinforcement learning"]}
      ],
      textbooks: [], references: ["Tom Mitchell, Machine Learning, McGraw Hill, 1997", "Christopher M. Bishop, Pattern Recognition and Machine Learning, Springer, 2006", "Duda, Hart, Stork, Pattern Classification, Wiley, 2006", "E. Alpaydin, Introduction to Machine Learning, PHI, 2006"],
      evaluation: THEORY_EVAL
  };
  COURSES.ACT = {
      code: "EE24387", title: "Applied Control Theory", short: "Applied Control", type: "Theory", category: "Programme elective", credits: 3, color: 4, prereq: "Basic Electrical Engineering, physical system theory, control system fundamentals", objectives: ["Acquaint with state variables", "Model linear and nonlinear systems", "Design control problems", "Learn adaptive control", "Understand nonlinearity in control"], outcomes: ["Find the ABCD parameters of a system", "Solve pole placement design", "Simulate and analyse control problems", "Handle nonlinearity in design", "Design a control topology for a system"],
      modules: [
        {"title": "State variables", "hours": 9, "topics": ["State-space models", "State equations and transfer functions", "State transition matrix", "Transfer matrix", "Linear discrete-time systems"]},
        {"title": "Controllability and observability", "hours": 9, "topics": ["Controllable and observable state models", "Discrete-time systems"]},
        {"title": "State variable feedback", "hours": 9, "topics": ["Asymptotic state observers", "Pole placement design"]},
        {"title": "Optimal control and stability", "hours": 9, "topics": ["Performance indices", "Optimal control problems", "Parameter optimisation", "Lyapunov direct method", "Popov criterion"]},
        {"title": "Nonlinear and adaptive control", "hours": 9, "topics": ["Common nonlinearities", "Linearisation", "Describing function", "Phase plane", "Adaptive controllers", "Plant identification"]}
      ],
      textbooks: ["I. J. Nagrath and M. Gopal, Control Systems Engineering"], references: ["M. Gopal, Modern Control System Theory", "K. Ogata, Modern Control Engineering", "N. K. Sinha, Control Systems"],
      evaluation: THEORY_EVAL
  };
  COURSES.RE = {
      code: "ME24311", title: "Robotics Engineering", short: "Robotics", type: "Theory", category: "Programme core", credits: 4, color: 1, prereq: "", objectives: ["Treat different robot types rigorously", "Lay the mathematics behind industrial robot design", "Understand robot limitations and safe handling", "Present real engineering applications"], outcomes: ["Explain degrees of freedom, transformations, homogeneous coordinates and Euler angles", "Solve forward and inverse kinematics with Denavit-Hartenberg", "Use the Jacobian for statics, velocity and acceleration", "Derive equations of motion and assess trajectory control", "Design control strategies and integrate robots such as PUMA and SCARA"],
      modules: [
        {"title": "Kinematics of serial robots", "hours": 9, "topics": ["Degrees of freedom", "Transformation matrices and homogeneous coordinates", "Composite and arbitrary axis rotation", "Euler angles", "Denavit-Hartenberg representation", "Forward kinematics"]},
        {"title": "Inverse kinematics and Jacobian", "hours": 9, "topics": ["Geometrical and algebraic approach", "Velocity analysis", "Acceleration analysis", "Jacobian in statics", "Gravity compensation"]},
        {"title": "Dynamics of serial robots", "hours": 9, "topics": ["Lagrange-Euler formulation", "Newton-Euler approach", "Motion equations", "Inverse and forward dynamics"]},
        {"title": "Trajectory planning and control", "hours": 9, "topics": ["Cartesian and joint space trajectories", "Cubic trajectory", "Feedback control", "Second order systems", "Single joint control"]},
        {"title": "Parallel robots and applications", "hours": 9, "topics": ["Parallel robot structures", "Inverse kinematics of parallel robots", "PUMA and SCARA", "System integration", "Industrial applications"]}
      ],
      textbooks: ["Subir Kumar Saha, Introduction to Robotics, TMH, 2014", "John J. Craig, Introduction to Robotics, Pearson, 2011", "J. P. Merlet, Parallel Robots, Springer, 2006"], references: ["Dilip K. Pratihar, Fundamentals of Robotics, Narosa, 2016", "Fu, Gonzalez, Lee, Robotics: Control, Sensing, Vision and Intelligence, McGraw-Hill, 1987", "Bruno Siciliano and Oussama Khatib, Handbook of Robotics, Springer, 2016", "Saeed B. Niku, An Introduction to Robotics, Prentice-Hall, 2001"],
      evaluation: THEORY_EVAL
  };
  COURSES.AE = {
      code: "ME24309", title: "Automobile Engineering", short: "Automobile", type: "Theory", category: "Programme core", credits: 4, color: 2, prereq: "", objectives: ["Know the basics of automobiles", "Understand automotive systems and subsystems", "Keep up with developments"], outcomes: ["Understand vehicle systems and their interactions", "Solve vehicle dynamics problems", "Apply electrical and electronic concepts to automotive systems", "Solve design and reliability problems", "Investigate emerging technologies"],
      modules: [
        {"title": "Introduction, chassis and body", "hours": 9, "topics": ["Definition and classification", "Requirements of motor vehicles", "Chassis and frames", "Frame loads and sections", "Body architecture", "Aerodynamics"]},
        {"title": "Mechanics of motor vehicles", "hours": 9, "topics": ["Power for propulsion", "Rolling, air and grade resistance", "Tractive effort", "Performance curves", "Acceleration, gradeability, drawbar pull"]},
        {"title": "Power transmission systems", "hours": 9, "topics": ["Clutch", "Gear boxes: sliding, constant, synchromesh, epicyclic", "Fluid flywheel", "Axles", "Four wheel drive", "Torque converter", "Automatic transmission"]},
        {"title": "Drive lines, brakes and tyres", "hours": 9, "topics": ["Universal joint and propeller shaft", "Final drive and differential", "Steering and Ackermann linkage", "Wheel alignment and suspension", "Brakes", "Tyres and tubes"]},
        {"title": "Modern technology and microprocessors", "hours": 9, "topics": ["Hybrid vehicles", "Electrical components", "Energy storage: battery, fuel cell", "Microprocessor controlled devices", "Instrument cluster", "Keyless entry"]}
      ],
      textbooks: ["W. H. Crouse, Automotive Mechanics", "Heitner, Automotive Mechanics", "Iqbal Husain, Electric and Hybrid Vehicles: Design Fundamentals", "A. W. Judge, Modern Electrical Equipment of Automobiles"], references: ["Newton and Steeds, The Motor Vehicle", "Hillier and Peter Coombes, Fundamentals of Motor Vehicle Technology", "John M. Miller, Propulsion Systems for Hybrid Vehicles", "P. L. Kohli, Automotive Electrical Equipment"],
      evaluation: THEORY_EVAL
  };
  COURSES.CAD = {
      code: "ME24307", title: "Computer Aided Design", short: "CAD", type: "Theory", category: "Programme core", credits: 2, color: 3, prereq: "", objectives: ["Understand the fundamentals of CAD", "Generate synthetic curves", "Learn transformations for mechanical parts", "Develop solid modelling skills"], outcomes: ["Explain the principles of CAD", "Apply DDA and Bresenham algorithms", "Use curves and patches in modelling", "Evaluate transformations used in CAD"],
      modules: [
        {"title": "Introduction to CAD", "hours": 5, "topics": ["Product life cycle", "Input and output devices", "Coordinate systems", "CAD features", "3D modelling and viewing", "Modelling aids"]},
        {"title": "Lines and curves", "hours": 5, "topics": ["Representation of lines and curves", "DDA algorithm", "Bresenham algorithm"]},
        {"title": "Analytic and synthetic curves", "hours": 5, "topics": ["Continuity", "Cubic spline", "Bezier curve", "B-spline and NURBS"]},
        {"title": "Geometric transformations", "hours": 5, "topics": ["Translation, scaling, reflection, rotation", "Mappings of models", "Projections", "Animations"]},
        {"title": "Assembly and data exchange", "hours": 5, "topics": ["Assembly modelling", "IGES, STEP and DXF formats"]}
      ],
      textbooks: ["Ibrahim Zeid, Mastering CAD/CAM, Tata McGraw-Hill", "P. N. Rao, CAD/CAM Principles and Applications, Tata McGraw-Hill"], references: ["Martin Zandi, Computer-Aided Design and Drafting, Delmar Cengage"],
      evaluation: THEORY_EVAL
  };
  COURSES.PPE = {
      code: "ME24331", title: "Power Plant Engineering", short: "Power Plants", type: "Theory", category: "Programme elective", credits: 3, color: 4, prereq: "", objectives: ["Understand power plant technologies", "Select a plant type for a requirement", "Select components and equipment", "Understand operation and economic analysis"], outcomes: ["Explain power plants and their applications", "Apply fluid and thermal principles", "Analyse power plant economics and combinations", "Evaluate power plant performance"],
      modules: [
        {"title": "Introduction", "hours": 8, "topics": ["Types of power plants", "Modern power station", "Central power station", "Electricity and energy scenario", "Future trends"]},
        {"title": "Thermal power plants", "hours": 8, "topics": ["Components and fuels", "Fuel handling and burning", "Ash and dust collection", "Air pre-heater", "Feed water treatment", "Heat balance", "Modern boilers"]},
        {"title": "Diesel, gas turbine and hydraulic plants", "hours": 8, "topics": ["Diesel plant systems", "Gas turbine components", "Combined cycle", "Diesel vs gas turbine", "Hydraulic plant types", "Rainfall and run-off curves"]},
        {"title": "Nuclear and non-conventional plants", "hours": 8, "topics": ["Reactor types: PWR, BWR, CANDU, gas cooled, liquid metal", "Indian installations", "Geothermal, tidal, wind, solar"]},
        {"title": "Combined operation and economics", "hours": 8, "topics": ["Load division between stations", "Pumped storage with steam", "Instrumentation and control", "Base and peak load", "Performance characteristics", "Tariffs"]}
      ],
      textbooks: ["F. T. Morse, Power Plant Engineering", "P. K. Nag, Power Plant Engineering, Tata McGraw-Hill, 2008", "M. M. El-Wakil, Power Plant Technology, McGraw Hill"], references: ["Arora and Domkundwar, Power Plant Engineering, Dhanpat Rai", "K. K. Ramalingam, Power Plant Engineering, Scitech"],
      evaluation: THEORY_EVAL
  };
  COURSES.HPC = {
      code: "ME24335", title: "Hydraulic and Pneumatic Control", short: "Hydraulics", type: "Theory", category: "Programme elective", credits: 3, color: 5, prereq: "", objectives: ["Treat classical fluid power systems rigorously", "Understand hydraulic and pneumatic components and automation", "Develop intuition for fluid power design", "Present real engineering examples"], outcomes: ["Understand hydraulic and pneumatic systems and need for control", "Demonstrate pumps, motors and valves", "Analyse pressure, flow, losses and efficiency", "Design and control power hydraulic systems"],
      modules: [
        {"title": "Introduction to hydraulic and pneumatic systems", "hours": 8, "topics": ["Advantages and limitations", "Layout and ISO symbols", "Hydraulic fluids", "Power, energy and flow", "Viscosity", "Pumps and actuators"]},
        {"title": "Distribution and control components", "hours": 9, "topics": ["Sizing and flow rates", "Connectors and couplings", "Flow in pipes and losses", "Pressure, flow and direction valves", "Servo valves", "Fuses and switches"]},
        {"title": "Hydraulic circuit design", "hours": 7, "topics": ["Single and double acting cylinders", "Regenerative and unloading circuits", "Sequencing and synchronising", "Speed control and braking", "Servo systems"]},
        {"title": "Pneumatics", "hours": 9, "topics": ["Air preparation", "Gas laws", "Compressors", "Accumulators", "Pneumatic valves and actuators", "Vacuum systems", "Circuit design"]},
        {"title": "PLC and maintenance", "hours": 7, "topics": ["PLCs and Boolean algebra", "Ladder logic", "Moving part logic", "Safety and troubleshooting", "Filters, regulators, lubricators, reservoir"]}
      ],
      textbooks: ["Anthony Esposito, Fluid Power with Applications, Pearson, 1997", "John Watton, Fundamentals of Fluid Power Control, Cambridge, 2009", "M. Galal Rabie, Fluid Power Engineering, McGraw Hill, 2009"], references: ["Andrew Parr, Hydraulics and Pneumatics, Butterworth-Heinemann, 2011", "Ilango Sivaraman, Introduction to Hydraulics and Pneumatics, PHI, 2017", "S. R. Majumdar, Oil Hydraulic Systems, Tata McGraw Hill, 2001", "S. R. Majumdar, Pneumatic Systems, Tata McGraw Hill, 2007", "R. Srinivasan, Hydraulic and Pneumatic Controls, 2nd ed., McGraw-Hill"],
      evaluation: THEORY_EVAL
  };
  COURSES.RAL = {
      code: "ME24306", title: "Robotics and Automation Lab", short: "Robotics Lab", type: "Lab", category: "Programme core", credits: 1.5, color: 1, prereq: "", objectives: ["Rig pneumatic and electro-pneumatic circuits", "Regulate process parameters with PID control", "Know an industrial robot and demonstrate a task"], outcomes: ["Explain robot specifications and operate pneumatic circuits", "Design pneumatic circuits with control techniques", "Analyse and optimise performance with a PID controller", "Calibrate a robot and evaluate DH parameters"],
      modules: [
        {"title": "List of experiments", "labs": 8, "topics": ["Pneumatic circuit for one double acting cylinder", "Two double acting cylinders operated sequentially", "Double acting cylinder with an On/Off controller", "Control process parameters with a PID controller", "Industrial KUKA robot: frames, safety, teach pendant", "DH parameters of the KUKA KR-5", "Tool calibration of the KUKA KR5", "Base calibration of the KUKA robot"]}
      ],
      textbooks: ["Subir Kumar Saha, Introduction to Robotics, TMH, 2014", "John J. Craig, Introduction to Robotics, Pearson, 2011", "J. P. Merlet, Parallel Robots, Springer, 2006"], references: ["Dilip K. Pratihar, Fundamentals of Robotics, Narosa, 2016", "Fu, Gonzalez, Lee, Robotics: Control, Sensing, Vision and Intelligence, McGraw-Hill, 1987", "Bruno Siciliano and Oussama Khatib, Handbook of Robotics, Springer, 2016", "Saeed B. Niku, An Introduction to Robotics, Prentice-Hall, 2001"],
      evaluation: LAB_EVAL
  };
  COURSES.AEL = {
      code: "ME24308", title: "Automobile Engineering Lab", short: "Automobile Lab", type: "Lab", category: "Programme core", credits: 1.5, color: 2, prereq: "", objectives: ["Become familiar with automobile systems and parts", "Practise operation, maintenance and troubleshooting", "Add real-world insight to classroom theory"], outcomes: ["Understand vehicle construction and power transmission", "Analyse requirements of systems and alternatives", "Evaluate performance of vehicle systems", "Interpret developments for new designs"],
      modules: [
        {"title": "List of experiments", "labs": 13, "topics": ["Two and four stroke CI and SI engines", "Engine fuel systems: carburettor, injector, fuel pump, MPFI, SPFI, CRDi", "Engine lubrication and cooling", "Supercharging and automobile electrical system", "Clutch, gearbox and torque converters", "Universal joint, back axle, propeller shaft and differential", "Mechanical, hydraulic, servo and power braking", "Front axle, steering geometry and wheel alignment", "Springs, torsion bars, independent suspension, shock absorbers", "Tyres and wheel balancing", "Performance of a power steering system", "Charging and ignition system", "Assembly and disassembly of a 6-cylinder diesel engine"]}
      ],
      textbooks: ["W. H. Crouse, Automotive Mechanics", "Heitner, Automotive Mechanics", "Iqbal Husain, Electric and Hybrid Vehicles: Design Fundamentals", "A. W. Judge, Modern Electrical Equipment of Automobiles"], references: ["Newton and Steeds, The Motor Vehicle", "Hillier and Peter Coombes, Fundamentals of Motor Vehicle Technology", "John M. Miller, Propulsion Systems for Hybrid Vehicles", "P. L. Kohli, Automotive Electrical Equipment"],
      evaluation: LAB_EVAL
  };
  COURSES.CADL = {
      code: "ME24310", title: "Computer Aided Design and Drafting Lab", short: "CADD Lab", type: "Lab", category: "Programme core", credits: 1, color: 3, prereq: "", objectives: ["Understand the role of CAD in engineering", "Build 2D and 3D models", "Analyse parts through modelling and simulation"], outcomes: ["Get familiar with AutoCAD", "Model complex geometry in AutoCAD", "Model in Creo", "Model assembly drawings", "Simulate problems in ANSYS"],
      modules: [
        {"title": "List of experiments", "labs": 12, "topics": ["Understanding AutoCAD", "Commands: units, limits, grid, line, pline, donut, polygon, chamfer, fillet, offset, text, detext", "Part drawing without dimensions", "Dimensioned complex geometry such as a stuffing box", "Understanding Creo", "3D components in Creo with plan, elevation and side view", "Parts and assembly of foot step bearing and steering wheel", "Parts and assembly of clutch plate and knuckle joint", "Solid models in ANSYS", "Deflection and stresses in 2D and 3D trusses", "Deflection and stresses in beams", "Steady state heat analysis of plane and axisymmetric parts"]}
      ],
      textbooks: ["Ibrahim Zeid, Mastering CAD/CAM, Tata McGraw-Hill", "P. N. Rao, CAD/CAM Principles and Applications, Tata McGraw-Hill"], references: [],
      evaluation: LAB_EVAL
  };
  COURSES.SD2 = {
      code: "CE24308", title: "Structural Design II", short: "Steel Design", type: "Theory", category: "Programme core", credits: 4, color: 1, prereq: "", objectives: ["Understand structural steel, design approaches and loading standards; apply IS 800:2007 to elements and connections"], outcomes: ["Analyse lateral loads using IS codes", "Design steel elements to IS 800:2007", "Design bolted and welded connections for direct and eccentric loading"],
      modules: [
        {"title": "Structural steel and design approaches", "hours": 10, "topics": ["Properties of structural steel", "Sections and rolling", "Loads and lateral loads", "Plastic analysis", "Working stress, LRFD and limit state"]},
        {"title": "Connections", "hours": 10, "topics": ["Bolted connections, direct and eccentric", "Welded connections, direct and eccentric"]},
        {"title": "Tension members", "hours": 10, "topics": ["Types and sectional areas", "Failure types and design strength", "Lug angles and splices"]},
        {"title": "Compression members and foundations", "hours": 10, "topics": ["Section and buckling classification", "Struts", "Built up members, lacing and battening", "Column bases and foundation"]},
        {"title": "Flexural members", "hours": 10, "topics": ["Lateral restraint", "Supported and unsupported beams", "Elastic and plastic section modulus", "IS design criteria", "Simple and plated beams"]}
      ],
      textbooks: ["N. Subramanian, Design of Steel Structures, Oxford, 2008", "S. K. Duggal, Limit State Design of Steel Structures, McGraw Hill, 2015", "P. Dayaratnam, Design of Steel Structures, PHI, 2011"], references: ["IS 800:2007 Code of Practice for General Construction in Steel", "SP 6(1):1964 Handbook for Structural Engineers: Structural Steel Sections", "Teaching Resources for Structural Steel Design, Vol. I and II, INSDAG", "Gaylord, Gaylord and Stallmeyer, Design of Steel Structures, 3rd ed., McGraw-Hill"],
      evaluation: THEORY_EVAL
  };
  COURSES.SD = {
      code: "CE24353", title: "Structural Dynamics", short: "Dynamics", type: "Theory", category: "Programme elective", credits: 3, color: 2, prereq: "CE24201, CE24202, CE24207", objectives: ["Study single and multiple degree of freedom systems under free and forced vibration", "Analyse structures under earthquake loading"], outcomes: ["Calculate response of SDOF and MDOF systems", "Find mode shapes, frequencies and amplitudes", "Apply FEM to bar element displacement", "Analyse earthquake forces to IS code"],
      modules: [
        {"title": "Single degree of freedom systems", "hours": 8, "topics": ["Overview of structural dynamics", "Free vibration, undamped and damped", "Logarithmic decrement"]},
        {"title": "Generalised SDOF problems", "hours": 8, "topics": ["Virtual work method", "Harmonic, periodic and impulse loads"]},
        {"title": "Two and three degree of freedom systems", "hours": 8, "topics": ["Mode shapes and frequencies", "Determinantal equation and iteration", "Sweeping matrices", "Modal superposition"]},
        {"title": "Time-stepping methods", "hours": 8, "topics": ["Forward and backward Cauchy Euler", "Central difference", "Newmark-Beta", "Trapezoidal rule", "Accuracy and stability"]},
        {"title": "Earthquake response analysis", "hours": 8, "topics": ["Multi-DOF under ground motion", "Modal mass and participation factors", "Response spectrum analysis", "IS code provisions"]}
      ],
      textbooks: ["A. K. Chopra, Dynamics of Structures: Theory and Applications to Earthquake Engineering, 2nd ed., Pearson, 2003", "Patrick Paultre, Dynamics of Structures, Wiley, 2008", "M. Paz, Structural Dynamics: Theory and Computation, CBS, 1985"], references: ["Clough and Penzien, Dynamics of Structures, McGraw Hill, 1993"],
      evaluation: THEORY_EVAL
  };
  COURSES.SWM = {
      code: "CE24358", title: "Solid Waste Management", short: "Solid Waste", type: "Theory", category: "Programme elective", credits: 3, color: 3, prereq: "Environmental Science", objectives: ["Know the basic processes of solid waste management", "Analyse its components", "Understand recycling and energy recovery", "Design remediation measures", "Design solutions for municipalities and industry"], outcomes: ["Analyse components of a waste management system", "Design collection, transfer and transport", "Recommend treatment and recovery options", "Design and operate a landfill", "Recommend hazardous and biomedical waste technologies"],
      modules: [
        {"title": "Fundamentals and ISWM", "hours": 8, "topics": ["Sources and types", "Generation and composition", "Functional elements", "Municipal Solid Waste Rules", "ISWM", "Improper disposal"]},
        {"title": "Collection, transportation and processing", "hours": 8, "topics": ["Collection methods and vehicles", "Routes and transfer stations", "Separation and volume reduction", "Biological, chemical and thermal processing"]},
        {"title": "Treatment and disposal", "hours": 8, "topics": ["Composting and bio methanation", "Incineration and pyrolysis", "Landfill, leachate and gas control", "Monitoring and resource recovery"]},
        {"title": "Radioactive and biomedical waste", "hours": 8, "topics": ["Sources and classification", "Radioactive waste management", "Biomedical segregation and colour coding", "Treatment, disposal and rules"]},
        {"title": "Hazardous waste", "hours": 8, "topics": ["Sources and classification", "Health and environmental impacts", "Storage, transport and treatment", "Handling and transboundary rules"]}
      ],
      textbooks: ["Tchobanoglous, Theisen, Vigil, Integrated Solid Waste Management, McGraw Hill", "Iqbal H. Khan and N. Ahsan, Textbook of Solid Waste Management, CBS", "S. C. Bhatia, Handbook of Industrial Pollution and Control, Vol. 1, CBS", "G. M. Masters and W. P. Ela, Introduction to Environmental Engineering and Science, Pearson"], references: ["CPHEEO, Manual on Municipal Solid Waste Management, 2016", "CPHEEO, Manual on Municipal Solid Waste Management, 2000"],
      evaluation: THEORY_EVAL
  };
  COURSES.HAE = {
      code: "CE24356", title: "Harbour and Airport Engineering", short: "Harbour & Airport", type: "Theory", category: "Programme elective", credits: 3, color: 4, prereq: "", objectives: ["Know ports, harbours and weather factors", "Know harbour structures and navigational aids", "Study docks, lock gates, airport planning and obstructions", "Know airport components", "Study terminals, air traffic control and landing aids"], outcomes: ["Understand port structures and weather effects", "Understand dredging, navigation aids, docks and locks", "Know airport planning and components", "Design runways, taxiways and layouts", "Know landing aids and systems"],
      modules: [
        {"title": "Ports and harbours", "hours": 8, "topics": ["Water transportation", "Port vs harbour", "Site selection", "Features of a good harbour", "Tides, wind, waves and littoral drift"]},
        {"title": "Harbour components and navigation", "hours": 8, "topics": ["Breakwaters, wharves, piers, jetties, quays", "Berthing and mooring", "Transit sheds and warehouses", "Dredging", "Navigational aids"]},
        {"title": "Docks and introduction to airways", "hours": 8, "topics": ["Wet, dry, repair and floating docks", "Locks and gates", "Air transport history", "Airport planning and classification", "Obstructions and zoning"]},
        {"title": "Runway", "hours": 8, "topics": ["Wind rose", "Basic runway length and corrections", "Geometric design", "Taxiway design", "Airport capacity", "Aprons"]},
        {"title": "Terminals, air traffic control and visual aids", "hours": 8, "topics": ["Terminal area and hangar", "Aircraft parking", "Airport layouts", "Markings and lights", "Visual and instrument landing systems"]}
      ],
      textbooks: ["S. C. Rangwala, Airport Engineering", "R. Srinivasan, Harbour, Dock and Tunnel Engineering"], references: ["S. P. Bindra, A Course in Docks and Harbour Engineering", "H. P. Oza, Dock and Harbour Engineering", "N. K. Vaswani, Airport Engineering", "S. K. Khanna and M. G. Arora, Airport Planning and Design", "Subhash C. Saxena, Airport Engineering: Planning and Design"],
      evaluation: THEORY_EVAL
  };
  COURSES.CAAD = {
      code: "CE24310", title: "Computer Aided Analysis and Design", short: "CAAD", type: "Lab", category: "Programme core", credits: 2, color: 5, prereq: "", objectives: ["Introduce software tools for civil engineering", "Know which software solves civil engineering problems"], outcomes: ["Formulate civil engineering problems in STAAD", "Solve problems with the latest software"],
      modules: [
        {"title": "Software practice", "labs": 1, "topics": ["Use of latest software packages with pre-processors and post-processor facility for analysis and design of Civil Engineering problems"]}
      ],
      textbooks: [], references: ["STAAD Manual"],
      note: "One lecture and a three-period lab each week. The course structure gives 2 credits (1-0-2); the course sheet prints 3.",
      evaluation: CE_LAB_EVAL
  };
  COURSES.SEL = {
      code: "CE24309", title: "Structural Engineering Laboratory II", short: "Structures Lab", type: "Lab", category: "Programme core", credits: 1, color: 1, prereq: "", objectives: ["Test materials used to make concrete", "Test fresh and hardened concrete", "Do non-destructive tests on hardened concrete"], outcomes: ["Assess the quality of concrete materials", "Test properties of fresh and hardened concrete", "Assess hardened concrete non-destructively"],
      modules: [
        {"title": "List of experiments", "labs": 17, "topics": ["Cement: fineness", "Cement: specific gravity", "Cement: consistency", "Cement: setting times", "Cement: soundness", "Cement: compressive strength", "Aggregates: sieve analysis", "Aggregates: specific gravity and water absorption", "Aggregates: bulking of sand", "Bricks: water absorption, specific gravity and compressive strength", "Fresh concrete: slump cone", "Fresh concrete: compaction factor", "Hardened concrete: compressive strength", "Hardened concrete: flexural strength", "Hardened concrete: split tensile strength", "Non-destructive: ultrasonic pulse velocity", "Non-destructive: rebound hammer"]}
      ],
      textbooks: ["M. L. Gambhir, Concrete Technology: Theory and Practice, Pearson"], references: ["A. M. Neville and J. J. Brooks, Concrete Technology, Pearson"],
      note: "The course structure gives 1 credit; the course sheet prints 2.",
      evaluation: CE_LAB_EVAL
  };
  COURSES.GEL = {
      code: "CE24311", title: "Geotechnical Engineering Laboratory", short: "Geotech Lab", type: "Lab", category: "Programme core", credits: 1, color: 2, prereq: "CE24303 Geotechnical Engineering", objectives: ["Moisture content, specific gravity and Atterberg limits", "Grain size distribution and permeability", "Standard Proctor and unconfined compression", "Direct shear, vane shear and triaxial", "Field density by sand replacement and core cutter"], outcomes: ["Find moisture content, specific gravity and Atterberg limits", "Find grain size and permeability", "Find OMC, MDD and unconfined strength", "Find cohesion and friction angle", "Find field density of soil"],
      modules: [
        {"title": "List of experiments", "labs": 10, "topics": ["Moisture content and specific gravity", "Atterberg limits", "Grain size distribution", "Proctor compaction test", "Unconfined compression test", "Triaxial test", "Vane shear test", "Direct shear test", "Sand replacement and core cutter test", "Permeability test (constant and variable head)"]}
      ],
      textbooks: [], references: ["Lab manuals on the department website"],
      evaluation: CE_LAB_EVAL
  };
  COURSES.TEL = {
      code: "CE24312", title: "Transportation Engineering Laboratory", short: "Transport Lab", type: "Lab", category: "Programme core", credits: 1, color: 3, prereq: "CE24305", objectives: ["Shape and impact tests on road aggregates", "Los Angeles abrasion test", "Properties of bitumen and bituminous mix", "Structural integrity of pavement", "Traffic volume and spot speed study"], outcomes: ["Find flakiness, elongation and impact values", "Find abrasion value", "Test bitumen and mix strength", "Evaluate highway load capacity", "Analyse traffic distribution for design"],
      modules: [
        {"title": "List of experiments", "labs": 11, "topics": ["Aggregate shape test", "Aggregate impact value test", "Los Angeles abrasion test", "Specific gravity and softening point of bitumen", "Viscosity of bitumen", "Ductility of bitumen", "Flash and fire point of bitumen", "Penetration value of bitumen", "Marshall apparatus", "Falling weight deflectometer test on a road", "Traffic volume and spot speed study"]}
      ],
      textbooks: ["Khanna, Justo and Veeraraghavan, Highway Engineering, Nem Chand", "Chakroborty and Das, Principles of Transportation Engineering, PHI, 2005", "MoRTH Specifications for Road and Bridge Works (Indian Roads Congress)", "IRC Codes of Practice"], references: ["Garber and Hoel, Traffic and Highway Engineering, Cengage", "L. J. Pignataro, Traffic Engineering: Theory and Practice, Prentice Hall"],
      evaluation: CE_LAB_EVAL
  };
  COURSES.ACL = {
      code: "PE-III lab", title: "Applied Control Theory Lab", short: "Control Lab", type: "Lab", category: "Programme elective", credits: 1.5, color: 4, prereq: "", objectives: [], outcomes: [],
      modules: [],
      textbooks: [], references: [],
      note: "Printed as AC LAB in the timetable. The syllabus book has no matching course information sheet for this lab.",
      evaluation: []
  };
  COURSES.EW = {
      code: "EE24356", title: "Electrical Workshop", short: "Workshop", type: "Lab", category: "Programme core", credits: 1, color: 5, prereq: "", objectives: [], outcomes: [],
      modules: [],
      textbooks: [], references: [],
      note: "The syllabus book has no course information sheet for this lab.",
      evaluation: []
  };
  COURSES.PEL = {
      code: "EE24306", title: "Power Electronics Laboratory", short: "PE Lab", type: "Lab", category: "Programme core", credits: 1.5, color: 6, prereq: "", objectives: [], outcomes: [],
      modules: [],
      textbooks: [], references: [],
      note: "In the course structure for this semester, but the timetable prints no slot for it and the book has no course sheet. Add an extra class from the Planner if it is scheduled.",
      evaluation: []
  };
  COURSES.COMM = {
      code: "HS24133", title: "Communication Skills II", short: "Comm Skills", type: "Lab", category: "Humanities and social sciences", credits: 1.5, color: 7, prereq: "", objectives: ["Analyse and demonstrate writing and speaking through drafting, revision, editing and presentation", "Specify audience and purpose and choose how to communicate", "Use descriptive, expository, narrative and scientific modes of expression", "Take part in groups with listening and critical thinking", "Research and write a documented paper or give an oral presentation"], outcomes: ["Apply business communication strategies for domestic and international situations", "Use analytical and problem-solving skills in business communication", "Work collaboratively in teams", "Choose formats and channels for business messages", "Communicate by email and Internet and deliver an oral business presentation"],
      modules: [
        {"title": "Building a business vocabulary", "topics": ["Company culture and leadership words", "Phrasal verbs", "Meetings and tenders", "Profit-and-loss and balance sheet", "Negotiating phrases", "Discourse markers"]},
        {"title": "Listening at the workplace", "topics": ["Company culture", "Leaders and managers", "Customer relationship management", "Presentations and sales pitches", "Interviews and business conversations"]},
        {"title": "Oral communication at the workplace", "topics": ["Meetings", "Customer-supplier relationships", "Presenting from charts and text", "Negotiation", "Making a presentation"]},
        {"title": "Reading for business", "topics": ["Memos, emails and notices", "Action points and forecasts", "Tenders and proposals", "Sales and productivity reports", "Business letters"]},
        {"title": "Business correspondence", "topics": ["Replies, memos and notices", "Proposals", "Sales and event reports", "Complaint and negotiation emails", "Letters to customers"]}
      ],
      textbooks: ["Adrian Doff, Craig Thaine, Herbert Puchta and others, Empower C1 Advanced, 2nd ed., Cambridge"], references: ["Sanjay Kumar and Pushp Lata, Communication Skills, 2nd ed., Oxford, 2015", "R. C. Sharma, Krishna Mohan, Business Correspondence and Report Writing, 6th ed., 2020"],
      note: "Three periods a week. The course sheet prints no lecture hours per module and no marking scheme.",
      evaluation: []
  };
  COURSES.PEL.periods = 2;

  function project(code) {
    return {
      code: code, title: 'Project II', short: 'Project', type: 'Project', category: 'Programme core', credits: 2, color: 6, prereq: '',
      objectives: [], outcomes: [], modules: [], textbooks: [], references: [], evaluation: [],
      note: 'In the course structure for this semester. It has no timetable slot, so there is no attendance to mark here. Meet your supervisor.'
    };
  }
  COURSES.PRJ = project('CS24350');
  COURSES.PRJA = project('AI24350');
  COURSES.PRJE = project('EC24350');
  COURSES.PRJEE = project('EE24350');
  COURSES.PRJM = project('ME24350');
  COURSES.PRJC = project('CE24350');

  COURSES.CG.beyond = ['Computer animation', 'Illumination models', 'Surface rendering'];
  COURSES.CGL.beyond = ['Multimedia software and tools'];

  var SOURCES = {
    CSE: 'https://bitmesra.ac.in/UploadedDocuments/admincse/files/BTECH-CSE-NEP%20CourseStructure2024-25.pdf',
    AIML: 'https://bitmesra.ac.in/Courses/deanugpg/DeptFiles/NEPb66ed6a2f17b47299b44d0a63dbd4f11_AI-ML.pdf',
    ECE: 'https://bitmesra.ac.in/UploadedDocuments/adminece/files/Revised%20BTech%20ECE%202024%20batch%20onwards%20Course%20structure%20and%20Syllabus%20_NEP-2020%20modified%2022%20Sep%202025.pdf',
    EEE: 'https://bitmesra.ac.in/UploadedDocuments/admineee/files/EEE_full_course_structure_and_syllabus_Aug_Sept_15_09_2025.pdf',
    ME: 'https://bitmesra.ac.in/Courses/deanugpg/DeptFiles/NEP626c7d9bb77742bc955eb1abdeb6d452_mechanical.pdf',
    CE: 'https://bitmesra.ac.in/Courses/deanugpg/DeptFiles/NEP8b92c27bf7e6418eadf4d8ee1a1140f1_Civil.pdf'
  };

  /* [period, course, number of periods] for Monday (1) to Friday (5) */
  var BRANCHES = {
    CSE: {
      label: 'CSE', name: 'Computer Science and Engineering', room: 'SH-2',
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
      label: 'AI and ML', name: 'Artificial Intelligence and Machine Learning', room: 'DS-3',
      courses: ['DL', 'SML', 'EC', 'ICS', 'OE3', 'COI', 'DLL', 'ECL', 'EMB', 'PRJA'],
      teachers: { DL: 'HA', DLL: 'HA', SML: 'NR', EC: 'RS', ECL: 'AN / RS', ICS: 'RTM', EMB: 'UPK', COI: 'KAS' },
      week: {
        1: [[2, 'DL'], [3, 'SML'], [4, 'COI'], [5, 'EMB', 3]],
        2: [[2, 'ICS'], [3, 'DL'], [4, 'SML'], [7, 'OE3']],
        3: [[1, 'COI'], [2, 'EC'], [3, 'DL'], [4, 'OE3'], [5, 'DLL', 3]],
        4: [[2, 'EC'], [3, 'SML'], [4, 'ICS']],
        5: [[2, 'ICS'], [3, 'EC'], [4, 'OE3'], [5, 'ECL', 3]]
      }
    },
    ECE: {
      label: 'ECE', codes: { COI: 'MT24204' }, name: 'Electronics and Communication Engineering', room: 'LH-12', labRoom: 'Department lab',
      rooms: { FOC: 'LH-12', WC: 'LH-5', EM: 'LH-10', COMM: 'SH-2' },
      choices: [
        { key: 'pe', label: 'Programme Elective II', options: [['FOC', 'Fiber Optic Communication'], ['WC', 'Wireless Communication'], ['EM', 'Electronic Measurements']] },
        { key: 'group', label: 'Lab group', options: [['G1', 'G-1'], ['G2', 'G-2']] }
      ],
      only: { FOC: { pe: 'FOC' }, FOCL: { pe: 'FOC' }, WC: { pe: 'WC' }, WCL: { pe: 'WC' }, EM: { pe: 'EM' }, EML: { pe: 'EM' } },
      courses: ['DSP', 'CSY', 'ESY', 'FOC', 'WC', 'EM', 'OE3', 'COI', 'COMM', 'DSPL', 'ESL', 'FOCL', 'WCL', 'EML', 'PRJE'],
      teachers: { DSP: 'RKB', DSPL: 'RKB', CSY: 'SWK', ESY: 'AS', ESL: 'AS / ND', FOC: 'SP', FOCL: 'SP', WC: 'SKC', WCL: 'SKC', EM: 'NP', EML: 'NP', COI: 'KAS', COMM: 'SA' },
      week: {
        1: [[2, 'CSY'], [3, 'DSP'], [4, 'COI'], [6, 'DSPL', 2, { group: 'G2' }], [6, 'ESL', 2, { group: 'G1' }]],
        2: [[2, 'ESY'], [3, 'CSY'], [4, 'DSP'], [6, 'FOC'], [6, 'WC'], [6, 'EM'], [7, 'OE3']],
        3: [[1, 'COI'], [3, 'CSY'], [4, 'OE3'], [5, 'COMM', 3]],
        4: [[2, 'CSY'], [3, 'DSP'], [4, 'ESY'], [5, 'FOC'], [5, 'WC'], [5, 'EM'], [6, 'FOCL', 2], [6, 'WCL', 2], [6, 'EML', 2]],
        5: [[1, 'DSP'], [2, 'FOC'], [2, 'WC'], [2, 'EM'], [3, 'ESY'], [4, 'OE3'], [6, 'DSPL', 2, { group: 'G1' }], [6, 'ESL', 2, { group: 'G2' }]]
      }
    },
    EEE: {
      label: 'EEE', codes: { COI: 'MT24204' }, name: 'Electrical and Electronics Engineering', room: 'LH-13', labRoom: 'Department lab',
      rooms: { COMM: 'SH-2' },
      courses: ['PSA', 'ED', 'MLE', 'ACT', 'OE3', 'COI', 'COMM', 'ACL', 'EW', 'PEL', 'PRJEE'],
      teachers: { PSA: 'AH', ED: 'ADS', MLE: 'SHK', ACT: 'PA', ACL: 'PA / SHK', EW: 'SK', COI: 'KAS', COMM: 'SA' },
      week: {
        1: [[2, 'MLE'], [3, 'ED'], [4, 'COI'], [5, 'PSA'], [6, 'EW', 2]],
        2: [[2, 'MLE'], [3, 'ED'], [4, 'PSA'], [6, 'ACT'], [7, 'OE3']],
        3: [[1, 'COI'], [2, 'ACT'], [3, 'PSA'], [4, 'OE3'], [5, 'COMM', 3]],
        4: [[2, 'MLE'], [3, 'ED'], [4, 'ACT']],
        5: [[1, 'ACL', 3], [4, 'OE3']]
      }
    },
    ME: {
      label: 'Mechanical', name: 'Mechanical Engineering', room: 'LH-14', labRoom: 'Lab (room not printed)',
      courses: ['RE', 'AE', 'CAD', 'PPE', 'HPC', 'OE3', 'RAL', 'AEL', 'CADL', 'PRJM'],
      teachers: { RE: 'SKP', AE: 'AK', CAD: 'RSA', PPE: 'SM', HPC: 'CK', RAL: 'SKP / CK', AEL: 'AK / SM', CADL: 'RSA / DPK' },
      week: {
        1: [[1, 'RE'], [2, 'AE'], [3, 'CAD'], [4, 'PPE']],
        2: [[2, 'RE'], [3, 'HPC'], [4, 'AE'], [5, 'CAD'], [6, 'PPE'], [7, 'OE3']],
        3: [[2, 'RE'], [3, 'AE'], [4, 'OE3'], [6, 'CADL', 2]],
        4: [[2, 'PPE'], [3, 'AE'], [4, 'HPC'], [5, 'AEL', 3]],
        5: [[2, 'HPC'], [3, 'RE'], [4, 'OE3'], [5, 'RAL', 3]]
      }
    },
    CE: {
      label: 'Civil', name: 'Civil Engineering', room: 'LH-18', labRoom: 'Lab (room not printed)',
      courses: ['SD2', 'SD', 'SWM', 'HAE', 'OE3', 'CAAD', 'SEL', 'GEL', 'TEL', 'PRJC'],
      teachers: { SD2: 'A', SD: 'ASM', SWM: 'BM', HAE: 'KSW', CAAD: 'MJ', SEL: 'MVNK', GEL: 'MJ', TEL: 'KSW' },
      week: {
        1: [[1, 'SD2'], [2, 'SWM'], [3, 'SD'], [4, 'HAE'], [6, 'GEL', 2]],
        2: [[1, 'SD'], [2, 'SWM'], [3, 'SD2'], [7, 'OE3']],
        3: [[2, 'HAE'], [3, 'SD2'], [4, 'OE3'], [6, 'TEL', 2]],
        4: [[2, 'SD2'], [3, 'HAE'], [4, 'SD'], [6, 'SEL', 2]],
        5: [[2, 'CAAD'], [3, 'SWM'], [4, 'OE3'], [5, 'CAAD', 3]]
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
    EVALUATIONS: { theory: THEORY_EVAL, lab: LAB_EVAL, ece: ECE_LAB_EVAL, ce: CE_LAB_EVAL },
    SOURCES: SOURCES, EVENTS: EVENTS, HOLIDAY_LIST: HOLIDAY_LIST,
    PERIODS: PERIODS, FACULTY: FACULTY, ELECTIVES: ELECTIVES, COURSES: COURSES, BRANCHES: BRANCHES,
    SEMESTER: { start: '2027-01-05', end: '2027-04-22', session: 'Spring 2027' }
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = DATA;
  else root.SEM = DATA;
})(this);
