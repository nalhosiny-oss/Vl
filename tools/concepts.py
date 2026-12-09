"""Cross-course links: «هذا المفهوم في مقررات أخرى».

Every lab tab whose title matches a concept below is linked to the tabs of the
same concept in OTHER courses. Writes:
  public/offline/concepts.json  concepts with their lab tabs, chapter pages and titles
  (read by public/assets/related.js in every lab, and by the page /concepts)
Run after adding labs:  python tools/concepts.py   (also run by tools/offline_manifest.py)
"""
import collections
import json
import os
import re

PUB = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public"))

# id, Arabic name, English name, regex on the tab title (case-insensitive)
C = [
    # ---- optics & lasers
    ("interference", "التداخل", "Interference",
     r"(?<!م)تداخل|يونج|young|الشق المزدوج|double slit|two-beam fringes|حلقات نيوتن|لويد|newton.s rings|interference colou|الأغشية الرقيقة|thin films$|equal thickness|airy"),
    ("interferometers", "مقاييس التداخل (ميكلسون وفابري–بيرو)", "Interferometers (Michelson, Fabry–Perot)",
     r"ميكلسون|مايكلسون|michelson|فابري|fabry|mach.zehnder|جامين|fourier-transform spectrometer|microring"),
    ("diffraction", "الحيود", "Diffraction",
     r"حيود|حافة فرينل|الشق الأحادي|المحزوز|grating|diffraction(?! database)|fraunhofer|fresnel reconstruction|acousto-optic"),
    ("xray_bragg", "الأشعة السينية وقانون براغ", "X-rays and Bragg's law",
     r"براغ(?! peak)|bragg.s law|bragg reflector|الأشعة السينية|x-ray|ewald|reciprocal lattice|الشبكة المقلوبة|moseley|scherrer"),
    ("polarization", "الاستقطاب", "Polarization",
     r"استقطاب|polariz|مالوس|بروستر|brewster|stokes param|الكالسيت|الصفائح البلورية|النشاط الضوئي|pockels|faraday isolator|liquid-crystal|index ellipsoid"),
    ("geometric_optics", "الانعكاس والانكسار والعدسات", "Reflection, refraction and lenses",
     r"الانعكاس والانكسار|reflection (&amp;|&|and) refraction|reflection and refraction|المرآة|المرايا|mirror(?!s \()|العدسات|lenses|العمق الظاهري|apparent depth|fresnel equations"),
    ("coherence", "الترابط وأحادية اللون", "Coherence",
     r"ترابط|coherence(?! length)|الأحادية"),
    ("laser_principle", "مبدأ الليزر: الانبعاث المستحث والانعكاس السكاني", "Laser principle: stimulated emission, inversion and gain",
     r"المستحث|stimulated|الانعكاس السكاني|population inversion|فكرة الليزر|^الكسب|الكسب الكلي|ثلاثي ورباعي|rate equations and l|l–i curve|edfa|raman amplifier|gain saturation"),
    ("resonator_modes", "مرنان الليزر والأنماط والحزمة الغاوسية", "Laser cavity, modes and Gaussian beams",
     r"الأنماط الطولية|الأنماط المستعرضة|الاستقرارية|الحزمة الغاوسية|عامل النوعية|beam propagation|supermodes"),
    ("laser_dynamics", "ديناميكا الليزر والنبضات والفوضى", "Laser dynamics, pulses and chaos",
     r"ذبذبة الاسترخاء|ضبط عامل النوعية|تبديل الكسب|تثبيت الأنماط|النبضات المتقطعة|التضمين والفوضى|laser dynamics and modulation"),
    ("spectral_lines", "عرض الخط الطيفي وتوسعه", "Spectral line width and broadening",
     r"توسّع الخط|ثقب الاحتراق"),
    ("fiber_waveguides", "الأدلة الموجية والألياف البصرية", "Waveguides and optical fibres",
     r"الألياف|fib(re|er)|waveguide|coupler|guided waves"),
    ("holography", "الهولوغرافيا", "Holography", r"هولوغ|hologra|dhi\b"),
    ("photodetectors", "كواشف الضوء والضجيج", "Photodetectors and noise",
     r"الثنائي الضوئي|photodiode|p-i-n|apd|photon statistics and pmt|pixel noise|pmt gain|ber and sens"),
    # ---- waves & oscillations
    ("shm", "الحركة التوافقية البسيطة", "Simple harmonic motion",
     r"الحركة التوافقية|الإزاحة والسرعة والتسارع|الدائرة المرجعية|النابض الأفقي|المتذبذب التوافقي ثنائي|استنتج ثابت النابض|harmonic motion"),
    ("pendulum", "البندول", "The pendulum",
     r"بندول|pendulum"),
    ("damped_driven", "الاهتزاز المخمّد والقسري والرنين", "Damped and driven oscillations, resonance",
     r"مخمّد|المخمد|التخامد|التخميد|damped|القسري|الرنين(?! المغناطيسي| في الأعمدة)|^resonance$|منحنى الرنين|القدرة الممتصة|الظواهر العابرة|معامل الجودة"),
    ("coupled_modes", "المذبذبات المقترنة والأنماط العادية", "Coupled oscillators and normal modes",
     r"مقترن|الأنماط العادية|normal modes|البندول المزدوج"),
    ("superposition_beats", "تراكب الاهتزازات والضربات وليساجو", "Superposition, beats and Lissajous figures",
     r"الضربات|beats|ليساجو|التراكب المتعامد|تراكب n|اهتزازان بالتردد|التراكب وفرق الطور|ترددان متقاربان|التردد نفسه وفرق الطور|السعة المحصلة"),
    ("travelling_waves", "الموجات المتنقلة وسرعة الموجة", "Travelling waves",
     r"الموجة المسافرة|الموجة الجيبية المتنقلة|سرعة الموجة|الموجة على وتر|معادلة الموجة|wave equation|الموجة المستوية|الوتر المهتز|الموجات في بعدين|الطاقة وانتقالها"),
    ("standing_waves", "الموجات الموقوفة والأعمدة الهوائية", "Standing waves and air columns",
     r"الموقوفة|الواقفة|موجتان متعاكستان|الأعمدة الهوائية|الأنماط العادية للوتر|الطبلة|standing wave"),
    ("doppler", "تأثير دوبلر", "Doppler effect", r"دوبلر|doppler shift"),
    ("fourier", "تحليل فورييه والطيف", "Fourier analysis and spectra",
     r"فورييه|fourier|dft|fft|التوافقيات|المجاميع الجزئية|parseval|بارسيفال|الالتفاف|convolution"),
    # ---- mechanics
    ("vectors", "المتجهات وأنظمة الإحداثيات", "Vectors and coordinate systems",
     r"المتجهات(?! الذاتية| الدو)|المركبات|الجمع بالرسم|الجمع بالمركبات|الضرب في عدد|components|graphical addition|adding by comp|multiplying by a scalar|الإحداثيات|coordinates|التدرج|التباعد والدوران|نظريتا جاوس وستوكس|integral theorems"),
    ("kinematics", "الحركة في بعد واحد والسقوط الحر", "1-D motion and free fall",
     r"الإزاحة والمسافة|السرعة اللحظية|التسارع الثابت|السقوط|free fall|displacement|instantaneous velocity|constant acceleration"),
    ("projectiles", "المقذوفات ومقاومة الهواء", "Projectiles and air resistance",
     r"مقذوف|projectile|قوة تعتمد على السرعة"),
    ("newton_laws", "قوانين نيوتن والاحتكاك", "Newton's laws and friction",
     r"القصور|القانون الثاني|الفعل ورد الفعل|^الاتزان$|الاحتكاك|النظام المتصل|المستوى المائل|inertia|second law|action and reaction|^equilibrium$|friction|connected objects|الكتلة والوزن|mass and weight"),
    ("work_energy", "الشغل والطاقة وحفظها", "Work, energy and conservation",
     r"الشغل|طاقة الوضع|القدرة$|القوى المحافظة|work|potential energy|^power$|الزنبرك|spring \(variable|الكتلة والطاقة|الطاقة وكمية الحركة"),
    ("momentum", "كمية الحركة والتصادمات", "Momentum and collisions",
     r"تصادم|collision|كمية الحركة|البندول القذفي|الصاروخ|مركز الكتلة"),
    ("circular_central", "الحركة الدائرية والقوى المركزية ومدارات الكواكب", "Circular motion, central forces and orbits",
     r"الحركة الدائرية|circular motion|القوة المركزية|الجهد الفعّال|كبلر|kepler|مدار|orbit|سرعة الإفلات|الأجسام الثلاثة|جسمان حول"),
    ("rotation", "الدوران والأجسام الجاسئة", "Rotation and rigid bodies",
     r"التسارع الزاوي|rigid body|heavy top|العزم على ملف|torque"),
    ("noninertial", "الأطر غير القصورية", "Non-inertial frames", r"كوريوليس|فوكو|الإطار المتسارع"),
    ("lagrange_hamilton", "صياغة لاغرانج وهاملتون وفضاء الطور", "Lagrangian, Hamiltonian and phase space",
     r"لاغرانج(?! وظاهرة)|lagrang(?!e multipliers)|هاملتون|hamilton|فضاء الطور|phase.space|الإحداثي الدوري|خرزة|bead|noether|canonical maps|symplectic|brachistochrone"),
    ("chaos", "الفوضى والأنظمة غير الخطية", "Chaos and nonlinear dynamics",
     r"فوضى|الفوضى|chaos|اللوجستية|logistic|لورنز|lorenz|hénon|poincaré|bifurcation|الحساسية للشروط"),
    ("relativity", "النسبية الخاصة", "Special relativity",
     r"نسبي|relativ|تمدد الزمن|time dilation|مفارقة التوأمين|مايكلسون ومورلي|lorentz group|kinematic invariants|uniformly moving charge|aberration"),
    ("elasticity_fluids", "المرونة والموائع", "Elasticity and fluids",
     r"هوك|معامل يونغ|معامل القص|معامل الحجم|باسكال|أرخميدس|الطفو|الضغط والعمق|برنولي|تورشيللي|بوازوي|اللزوجة|التوتر السطحي"),
    # ---- heat & statistical physics
    ("temperature_heat", "الحرارة ودرجة الحرارة والمسعر", "Temperature, heat and calorimetry",
     r"الاتزان الحراري|موازين الحرارة|المقاييس$|المسعر|الحرارة الكامنة|التمدد الحراري|thermal equilibrium|thermometers|temperature scales|calorimetry|latent heat|thermal expansion|منحنى التسخين|الترمومتر|تبريد نيوتن|التبريد"),
    ("first_law", "القانون الأول والعمليات الحرارية", "First law and thermodynamic processes",
     r"^القانون الأول$|^first law$|الإنثالبي|العمليات الحرارية|كليمان|p-v"),
    ("entropy_second_law", "القانون الثاني والإنتروبي ودورة كارنو", "Second law, entropy and Carnot cycle",
     r"الإنتروبي|entropy|كارنو|carnot|العكوسة|القانون الثالث|دالة جبس|الجهود الحرارية|free energy"),
    ("kinetic_gas", "النظرية الحركية وتوزيع ماكسويل", "Kinetic theory and Maxwell distribution",
     r"ماكسويل للسرعات|توزيع ماكسويل|maxwell speed|maxwellian|غاز في صندوق|مركبة واحدة للسرعة|فان دير فالس|van der waals|ideal gas|التوزيع المتساوي"),
    ("boltzmann_partition", "توزيع بولتزمان ودالة التجزئة", "Boltzmann distribution and partition function",
     r"بولتزمان|boltzmann|دالة التجزئة|partition function|النظام ثنائي المستوى|الحالات المجهرية|نظامان يتبادلان|ensemble|einstein solids"),
    ("quantum_statistics", "إحصاء فيرمي–ديراك وبوز–آينشتاين", "Fermi–Dirac and Bose–Einstein statistics",
     r"فيرمي-ديراك|غاز فيرمي|fermi (gas|energy|surface)|بوز|bose|مقارنة الإحصاءات|الانبعاث الحراري الأيوني"),
    ("blackbody", "إشعاع الجسم الأسود", "Blackbody radiation", r"الجسم الأسود|blackbody"),
    ("heat_capacity_solids", "الحرارة النوعية للجوامد والفونونات", "Heat capacity of solids and phonons",
     r"الحرارة النوعية|specific heat|debye|ديباي|الأنماذج الثلاثة|السلسلة أحادية الذرة|phonon"),
    ("phase_transitions", "تحولات الطور ونموذج آيزنغ", "Phase transitions and the Ising model",
     r"آيزنغ|ising|landau theory|landau–ginzburg|مخطط الطور|phase diagram|كلاوزيوس|liquid–gas|order–disorder|استقرار الأطوار"),
    # ---- electricity & magnetism
    ("coulomb_field", "قانون كولوم والمجال الكهربي", "Coulomb's law and the electric field",
     r"كولوم|coulomb(?! blockade)|المجال لشحنتين|field of two|خطوط المجال|field lines|الحلقة المشحونة|charged (ring|rod|disk)|خط مشحون|الشحن بالحث|charging by induction|حركة شحنة|charge moving|particle in a uniform|نقطة الاتزان|equilibrium point"),
    ("gauss", "قانون جاوس والتدفق الكهربي", "Gauss's law and electric flux",
     r"جاوس(?! وستوكس)|gauss|التدفق|flux through|closed surface|charge inside a cube|تدفق"),
    ("potential_capacitors", "الجهد الكهربي والمكثفات", "Electric potential and capacitors",
     r"الجهد(?! الفعّال)|جهد شحنتين|potential of two|^uniform field$|accelerating a charge|تسارع الشحنة|^المجال المنتظم$|مكثف|المكثفات|العازل والطاقة|العازل في مكثف|capacitor|capacitance|laplace.s equation|معادلة لابلاس|بواسون|poisson"),
    ("dc_circuits", "التيار والمقاومة ودوائر التيار المستمر", "Current, resistance and DC circuits",
     r"الانجراف|drift|مقاومة سلك|resistance of a wire|المقاومة والحرارة|resistance and temperature|التوالي والتوازي|series and parallel|electrical power|كيرشوف|القوة الدافعة|قانون أوم|ohm|حل دائرة|الدوائر الكهربائية|درودة|drude|four-point|resistivity|شحن المكثف"),
    ("magnetic_force", "القوة المغناطيسية على الشحنات والأسلاك", "Magnetic force on charges and wires",
     r"القوة على شحنة|force on a (moving charge|wire)|منتقي السرعات|velocity selector|مطياف الكتلة|mass spectrometer|قوة لورنتز|جسيم مشحون في مجال|charged particle in a magnetic|landau levels|مستويات لانداو|^\d\. circular motion$"),
    ("magnetic_sources", "مصادر المجال المغناطيسي (بيو–سافار وأمبير)", "Sources of the magnetic field (Biot–Savart, Ampère)",
     r"بيو|biot|أمبير|ampère|سلك طويل|سلكان متوازيان|parallel conductors|الملف اللولبي|solenoid|current loop"),
    ("induction", "الحث الكهرومغناطيسي", "Electromagnetic induction",
     r"فاراداي|faraday.s law|قاعدة لنز|lenz.s law|المولد|ac generator|المحاثة|motional emf|sliding bar|magnetic flux|magnetic braking|تيار الإزاحة"),
    ("ac_rlc", "دوائر التيار المتردد وRLC", "AC and RLC circuits",
     r"rlc|دائرة متردد|r, l or c|power in an ac|دائرة lc|المقوم|المرشح"),
    ("em_waves", "الموجات الكهرومغناطيسية ومعادلات ماكسويل", "Electromagnetic waves and Maxwell's equations",
     r"بوينتنغ|poynting|maxwell.s equations|الموجات في الأوساط|dipole radiation|antenna|rayleigh scattering|الطيف الكهرومغناطيسي|electromagnetic spectrum|radiation kink"),
    ("magnetism_materials", "المغناطيسية في المواد والرنين المغناطيسي", "Magnetism in matter and magnetic resonance",
     r"بارامغناطيس|فيرومغناطيس|المواد المغناطيسية|paramagnet|الرنين المغناطيسي|magnetic resonance|esr|nmr|spin precession|العزم المغناطيسي والمبادرة"),
    ("multipoles", "ثنائي القطب والأقطاب المتعددة", "Dipoles and multipoles",
     r"ثنائي القطب|الأقطاب المتعددة|multipole|التوزيع الزاوي"),
    # ---- quantum, atomic & molecular
    ("photon", "الفوتون والظاهرة الكهروضوئية وكومبتون", "Photons, photoelectric effect and Compton scattering",
     r"الكهروضوئية|photoelectric|كومبتون|compton|طاقة الفوتون|الفوتون والطيف|الفوتون والانتقالات|إنتاج الأزواج|نيوتن أم هيجنز|طبيعة الضوء|nature of light"),
    ("matter_waves", "موجات المادة ومبدأ الريبة", "Matter waves and the uncertainty principle",
     r"برولي|de broglie|اللايقينية|الريبة|uncertainty|دافيسون|الحزمة الموجية|حزمة موجية|wave packet|حزمة حرة|الشق المزدوج بالإلكترونات|التفسير الاحتمالي|التراكب والقياس"),
    ("schrodinger_wells", "معادلة شرودنغر: الآبار والحواجز والنفق", "Schrödinger equation: wells, barriers and tunnelling",
     r"الجسيم في صندوق|الصندوق ثنائي|square well|البئر|الحاجز|barrier|نفق|tunnel|shooting method|طريقة الإطلاق|quantum size|quantum dots|density of states and dim"),
    ("quantum_oscillator", "المتذبذب التوافقي الكمي", "Quantum harmonic oscillator",
     r"المتذبذب التوافقي(?! ثنائي)|هيرميت|مؤثرات السلم|مصفوفات المتذبذب|الحالة المتماسكة|anharmonic"),
    ("hydrogen_atom", "ذرة الهيدروجين ونموذج بور", "Hydrogen atom and Bohr model",
     r"هيدروجين|hydrogen|بور|bohr|رذرفورد|rutherford(?! backscatter)|فرانك-هيرتز|لاغير|الامتصاص والتأين|حركة النواة|مستويات الطاقة والطيف|كثافة الاحتمال"),
    ("angular_momentum_spin", "الزخم الزاوي والمغزل", "Angular momentum and spin",
     r"الزخم الزاوي|angular.momentum|الأنموذج المتجهي|vector model|الرفع والخفض|باولي|pauli matri|spherical harmonics|addition of two spins|clebsch|هوند|hund|رمز الحد|ls terms|لجندر المرافقة|الأعداد الكمية|التوزيع الإلكتروني"),
    ("zeeman_stark", "تأثيرا زيمان وشتارك والتركيب الدقيق", "Zeeman and Stark effects, fine structure",
     r"زيمان|zeeman|شتارك|stark|الدقة|fine structure|المغزلي المداري|قواعد الاختيار|مستويات الهيليوم"),
    ("perturbation", "نظرية الاضطراب والطرق التقريبية", "Perturbation theory and approximation methods",
     r"اضطراب|perturbation|التغايرية|variational|rayleigh–ritz"),
    ("molecular_spectra", "الأطياف الجزيئية: الدوران والاهتزاز ورامان", "Molecular spectra: rotation, vibration, Raman",
     r"الدوراني|الاهتزازي|رامان|raman(?! amplifier)|فرانك-كوندون|اليود|مستويات الجزيئات|اهتزازات الجزيئات|منحنى الطاقة والروابط|diatomic|uv-vis|ir ورامان"),
    ("spectroscopy_basics", "أساسيات الأطياف والمطياف والامتصاص", "Spectroscopy basics, spectrometers and absorption",
     r"أشكال الطيف|الانبعاث والامتصاص|بناء المطياف|بير-لامبرت|الامتصاص$|^\d\. الامتصاص|الامتصاص البصري|absorption and dispersion|interband|reflectance and the kramers"),
    # ---- solid state
    ("crystal_structure", "التركيب البلوري ومعاملات ميلر", "Crystal structure and Miller indices",
     r"التركيب البلوري|تراكيب بلورية|العيوب البلورية|الشبكات البلورية|ميلر|miller|unit cell|point groups|screw axes|rotations compatible|surface crystallography|systematic absences|spacings and directions|العيوب|الفراغات|lattice mismatch"),
    ("band_theory", "نظرية الحزم", "Band theory",
     r"الحزم(?!ة)|حزم الطاقة|band(?!width)|kronig|موجة بلوخ|tight binding|الإلكترون شبه الحر|العازل وشبه الموصل|metals, insulators|photonic crystal"),
    ("semiconductors", "أشباه الموصلات والوصلة p-n", "Semiconductors and the p-n junction",
     r"أشباه الموصلات|semiconductor|حاملات الشحنة|الوصلة|p-n|الثنائي|ثنائي زينر|carrier concentration|donor and acceptor|band bending|heterojunction|led spectrum|depletion depth|jfet|الترانزستور"),
    ("hall_effect", "تأثير هول", "The Hall effect", r"تأثير هول|hall effect|hall coefficient"),
    ("superconductivity", "الموصلية الفائقة", "Superconductivity",
     r"فائقة|superconduct|persistent|two gaps|gap symmetry|gl equations|transition temp|magnetization curves|type ii|مايسنر|meissner|جوزيفسون|josephson|cooper|bcs|vortex|flux quantization|cuprate|المجال الحرج|critical field"),
    ("thin_films", "الأغشية الرقيقة وطرق تحضيرها", "Thin films and their deposition",
     r"thin film|thin-film|evaporation|sputtering|spin coating|vacuum deposition|antireflection|dielectric mirror|ellipsometry|nucleation|superlattice|الأغشية الرقيقة"),
    # ---- nuclear & radiation
    ("nuclear_binding", "النواة وطاقة الربط", "The nucleus and binding energy",
     r"طاقة الربط|binding energy|خريطة النوى|nuclear size|nucleus: size|mass defect|semi-empirical|قطرة السائل|القشرة|يوكاوا|valley of stability"),
    ("radioactive_decay", "النشاط الإشعاعي وعمر النصف", "Radioactivity and half-life",
     r"الاضمحلال|اضمحلال|decay law|decay chains|source decay|half-life|عمر النصف|وحدات النشاط|⁹⁹mo|neutron activation|beta decay"),
    ("alpha_beta_gamma", "أشعة ألفا وبيتا وغاما ومداها", "Alpha, beta and gamma radiation",
     r"اضمحلال ألفا|طيف بيتا|اضمحلال غاما|alpha-particle|beta decay|gamma.ray(?! detectors)|gamma source|gamma irr|المؤين|ionizing|ranges of|نفاذية"),
    ("attenuation_interaction", "تفاعل الإشعاع مع المادة وتوهينه", "Radiation interaction with matter and attenuation",
     r"توهين|attenuation|تفاعلات الفوتونات|قمة براغ|bragg peak|energy loss|hvl|klein|shielding|تدريع|التدريع|قياس السمك"),
    ("detectors", "كواشف الإشعاع", "Radiation detectors",
     r"كاشف|detector|غايغر|geiger|الزمن الميت|dead time|scintill|الوميض|ionization chamber|proportional|plateau|counting statistics|hpge|nai|pulse|frisch"),
    ("dosimetry", "الجرعة الإشعاعية والوقاية", "Radiation dose and protection",
     r"الجرعة|dose|weighting|الوقاية|الزمن والمسافة|بقاء الخلايا|lq model|الحتمية والاحتمالية|mird|sal\b"),
    ("nuclear_reactions", "التفاعلات النووية والانشطار والاندماج", "Nuclear reactions, fission and fusion",
     r"قيمة q|q-value|المقطع العرضي|cross section|التفاعل المتسلسل|chain reaction|انشطار|fission|اندماج|\bfusion|reactor|fissile|slowing down|xenon|rod worth|inhour|point kinetics|غاموف|four-factor|critical size|neutron|نيوترون"),
    ("medical_imaging", "التصوير الطبي بالإشعاع", "Medical imaging with radiation",
     r"ct reconstruction|hounsfield|\bspect\b|\bpet\b|التصوير بالطب النووي|projection geometry|image contrast|dental"),
    # ---- mathematical & computational
    ("ode_numerical", "الحل العددي للمعادلات التفاضلية", "Numerical solution of differential equations",
     r"أويلر ورونغ|runge–kutta|euler, euler|order of accuracy of ode|numerical integrators|حقل الميول|الحل العام والحل الخاص"),
    ("pde", "المعادلات التفاضلية الجزئية (الحرارة والموجة ولابلاس)", "Partial differential equations",
     r"معادلة الحرارة|heat equation|التوصيل الحراري|معادلة لابلاس|laplace.s equation|بواسون|by relaxation|بالاسترخاء|laplace and poisson|separation of variables"),
    ("special_functions", "الدوال الخاصة (لجندر وبسل وهيرميت)", "Special functions (Legendre, Bessel, Hermite)",
     r"لجندر|legendre|بسل|bessel|هيرميت|hermite|لاغير|laguerre|دالة غاما|لغاما|بيتا وعلاقتها|دالة الخطأ|ستيرلنغ|sturm"),
    ("complex_analysis", "الدوال المركبة ونظرية البواقي", "Complex functions and residues",
     r"البواقي|residue|analytic functions|الدوال التحليلية|conformal|contour|الأعداد المركبة"),
    ("integral_transforms", "التحويلات التكاملية (لابلاس وفورييه)", "Integral transforms (Laplace, Fourier)",
     r"تحويل لابلاس|laplace transform|بتحويل لابلاس|fourier transform|تحويل فورييه"),
    ("monte_carlo", "طرائق مونت كارلو والمشي العشوائي", "Monte Carlo methods and random walks",
     r"مونت|monte carlo|عشوائي|random|متروبوليس"),
    ("curve_fitting", "المطابقة والاستيفاء", "Curve fitting and interpolation",
     r"مطابقة|fitting|polyfit|المربعات الصغرى|least-squares|الاستيفاء|interp1|interpolat|الاستكمال"),
    ("numerical_calculus", "التفاضل والتكامل العدديان وإيجاد الجذور", "Numerical calculus and root finding",
     r"الفروق المحدودة|numerical differentiation|numerical integration|شبه المنحرف|سمبسون|تربيع غاوس|التنصيف|نيوتن–رافسون|roots of f|fzero|التصغير|minimization|خطأ البتر|integral وfminbnd"),
    ("linear_algebra", "الجبر الخطي والقيم الذاتية", "Linear algebra and eigenvalues",
     r"القيم والمتجهات الذاتية|القيم الذاتية|eigen|حذف غاوس|حل المعادلات الخطية|linear algebra|المصفوفات|matri(x|ces)|الصياغة المصفوفية|tensor"),
]

