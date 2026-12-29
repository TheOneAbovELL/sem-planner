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

  if (typeof module !== 'undefined' && module.exports) module.exports = TEXT;
  else root.SYLLABUS = TEXT;
})(this);
