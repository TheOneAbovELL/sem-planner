/* Module wording from the official NEP 2020 syllabus books, one entry per module,
   in the same order as the modules in data.js. Obvious misprints are corrected. */
(function (root) {
  'use strict';

  var TEXT = {
    ML: [
      'Need of machine learning; types, challenges and applications of machine learning; univariate, bivariate and multivariate statistics; essential statistics for multivariate data.',
      'Learning and its types, computation learning theory, design of learning system, representation of hypothesis, hypothesis space, bias and variance and their tradeoff, model selection and model evaluation, resampling methods, similarity based learning, difference between instance and model-based learning, nearest neighbor learning.',
      'Regression analysis: introduction to regression, linearity, correlation and causation, linear regression and its validation methods, multiple linear regression, logistic regression, Ridge and Lasso regression. Decision tree learning model: ID3, C4.5, CART models, tree pruning and validation.',
      'Introduction to SVM, optimal hyperplane, hard margin and soft margin SVM, kernels and non-linear SVM. Introduction to ensemble techniques; parallel ensemble models: voting, bootstrap, bagging, random forest; incremental ensemble models, stacking; sequential ensemble models, AdaBoost.',
      'Introduction to clustering approaches, proximity measures; hierarchical clustering algorithms: single, complete and average linkage, mean shift clustering; partitional clustering: K-Means, K-Medoid; density based methods, DBSCAN; probability model based methods, fuzzy clustering.'
    ],
    MLL: [
      'Introduction to application-based machine learning concepts, setting up an ML environment (e.g. Anaconda, Jupyter), libraries for ML applications (e.g. NumPy, pandas, matplotlib), data loading, exploratory data analysis, basic statistical analysis, dimensionality reduction using PCA, SVD.',
      'Data set balancing; data visualisation using histograms, scatter plots and heatmaps on data sets of various modalities; linear and polynomial regression; practical concepts of overfitting and underfitting; evaluation metrics (MSE, RMSE, R² score).',
      'Designing classifiers on datasets (Iris, Breast Cancer), developing models to solve classification problems; implementation of k-Nearest Neighbor, decision tree, logistic regression, Naïve Bayes; model training, testing and validation; comparing models using confusion matrix, ROC, AUC.',
      'Designing clustering algorithms; implementing K-Means, K-Medoid, hierarchical clustering (AGNES, DIANA), DBSCAN; visualising clusters; evaluation of clustering performance.',
      'Introduction to neural networks using tools (TensorFlow, Keras), hyperparameter tuning, designing and implementing a real-world ML project (classification, regression or clustering) with performance evaluation.'
    ],
    ICS: [
      'Basic concepts and terminology in cybersecurity, motivation to study cybersecurity, real world examples of cyberattacks, branches of cybersecurity, threats, harm, vulnerabilities, controls, authentication, access control and cryptography.',
      'Malware: virus, worms, trojan horse, rootkit, zombie, bot, botnet, ransomware. Bugs: buffer overflow, integer overflow, TOCTTOU, covert channel. Security model: threat model, trust model, trusted computing base, security principles and countermeasures.',
      'Security architecture of the World Wide Web, of web servers and web clients; browser attacks; web attacks targeting users: cross site scripting, cross site request forgery; SQL injection; obtaining user or website data; email attacks; Content Security Policy (CSP); session management and user authentication, session integrity.',
      'Overview of vulnerability scanning, open port and service identification, banner and version check, traffic probe, vulnerability probe, vulnerability examples, OpenVAS. Network vulnerability scanning (Netcat, Socat), network sniffers and injection, DoS and DDoS attacks, attacks on wireless networks.',
      'Web vulnerability scanners: Nikto, W3af; HTTP utilities: curl, OpenSSL and Stunnel. Application inspection: Zed Attack Proxy, sqlmap, DVWA, WebGoat. Password cracking: John the Ripper, L0phtCrack, pwdump. Firewalls and packet filters, stateless vs stateful firewalls, NAT and port forwarding, VPN basics, Linux and Windows firewalls, Snort intrusion detection system.',
      'Types of cybercrime, hacking, attack vectors, cyberspace and criminal behaviour, traditional problems of computer crime, introduction to incident response, digital forensics, realms of the cyber world. A brief history of the internet, recognising and defining computer crime, computers as targets, contaminants and destruction of data, Indian IT Act 2000.'
    ],
    EMB: [
      'Working with boards, understanding pin layouts, connecting LEDs, manipulating LEDs, working with breadboards.',
      'Interfacing with push buttons, multi-coloured LEDs, writing simple IRQs, working with timers.',
      'Understanding ADC and its working, working with analog sensors, measuring temperature, working with potentiometers, interfacing with pulse width modulation pins.',
      'Setting up LCD displays, single and multiple seven-segment displays, RGB LED bars, working with motors, interfacing additional peripherals such as distance measurement, motion sensors and IR remotes.',
      'Working with buzzers, keypads, analog joysticks, photoresistors, accelerometers and gyroscopes.'
    ],
    WSN: [
      'Wireless channel and communication fundamentals, features of wireless sensor networks, design principles for WSNs, service interfaces of WSNs and gateways, applications, hardware components, sensor deployment mechanism.',
      'Topologies and characteristics, sensor network characteristics, energy consumption model, power management, localisation, hierarchical and cluster-based topology control.',
      'Data processing and aggregation, data storage, network clustering protocols, multi-hop communication protocols, energy efficient routing, data aggregation and data centric routing.',
      'MAC protocols, framing and error control in WSNs, medium access control protocols, congestion control and rate control protocols.',
      'QoS issues: coverage and deployment, reliable data transport, single packet and block delivery, congestion control and rate control, collisions, collision avoidance mechanism.'
    ],
    CG: [
      'Coordinate frames: Cartesian, polar, 3D and 3D curvilinear coordinate systems, solid angle, points and vectors, orthonormal basis, metric tensor, non-parametric and parametric representations, fitting curves to data sets.',
      'Points, lines, line drawing algorithm, circle generating algorithms, conic sections, pixel addressing, filled area primitives.',
      'Basic and composite 2D transformations, viewing pipeline, line, polygon and curve clipping.',
      'Basic and composite 3D transformations, 2D and 3D projections.',
      'Three-dimensional display methods, polygon surfaces, curved lines and surfaces, quadric surfaces, spline representations, visible surface detection methods and algorithms.'
    ],
    CGL: [
      'Programs based on different geometrical figures. Programs based on computer graphics foundations.',
      'Programs based on transformations, clipping and viewing algorithms.',
      'Programs based on projection and 3D graphics.',
      'Programs based on curves and surfaces.',
      'Programs based on 2D and 3D geometry. Programs based on graphical applications.'
    ],
    DL: [
      'Introduction to deep learning, logical computations with neurons, hidden layers, activation functions, loss function and cross entropy loss, perceptron, backpropagation, applications and use-cases for industry.',
      'Training a deep neural network (DNN), gradient descent, stochastic gradient descent, momentum, Adam, training hyperparameters, computing derivatives, backpropagation, parameter initialisation, vanishing and exploding gradients, reusing pretrained layers, optimizers, L1 and L2 regularisation, dropout.',
      'Convolutional neural networks: convolutional layer, filters, stacking, pooling layer, CNN architectures. Pretrained models: VGG16, VGG19, AlexNet, ResNet.',
      'Recurrent neural networks: recurrent neurons, unrolling, input and output sequences, training RNNs, deep RNNs, LSTM cell, GRU cell.',
      'Representation learning and generative learning. Autoencoders: data representations, linear autoencoder, stacked autoencoders, variational autoencoders.'
    ],
    SML: [
      "Review of probability theory, Bayes' theorem, random variable, probability distribution, joint and marginal distribution, correlation and covariance, applications in machine learning.",
      'Sampling and estimation, maximum likelihood estimation (MLE), hypothesis testing: t-test, z-test, chi-square test, ANOVA; confidence interval, Bayesian estimation.',
      'Regression models, generalised linear models (GLMs), logistic regression, cross-validation, Naïve Bayes classifier, Gaussian discriminant analysis (GDA), linear discriminant analysis (LDA) and quadratic discriminant analysis (QDA), bias-variance decomposition.',
      'Introduction to unsupervised learning, Gaussian mixture models for soft clustering, Expectation-Maximisation (EM) algorithm, latent variable models, principal component analysis (PCA), factor analysis for low-dimensional representation of data, hidden Markov models.',
      'Bayesian decision theory, Bayesian linear regression, Bayesian logistic regression with approximation techniques; variational inference including the evidence lower bound (ELBO) and mean field approximation; Markov chain Monte Carlo (MCMC); Bayesian non-parametric models; probabilistic deep learning and Bayesian neural networks.'
    ],
    EC: [
      'Introduction to optimisation, generalised formulation, scope of optimisation via applications, characteristics of optimisation functions; biological and artificial evolution, evolutionary computation and AI, historical branches of EC (GA, EP, ES, GP); a simple evolutionary algorithm; advantages and limitations of EC.',
      'Recombination/crossover for binary strings: one-point, multi-point and uniform crossover; whole arithmetic recombination; mutation for strings, e.g. bit-flipping; crossover and mutation rates; recombination for real-valued representations (discrete and intermediate); mutation for real-valued representations.',
      'Fitness-proportionate selection with roulette wheel and stochastic universal sampling, Boltzmann selection, rank selection, tournament selection, selection pressure and its impact on search, steady-state selection, elitism (age based and fitness based), termination, evolutionary combinatorial optimisation, evolutionary algorithms for TSP.',
      "Generalised constraint formulation; penalty methods, repair methods, Karush-Kuhn-Tucker (KKT) conditions, penalty function method, Deb's parameter-less method; graphical examples; case studies.",
      'Generalised formulation, concept of dominance and Pareto-optimality, graphical examples, terminologies, difference with single-objective optimisation, approaches to multi-objective optimisation, hybrid evolutionary and local search algorithms.'
    ],
    ECL: [
      'Programs based on simple evolutionary computation steps.',
      'Programs using crossover and mutation operators to check their efficiency on simple problems.',
      'Programs applying different selection schemes and tracking performance. Solving complex combinatorial problems.',
      'Programs with constraint handling requirements, using penalty methods and KKT conditions.',
      'Programs based on multi-objective optimisation and hybrid evolutionary and local search algorithms.'
    ]
  };

  TEXT.DSP = [
    "Introduction to Discrete-Time signals and system: Difference Equation, Analysis of LTI system in Z-domain, LTI system as frequency selective filter, Inverse system, Periodic convolution, Fast Fourier Transform (FFT) and its algorithms- Decimation in time and Decimation in frequency, Convolution using overlap add and save method.",
    "Digital Filter Structures (FIR & IIR): Direct form I&II, cascade, parallel, ladder realization, lattice structure, quantization of filter coefficients, truncation and round-off effects.",
    "Filter Function Approximations and Transformations: Review of approximations of ideal analog filter response, Butterworth filter, Chebyshev Type I & II, Elliptic filters. Frequency Transformations: Frequency transformation in analog domain, frequency transformation in digital domain.",
    "Design of IIR Filter: Design based on analog filter approximations, Impulse invariance method, Matched Z-transformation, Bilinear transformation. Design of FIR Filters: Symmetric and anti-symmetric FIR filters, design of linear phase FIR filters using windows and frequency sampling methods, design of optimum equiripple linear phase FIR filters, comparison of FIR and IIR filters.",
    "Multi rate DSP, Decimators and Interpolators, Sampling rate conversion, multistage decimator and interpolator, Poly phase filters, Estimation of Spectra from finite-duration observations of signals, Introduction to TMSC6X DSP processor."
  ];
  TEXT.DSPL = [
    "Familiarisation with MATLAB: unit sample, unit step, ramp, exponential and sine/cosine sequences. Discrete-time signal from an analog signal using the sampling theorem, and the aliasing effect. Verify linearity and time-invariance of LTI systems. Linear convolution and correlation of two finite sequences. Inverse Z-transform by partial fractions and stability test. Cascade realisation of linear-phase FIR and IIR transfer functions. Circular convolution of two periodic sequences. N-point DFT and FFT in MATLAB and on a TMS DSP processor. Design a digital filter (LP/HP/BP) and evaluate it. Decimation, interpolation and sampling rate conversion. Linear convolution on a TMS DSP processor in C or assembly. Digital filter (LP/HP/BP) on a TMS DSP processor. Optional: analog to digital frequencies using bilinear transformation. Optional: design a Butterworth filter (LP, HP, BP, BR). Optional: design a Chebyshev filter (LP, HP, BP, BR)."
  ];
  TEXT.CSY = [
    "Introduction: Examples of control systems and applications, Basic components of control systems, Open loop and closed loop control systems, Effect of feedback on overall gain, Stability and external disturbances, Classification of control system : Linear and nonlinear continuous and digital, Time invariant and time varying, Minimum phase and non-minimum phase systems etc. Mechanical systems, Electrical systems and their analogy.",
    "Control System Components and Basic Control Actions: Sensors and encoders in control system, Potentiometer, Tachometers, incremental encoders, Synchros, Block Diagrams and Signal Flow Graph: Block diagrams of control systems, Block diagram reduction, Signal Flow Graph (SFG) - Basic properties of SFG, SFG algebra, Gain formula to SFG, Application of gain formula to block diagrams.",
    "Time Response of Control Systems: Transient and steady state response, Time response specifications, typical test signals, Steady state error, and error constant, Stability- Absolute, relative and conditional stability, Dominant poles of transfer function. Root Locus Methods: Root locus concept, Properties and construction of root locus, Determination of relative stability from root locus, Root sensitivity to parameter variation, Root contours, Systems with transportation lag and effect of adding poles or zeros.",
    "Concepts of State, State Variables: Development of state-space models. State and state equations, State equations from transfer function Transfer function from state equations, State transition matrix, Solution of State equation, Transfer Matrix, State variables and linear discrete time systems, Controllable and observable State models, Asymptotic state observers. Control system design via pole placement. Design of P, PI, PD and PID controllers.",
    "Bode Analysis and Introduction to Design: Frequency response specifications, Correlation between time and frequency domain Bode plot, Determination of stability using Bode plot, Introduction to compensation design using Bode plot. Other Frequency Domain Tools: Nyquist stability criterion, Theory of Magnitude phase plot, Constant M, constant N circle and Nichols chart."
  ];
  TEXT.ESY = [
    "Introduction to Embedded Systems: Definition and Characteristics of Embedded Systems, Embedded System vs General-Purpose System, Classification, Design metrics and challenges, Embedded system design using 8051 microcontrollers, Instruction set, Timer and Counters, Watchdog Timer, Real Time Clock, Interrupt handling",
    "Introduction to ARM Interconnect Interface: The ARM Processor Architecture: History and Key Features, AMBA (Advanced Microcontroller Bus Architecture) Overview, Evolution and Purpose, AHB (Advanced High-performance Bus) / APB (Advanced Peripheral Bus) – Basics, AXI (Advanced Extensible Interface) Read/Write Channels, Pipelining, Burst Transactions, AXI vs. AHB vs. APB Comparison, ACE (AXI Coherency Extensions) – Basic Overview, CHI (Coherent Hub Interface) – Brief Introduction",
    "Interfacing and Communication Protocols: PWM interface, Bus Arbitration, On Board Buses- I2C and SPI, Off Board Bus – CAN, Ethernet, and Wi-Fi.",
    "Real-Time Operating Systems (RTOS): Concept of Real-Time Systems, RTOS Architecture and Kernel, Task Scheduling, Multitasking, and Inter-Process Communication (IPC), Real-Time Task Synchronization and Deadlock Handling, Case Study of Free RTOS and VxWorks",
    "FPGA-based Embedded System: Introduction to FPGA, FPGA architecture, Applications of FPGA (Mux, Decoder, ALU, Adder, SSD, Counter, Register), IoT interfacing"
  ];
  TEXT.ESL = [
    "Arduino basics: blink an LED; control LEDs and read push buttons. Seven-segment display, also driven from an external keyboard. DC or servo motor speed control with PWM; temperature or potentiometer through the ADC on a 16 x 2 LCD. Temperature, humidity or RTC module over I2C; log sensor data to an SD card over SPI. Wireless link with ZigBee or Bluetooth; send sensor data with ESP8266 or ESP32. Multiple tasks with an RTOS such as FreeRTOS. Design a 4-bit ALU on the FPGA board. Design a pre-settable 8-bit counter on the FPGA board."
  ];
  TEXT.FOC = [
    "Generations of optical communication, Fiber types and fiber parameters, Fiber material and fabrication methods, Ray analysis in Step Index (SI) and Graded index (GI) fibers, Modes in SI fiber, Power flow in step index fibers, Attenuation and Dispersion effects in optical fibers.",
    "Structure and materials of LED and LD sources, Operating characteristics and modulation capabilities of the LED and LD sources, Source to Fiber Power launching and coupling, Lensing scheme for coupling improvement, Splicing techniques and OTDR",
    "Principle of PIN Photodiode and Avalanche Photodiode, Noise in photodetectors, Detector response time, Optical receiver configuration and performance, Pre-amplifier design for optical receiver, Optical link design, Point-to-point transmission links, Link power and rise time budget.",
    "Optical switches, 2x2 Optical couplers, WDM and DWDM operational principles, Optical amplifiers, Semiconductor optical amplifier (SOA) and Erbium doped fiber amplifier (EDFA), EDFA architecture, Fiber Bragg grating, Add/Drop Multiplexer, Wavelength converters.",
    "SONET/ SDH architecture, SONET/ SDH Rings, All optical WDM networks, Single-hop and Multi-hop networks, Nonlinear effects on network performance, SRS, SBS, Self-phase modulation (SPM), Soliton based communication."
  ];
  TEXT.FOCL = [
    "Characteristics of an LED source and a photodetector. Numerical aperture and attenuation of a plastic fiber. PWM and PPM in a fiber link. Digital time division multiplexing and framing. Manchester coding and decoding in a fiber link. Bit error rate and eye pattern. Wavelength division multiplexing and de-multiplexing. Excite LP modes and find power distribution using BeamProp. Mach-Zehnder electro-optic modulator using BeamProp. Manchester coding using OptiSystem. Design of FBG and long period grating using GratingMOD. Characterisation of an erbium doped fiber amplifier."
  ];
  TEXT.WC = [
    "Introduction to Wireless Communication: An Overview of Wireless Communication, Historical Developments in Wireless Communication, Future Vision, EM Spectrum, Basic Components of Wireless Communication System.",
    "Wireless Communication Systems and Standards: Satellite Communication System, Global Positioning System, Paging System, Cordless Phone, Wireless Local Loop, RFID, Mobile Cellular Communication (Different Generations and Typical Examples).",
    "Wireless Communication Networks: Wireless Personal Area Networks (Bluetooth, UWB and ZigBee), Wireless Local Area Networks (IEEE 802.11, Network Architecture, Medium Access Methods, WLAN Standards), Wireless Metropolitan Area Networks (WiMAX), Ad-hoc Wireless Networks, AI enabled wireless networks.",
    "Wireless Signal Propagation and Fading: Noise and interference, Basic Propagation Mechanisms. Wireless Channel Models, Fading in Wireless Mobile Environment, Classification of Wireless Mobile Channels.",
    "Channel Impairments Removal Techniques: Diversity Mechanisms and Combining Techniques (SC, TC, MRC, EGC), Equalization, Coding for Wireless Channels, Multicarrier system."
  ];
  TEXT.WCL = [
    "Wired and wireless packet flow in QualNet. Ad hoc and infrastructure mode scenarios in QualNet. Effect of mobility on data transfer in ad hoc mode. Effect of mobility on throughput in infrastructure mode. Compare AODV and DYMO routing. VoIP with H.323 in infrastructure mode. Multicasting in wired and wireless scenarios. Analog sensors with the Scientech 2311 sensor network setup. Read temperature and light sensors with SENSnuts. Convolutional encoding with hard and soft decision Viterbi decoding. Test applications of an RFID system. Set up a 5G NR private network. Optional: PN sequence, Gold code and DSSS. Optional: GPS position and survey plotting. Optional: link two ZigBee modules. Optional: AWGN samples from an SDR receiver. Optional: hand-off power levels in a virtual lab. Optional: level based routing multi-hop network in SENSnuts."
  ];
  TEXT.EM = [
    "Significance of measurements, different methods of measurements, Instruments used in measurements, Electronic Instruments and its classification, Elements of a Generalized Measurement System, Characteristics of instruments, Static characteristics, Errors in measurements, scale, range, and scale span, calibration, Reproducibility and drift, Noise, Accuracy and precision, Significant figures, Linearity, Hysteresis, Threshold, Dead time, Dead zone, Resolution and Loading Effects.",
    "Introduction of DC and AC Bridges: Wheatstone Bridge, Kelvin Double Bridge, Maxwell’s Bridge, and Hay’s Bridge, Anderson’s Bridge, Schering’s Bridge, Wien’s Bridge, Sources of errors in Bridges and their elimination by shielding and grounding, Q meter.",
    "Transducers: Definition, Classification, Principle of Analogue transducer: Resistive (Strain Gauge, POT, Thermistor and RTD), Capacitive, Piezoelectric, Thermocouple and Inductive (LVDT and RVDT) transducer, Working principle of Digital Transducer and Optical transducer. Application of above transducers to be discussed on the basis of Pressure, Displacement, Level, Flow and Temperature measurements.",
    "Analogue Instruments: Classification and Principles of Operation, Working Details Moving Coil (PMMC) and Moving Iron Instruments Construction, DC Ammeter, DC Voltmeter, Series and Shunt type Ohmmeter. Analogue Electronic voltmeter, DC Voltmeter with chopper type DC amplifier.",
    "Digital Instruments: Sample-and-hold circuit, Digital Voltmeters, Digital Multimeters, Digital frequency Meter, Sampling oscilloscope, Storage CROs, Digital Storage Oscilloscopes"
  ];
  TEXT.EML = [
    "Temperature with RTD, thermocouple or thermistor. Pressure with a strain gauge. Torque with a load cell. Displacement with an LVDT. Speed with photo-reflective and magnetic pickups. Vibration with a piezoelectric accelerometer. Calibrate pressure instruments with a dead weight tester. AND/OR logic on a pneumatic trainer. Flow measurement and control with orifice, U-tube manometer and rotameter. Level measurement and control with capacitive sensors. Logic gates and lift control on a PLC trainer. Logic gates, CRO and function generator in LabVIEW."
  ];
  TEXT.PSA = [
    "Introduction: Power System Components and their representation: Components representation, Single Line diagram, Per unit system representation, advantages of Per unit system, Transformer effect in per unit system, Reactance diagram, Impedance diagram.",
    "Load flow Analysis: Load flow problem, Different types of buses, Ybus formulation, Derivation of load flow equations, Solution technique using Gauss-Seidel and NR method for Load Flow Problems, Sparsity and Gaussian Elimination Technique.",
    "Symmetrical Short Circuits Analysis: Short circuit of a Synchronous machine on no load, short-circuit of loaded synchronous machine, Thevenin's equivalent and Z-Bus formulation Technique.",
    "Symmetrical Components: Transformation, Phase shift in star-delta transformer, Sequence impedance and sequence networks of transmission line, Synchronous machine, Transformer and load. Unsymmetrical Short Circuits: Symmetrical component analysis of unsymmetrical short circuits, Single line to ground fault, Double line to ground fault and line to line fault.",
    "Power system stability problem, Swing equation, System response to small disturbances, Power angle equation and diagram, Transient stability, Equal area criterion, Measures for improving transient stability."
  ];
  TEXT.ED = [
    "Electrical Drives: An Introduction, Parts of Electrical Drives; ac and dc Drives, fundamental torque equations, Speed torque conventions and multi-quadrant operation; calculation of equivalent drive parameters, Different load torques and their nature; steady state stability; load equalization.",
    "Selection of Motor rating and its control: Introduction, thermal model of a motor, Classes of Motor Duty cycle, selection of motor and its rating, Closed-loop and open loop control of drives, Modes of Operation; speed control & Drive classifications; closed - loop control of Drives; speed and current sensing; manual, semi-automatic & automatic control.",
    "D.C. Motor Drives: Introduction, Performance characteristics of DC Motors & their Modifications; Starting of DC motors & their Design, Electric Braking; Speed Control of DC motor; Converter controlled DC Drives; Single phase converter drives, three phase converter drives, Dual converter drives, Chopper controlled dc drives, Closed loop control of dc motor, selection of components and their specifications for Dc drives.",
    "Phase Controlled Induction Motor Drives: Introduction, Speed-torque characteristics, Starting & Braking of IM; effects of unbalancing and harmonics on IM, Speed Control techniques, Stator voltage control, Closed Loop schemes for phase-controlled IM drives, Rotor resistance control, Slip speed control, Slip power recovery schemes. Frequency Controlled Induction Motor Drives: Scalar control, Variable frequency control, constant volts/Hz control, Voltage source inverter (VSI) control using PWM techniques, Closed Loop speed control of VSI drives, Control from a current source Inverter (CSI), Closed Loop speed control of CSI drives, Comparison of CSI and VSI drives. Selection of components and their specification for AC drives.",
    "Synchronous Motor Drives: Starting, Pull-in and Braking with Fixed Frequency Supply; Variable Speed Drives, Modelling and control of PMAC machine, Close loop speed control of Synchronous Machines."
  ];
  TEXT.MLE = [
    "Introduction: Introduction to Machine Learning, The concept Learning task, General-to-specific ordering of hypotheses, Version spaces, Inductive bias, Over-fitting, Cross-Validation, Machine Learning Applications.",
    "Probabilistic Models: Maximum Likelihood Estimation, MAP, Bayes Classifiers, Minimum description length principle, Bayesian Networks, Inference in Bayesian Networks, Bayes Net Structure Learning.",
    "Supervised learning: Decision Tree Learning, Instance-Based Learning: k-Nearest neighbor algorithm, Support Vector Machines, Support vector machines for classification and regression, Kernel methods, Basic of Artificial Neural Networks, Linear threshold units, Perceptron’s, Multilayer networks and back-propagation. Ensemble learning: Boosting, Bagging, Random Forest.",
    "Unsupervised learning: K-means and Hierarchical Clustering, Fuzzy-C-means, Gaussian Mixture Models, EM algorithm, Hidden Markov Models.",
    "Computational Learning Theory: Probably Approximately Correct (PAC) learning, Sample complexity, Computational complexity of training, Vapnik-Chervonenkis (VC) dimension, Reinforcement Learning."
  ];
  TEXT.ACT = [
    "Concepts of State, State Variables: Development of state-space models. State and state equations, State equations from transfer function from state equations. State transition matrix, Solution of State equation, Transfer Matrix, State variables and linear discrete-time systems.",
    "Controllability and Observability: Controllable and observable State models, Controllability and observability for discrete-time systems.",
    "State Variable Feedback: Asymptotic state observers. Control system design via pole placement",
    "Optimal Control Systems: Introduction, Performance indices, Optimal control problems- Transfer function approach, State variable approach; Parameter optimization. Stability of Non-Linear Systems: Stability concepts. Stability analysis using Lyapunov’s Direct method; Popov’s stability criterion.",
    "Non-Linear Systems: Introduction. Common nonlinearities. Methods of studying non-linear systems: Linearization; Describing function analysis; Phase plane analysis. Adaptive Control Systems: Performance indices. Adaptive Controllers, Identification of dynamic characteristics of the plant."
  ];
  TEXT.RE = [
    "Introduction to Robotics Engineering. Degrees of Freedom for Open and Closed loop systems, Serial robot kinematics: Transformation matrices and homogeneous coordinates, Composite rotation matrix, Rotation about an arbitrary axis, Euler angle representation. Links, Joints and their parameters, Denavit-Hartenberg representation, Forward kinematics.",
    "Inverse kinematics of serial robot: Geometrical and Algebraic Approach. Velocity analysis: Jacobian matrix, Acceleration analysis. Role of Jacobian in robot Statics. Gravity compensation.",
    "Dynamics of serial robots: Lagrange-Euler formulation, Newton Euler approach, Motion equations of a manipulator. Inverse and Forward dynamics approaches.",
    "Trajectory planning: Cartesian and Joint space trajectories, Cubic trajectory. Linear control of manipulator: Feedback and closed-loop control, Control of second order system, Trajectory following control, Modeling and control of a single joint.",
    "Parallel robot structures, Inverse kinematics of parallel robots, Classical Industrial robot systems, PUMA, and SCARA configurations, Robotic system integration, Industrial applications of robotics."
  ];
  TEXT.AE = [
    "Introduction- Definition of an automobile, general aspect of an automobile and their classifications, basic requirements of motor vehicles (i.e. passengers and commercial vehicles), chassis and its components, chassis classification, Frame- its functions and different loads on the frame, frame sections and types, Automobile body and its architecture, aerodynamic considerations in body profiling, automobile components and their functions.",
    "Mechanics of Motor Vehicle: Power for propulsion, rolling, air and grade resistance, traction and tractive effort, road performance curves, Acceleration, gradeability and draw bar pull, calculation of maximum acceleration, maximum tractive effort and reactions for different drives.",
    "Power Transmission Systems: General Arrangement of clutch, friction clutch, gear box, torque transmission. Fluid flywheel, sliding, constant and synchromesh type gear box, epicyclic gear box, live axle transmission, rear engine vehicles, type of axles, axle less transmissions, four wheel drive, torque converter, turbo transmitter converter, automatic transmission, Borg-Warner transmission, Automatic control.",
    "Drive Lines, Brakes and tyres: Universal Joint, Propeller shaft, Live rear axle, final drive, torque reaction, thrust systems, differentials, wheel bearing, front Axle and rear axle, Steering Mechanism and carriage unit, primary construction, Ackerman linkage, centre point steering, Axle construction, wheel alignments, independent and dead axle suspension, frame design, types and action of springs and dampers, chassis lubrication, Brakes, functions and methods of operation, types, linkages, hydraulic mechanism servo and power brakes, types of tyres and tubes.",
    "Modern Technology and Microprocessors in Automobiles: Introduction to hybrid vehicles, components, applications, Introduction to electrical components used in hybrid and electric vehicles, configurations, introduction to energy storage requirements in hybrid and electric vehicles, battery based energy storage, fuel cell based energy storage, hybridization of different energy storage devices, Microprocessor and Microcomputer controlled devices in automobiles, instrument cluster, Voice warning system, travel information system, keyless entry system."
  ];
  TEXT.CAD = [
    "Introduction to CAD; Product life cycle; Input/output devices; Different Coordinate systems; Basic features available in CAD systems; 3D Modeling and viewing; Modeling aids and tools offered by CAD systems.",
    "Representation of lines, curves; Line and Curve generation algorithm: DDA, Bresenham’s algorithms.",
    "Analytic Curves; Synthetic Curves: Concept of continuity, cubic spline curve, Bezier curve, B-Spline curve and NURBS.",
    "Geometric Transformations; Translation, Scaling, Reflection, Rotation, Mappings of Geometric Models; Projections, Animations.",
    "Introduction to assembly modeling, IGES, STEP & DXF data exchange format."
  ];
  TEXT.PPE = [
    "Introduction: Principal types of power plants, special features, Advantages and Limitations. Elements of Modern Power Station, Importance of central power station, Review of electricity generation and energy scenario in Indian as well as world context. Application and future trend of developments.",
    "Thermal Power Plants: Major components, fuels and their properties, storage, preparation, handling and burning, Ash handling and dust collection, Air pre-heater, Feed water treatment plants, insulation, Heat balance of power plant, Modern development in steam boiler.",
    "Diesel and Gas Turbine Power Plants: Introduction, various system required for operation of Diesel Power Plant. Components of gas turbine power plant, different arrangements, optimum design of Gas turbine unit for combined cycle plant, comparative study of diesel and gas turbine plants. Hydraulic Power Plants: Different types of hydraulic power plants, rain fall and run-off measurements and plotting of various curves for estimating power available with or without storage.",
    "Nuclear Power Plants: Nuclear Reactors, Types of reactors, Pressurized water reactors, boiling heater reactors, Heavy water-cooled and moderated (CANDU) reactor, Gas-cooled reactors, Liquid metal cooled reactors, Indian Nuclear power installations. Non-Conventional Power Plants: Geothermal power plants, Tidal power plants, Wind power plants, solar power plants.",
    "Combined operation of different power plants: Introduction, Advantages of combined working, load division between power stations, storage type hydro-electric power plant in combination with steam plant, Instrumentation and control. Economic Analysis: Difference between Base load and peak load plants, Different terms and definitions, Performance and operating characteristics of power plants, Load division, Tariff method for Electrical Energy."
  ];
  TEXT.HPC = [
    "Introduction to hydraulic and pneumatic systems, advantages and limitations, general layout of components. ISO symbols. Standard tubing sizes. Types of hydraulic fluids and its properties. Governing laws, Power, energy and flow rate calculations. Effect of viscosity on hydraulic system operation, Basic types and constructions of hydraulic pumps and actuators.",
    "Distribution system, Sizing and flow rate requirements, Connectors and couplings. Basics of hydraulic flow in pipes, Hydraulic circuit analysis, flow and pressure measurement, losses due to friction. Control components in hydraulic systems, pressure, flow, direction control valves, Servo valves, Fuses, shock absorbers, and switches.",
    "Hydraulic circuit design and analysis, Single and double acting cylinder operation, regenerative circuit, pump unloading circuit, double pump hydraulic system, automatic cylinder sequencing, synchronizing and reciprocating circuit, speed control, braking, transmission systems, Mechanical and Hydraulic servo system.",
    "Air preparation and components, Properties of air, Gas laws, Compressors, energy storage device, accumulator, energy storage in accumulator, Conditioners, control valves, pneumatic actuators and vacuum systems. Pneumatic circuit design and analysis, energy losses.",
    "Programmable Logic Controllers, Introduction to Boolean algebra, Ladder logic diagram, Moving Part Logic (MPL) control systems, safety, maintenance and troubleshooting of hydraulic and pneumatic systems, filters, strainers, regulators, lubricators, reservoir."
  ];
  TEXT.RAL = [
    "Pneumatic circuit for one double acting cylinder. Two double acting cylinders operated sequentially. Double acting cylinder with an On/Off controller. Control process parameters with a PID controller. Industrial KUKA robot: frames, safety, teach pendant. DH parameters of the KUKA KR-5. Tool calibration of the KUKA KR5. Base calibration of the KUKA robot."
  ];
  TEXT.AEL = [
    "Two and four stroke CI and SI engines. Engine fuel systems: carburettor, injector, fuel pump, MPFI, SPFI, CRDi. Engine lubrication and cooling. Supercharging and automobile electrical system. Clutch, gearbox and torque converters. Universal joint, back axle, propeller shaft and differential. Mechanical, hydraulic, servo and power braking. Front axle, steering geometry and wheel alignment. Springs, torsion bars, independent suspension, shock absorbers. Tyres and wheel balancing. Performance of a power steering system. Charging and ignition system. Assembly and disassembly of a 6-cylinder diesel engine."
  ];
  TEXT.CADL = [
    "Understanding AutoCAD. Commands: units, limits, grid, line, pline, donut, polygon, chamfer, fillet, offset, text, detext. Part drawing without dimensions. Dimensioned complex geometry such as a stuffing box. Understanding Creo. 3D components in Creo with plan, elevation and side view. Parts and assembly of foot step bearing and steering wheel. Parts and assembly of clutch plate and knuckle joint. Solid models in ANSYS. Deflection and stresses in 2D and 3D trusses. Deflection and stresses in beams. Steady state heat analysis of plane and axisymmetric parts."
  ];
  TEXT.SD2 = [
    "Structural Steel and Design Approaches: Engineering properties and characteristics of structural steel, Types of sections, Rolling process – necessity and importance. Loads and loading standards, assessment of lateral loads as per IS codes. Introduction to Plastic analysis, Methods of design – working stress, LRFD and Limit state design.",
    "Connections: Bolted connections - Design of bolted connections subjected to direct and eccentric loadings. Welded connections - Design of welded connections subjected to direct and eccentric loadings.",
    "Design of Tension Members: Types of tension members, sectional areas, types of failure, design strength, design of tension members, lug angles and splices.",
    "Compression Members and foundation design: Types of section, section classification, column formulae, buckling classification. Design strength of simple members and struts, Design of built up and compound members including splicing, lacing and battening, Design of column bases and foundation.",
    "Design of Flexural Members: Concept of lateral restraint, laterally supported and unsupported beams, section classification, Elastic and plastic sections modulus, Determination plastic section modulus of sections, IS criteria for design, Design of simple and plated beams"
  ];
  TEXT.SD = [
    "Introduction: Overview of Structural Dynamics, Single Degree of Freedom Systems – Analysis of Free Vibrations – undamped and damped systems, estimation of damping by logarithmic decrement method.",
    "Formulation of equation of motion for generalized SDOF dynamic problems using virtual work method, Response of SDOF systems to Harmonic, Periodic, Impulse Loads",
    "Formulation of equation of motion for two/three DOF systems, finding mode shapes and frequencies by solving the determinantal equation and iterative techniques, use of sweeping matrices for obtaining higher modes, Modal superposition.",
    "Response of single and multiple DOFS systems to Earthquake Loading using Time-Stepping Methods based on Forward Cauchy Euler, Backward Cauchy Euler, Central Difference Method, Newmark-Beta Method and Trapezoidal Rule, Accuracy, stability of numerical methods.",
    "Earthquake response analysis of multi-DOF systems subjected to earthquake ground motion, Concept of modal mass and mode participation factors, Response Spectrum Analysis, Introduction to IS code provisions regarding earthquake."
  ];
  TEXT.SWM = [
    "Fundamentals of Solid Waste Management and ISWM system: Sources and types of Municipal Solid Waste, waste generation rates, factors affecting generation, composition, characteristics, functional elements of solid waste management, Municipal Solid Waste Rules, concept of ISWM system, effects of improper disposal of solid waste.",
    "Waste collection, transportation and processing: Methods of collection of municipal solid wastes, collection vehicles, primary and secondary collection, manpower, collection routes, vehicle routing, transfer station – location and operation. Waste processing, component separation and volume reduction, various processing technologies, biological and chemical conversion methods, resource and energy recovery, and thermal processing methods",
    "Treatment and disposal: Composting, bio methanation, incinerator, pyrolysis, landfill, leachate management and gas control; Environmental monitoring systems for landfill sites, resource recovery.",
    "Radioactive and biomedical waste management: sources, classification, health and safety aspects, management of radioactive wastes; Biomedical wastes: sources and categories of biomedical wastes, segregation and color coding, treatment and disposal of biomedical wastes, biomedical wastes management and handling rules",
    "Hazardous waste management: Sources and characteristics, Classification, health and environmental impacts. Safe storage, transport and treatment of hazardous waste, Hazardous waste management, handling and transboundary movement rules."
  ];
  TEXT.HAE = [
    "Introduction - Ports and Harbours: History and development of water transportation; Types of water transportation; Advantages and disadvantage; Classification; Differences between port and harbour and their requirements; Site selection; Essential features of a good harbour- size, depth, turning basin, harbour entrances, Natural phenomena –Tides, Wind and Waves, Littoral drift",
    "Components of a harbour, Navigational aids: Harbour works – Breakwaters, Wharves, Piers, Jetties, Quays, Berthing structures –Dolphins, Trestles, Moles, Mooring accessories. Apron; Transit sheds; Warehouses, Dredging –Different types and their operation. Navigational aids –Necessity, different types and requirements",
    "Docks, Introduction to Airways: Types –Wet docks, Tidal basins, Repair docks, Dry docks, Floating docks, Marine railway; Locks and lock gates; Introduction –History & development of air transport, Advantages and disadvantages Airport Planning –Regional planning, Factors affecting site selection, Surveys; Airport classification. Airport obstructions –Zoning laws, Classification of obstructions, Imaginary surfaces, Approach zone, Turning zone",
    "Runway: Orientation –Wind rose diagram, Basic runway length, Corrections for elevation, temperature and gradient, Geometric design, Cruising speed, Air speed, Beaufort scale, Different types of runways, Taxiway and its design, Airport capacity, Loading Apron, Holding Apron.",
    "Terminals, Air Traffic Control and Visual Aids.: Terminal area –Functions, Apron, Hangar, Aircraft parking system, Airport layouts; Landing aids- Airport markings and lights; Landing systems – Visual Landing system and Instrument landing system"
  ];
  TEXT.CAAD = [
    "Use of latest software packages with pre-processors and post-processor facility for analysis and design of Civil Engineering problems."
  ];
  TEXT.SEL = [
    "Cement: fineness. Cement: specific gravity. Cement: consistency. Cement: setting times. Cement: soundness. Cement: compressive strength. Aggregates: sieve analysis. Aggregates: specific gravity and water absorption. Aggregates: bulking of sand. Bricks: water absorption, specific gravity and compressive strength. Fresh concrete: slump cone. Fresh concrete: compaction factor. Hardened concrete: compressive strength. Hardened concrete: flexural strength. Hardened concrete: split tensile strength. Non-destructive: ultrasonic pulse velocity. Non-destructive: rebound hammer."
  ];
  TEXT.GEL = [
    "Moisture content and specific gravity. Atterberg limits. Grain size distribution. Proctor compaction test. Unconfined compression test. Triaxial test. Vane shear test. Direct shear test. Sand replacement and core cutter test. Permeability test (constant and variable head)."
  ];
  TEXT.TEL = [
    "Aggregate shape test. Aggregate impact value test. Los Angeles abrasion test. Specific gravity and softening point of bitumen. Viscosity of bitumen. Ductility of bitumen. Flash and fire point of bitumen. Penetration value of bitumen. Marshall apparatus. Falling weight deflectometer test on a road. Traffic volume and spot speed study."
  ];
  TEXT.ACL = [];
  TEXT.EW = [];
  TEXT.PEL = [];
  TEXT.COMM = [
    "Building a Business Vocabulary: Vocabulary related to company culture, Phrasal verbs Board, bottom line, revenues, etc.; Words related to leadership skills: founder, etc.; Types of management; Abbreviations; Meeting related vocabulary; Vocabulary related to submitting tenders; Pricing Dedicated, resources, etc.; Verb–noun collocations; Linking words and phrases Existing, identify, etc.; Brand-building, etc.; Types of advertising Households, etc.; Synonyms for increase and decrease; Solicit, risk-averse, etc.; Phrasal verbs and expressions like go bust, stock price, etc.; Vocabulary from profit-and-loss account; and balance sheet; Theatre vocabulary Break down, running costs, etc; Bank charges, bookkeeping, etc.; Formal expressions; Types of workers; Ways of working; Phrases for negotiating; Benefits, premise, etc.; Adverbial phrases; Acquisitions, year on year, etc.; Adjectives and adverbs of frequency; Discourse markers for short talks.",
    "Listening at the Workplace: Listening to descriptions of company culture; Listening to a talk on leaders and managers; Advice for communicating effectively with colleagues; Listening to a talk on Customer Relationship Management; Listening to a presentation; Listening to a talk on effectiveness of advertising; Listening to a talk on sales activities; Listening to a sales pitch; Listening to a sales forecast; Listening to a business conversation; Listening to people talk about their jobs; Listening to interviews with production managers; Listening to staff complaints and demands; Listening to a talk on risk in business.",
    "Oral communication at the workplace: Describing company culture; Talking about good leaders; Communicating in meetings; Discussing customer-supplier relationships; Presenting information from charts; Presenting from a text; Cost-effective advertising; How to advertise software; Using the Internet for advertising; Finding out about work problems; Making a sales pitch; Negotiation, problems and advice; Talk: teleworking, etc.; Talking about your present job; Describing charts; Presentations on productivity; Negotiating an agreement; Describing the company you work for; Useful hints for making presentations; Making a presentation; Discussion on staff retention, market share, etc.",
    "Reading for Business: Reading internal messages (memo, email, note, notice); Reading a summary of action points; Reading a business forecast; Reading articles on Customer Relationship Management; Reading about how a company prepares tenders; Reading a proposal; Reading extracts on measuring the impact of advertising; Reading a brief sales report; Reading a productivity report; Reading a memo from a CEO; Reading a business letter.",
    "Business Correspondence: Replying to messages; Writing and replying to a memo, email or notice; A proposal for investigating new markets; A report on advertisers and target audiences; A sales report based on a chart; Report on a sales event for a product launch; A proposal for sponsoring an arts or sports event; Letter complaining about late payment; Email summarising results of negotiation; Short report on stress and absenteeism; Report on changes to company organization; Memo summarising agreement; Proposal to give your company a more ethical image; Letter to prospective customers; Letter expressing interest in business approach."
  ];

  if (typeof module !== 'undefined' && module.exports) module.exports = TEXT;
  else root.SYLLABUS = TEXT;
})(this);