GROUPS = [  # first concept id of each group, in the order of C
    ("interference", "البصريات والليزر", "Optics and lasers"),
    ("shm", "الاهتزازات والموجات", "Oscillations and waves"),
    ("vectors", "الميكانيكا", "Mechanics"),
    ("temperature_heat", "الحرارة والفيزياء الإحصائية", "Heat and statistical physics"),
    ("coulomb_field", "الكهربية والمغناطيسية", "Electricity and magnetism"),
    ("photon", "الفيزياء الحديثة والكم والأطياف", "Modern, quantum and atomic physics"),
    ("crystal_structure", "الحالة الصلبة والأغشية الرقيقة", "Solid state and thin films"),
    ("nuclear_binding", "الفيزياء النووية والإشعاع", "Nuclear and radiation physics"),
    ("ode_numerical", "الفيزياء الرياضية والحاسوبية", "Mathematical and computational physics"),
]


def groups():
    ids = [c[0] for c in C]
    starts = [ids.index(g[0]) for g in GROUPS] + [len(ids)]
    return [[ar, en, ids[starts[i]:starts[i + 1]]] for i, (_, ar, en) in enumerate(GROUPS)]

def main(check=False):
    titles = json.load(open(os.path.join(PUB, "offline", "titles.json"), encoding="utf-8"))
    tabs = titles["tabs"]
    T = titles["titles"]
    # sim page -> chapter page that shows it
    host = {}
    for f in sorted(os.listdir(PUB)):
        d = os.path.join(PUB, f)
        if not os.path.isdir(d) or f in ("assets", "deck-img", "vote", "offline"):
            continue
        for g in sorted(os.listdir(d)):
            if g.endswith(".html"):
                s = open(os.path.join(d, g), encoding="utf-8", errors="ignore").read()
                for u in set(re.findall(r'(?:data-src|src)="([^"#?]*assets/[a-z0-9]+/sim/[^"#?]+)', s)):
                    t = "/" + os.path.normpath(os.path.join(f, u)).replace(os.sep, "/").replace(".html", "")
                    pg = "/" + f + "/" + g[:-5]
                    host.setdefault(t, pg)
    comp = [(cid, ar, en, re.compile(rx, re.I)) for cid, ar, en, rx in C]
    tagged = collections.defaultdict(list)   # concept -> [(sim, tab, course)]
    per_tab = {}
    seen_label = set()
    for sim in sorted(tabs):
        course = sim.split("/")[2]
        for tid, label in tabs[sim]:
            text = re.sub(r"^\s*\d+\s*[.·]\s*", "", label).strip()
            text_full = label.strip()
            key = (course, sim.split("/")[-1].split("_")[0], text)   # «is» repeats each lab in 3 versions: keep one
            if key in seen_label:
                continue
            seen_label.add(key)
            cs = [cid for cid, ar, en, rx in comp if rx.search(text) or rx.search(text_full)]
            per_tab[(sim, tid)] = cs
            for cid in cs:
                tagged[cid].append((sim, tid, course))
    names = {cid: [ar, en] for cid, ar, en, _ in C}
    members = [[cid, names[cid][0], names[cid][1], [[s2, t2] for s2, t2, c2 in tagged[cid]]] for cid, *_ in C if tagged[cid]]
    sims = sorted({s2 for m in members for s2, t2 in m[3]})
    data = {
        "concepts": members,
        "host": {s2: host.get(s2, "") for s2 in sims},                                   # sim page -> chapter page
        "lab": {s2 + "|" + t2: re.sub(r"^\s*\d+\s*[.·]\s*", "", dict(tabs[s2])[t2]).strip() for m in members for s2, t2 in m[3]},
        "chapter": {s2: T.get(s2, "").split(" · ")[0] for s2 in sims},
        "course": {c: T.get("/" + c + "/", c) for c in titles["courses"]},
        "groups": groups(),
    }
    out = json.dumps(data, ensure_ascii=False, separators=(",", ":"), sort_keys=True)
    p = os.path.join(PUB, "offline", "concepts.json")
    old = open(p, encoding="utf-8").read() if os.path.exists(p) else None
    if old != out and not check:
        open(p, "w", encoding="utf-8").write(out)
    n_tabs = sum(1 for v in per_tab.values() if v)
    if not check:
        print(f"concepts: {len(per_tab)} lab tabs, {n_tabs} linked to {len(members)} concepts")
    return tagged, per_tab, old != out


if __name__ == "__main__":
    tagged, per_tab, _ = main()
    import sys
    if "--report" in sys.argv:
        for cid, ar, en, _ in C:
            courses = sorted({c for _, _, c in tagged[cid]})
            print(f"\n## {ar}  ({len(tagged[cid])} tabs, {len(courses)} courses: {' '.join(courses)})")
        un = [k for k, v in per_tab.items() if not v]
        print("\nUNTAGGED", len(un))
