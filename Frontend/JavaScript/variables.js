// Shared frontend declarations: centralize page references, preview data, and reusable UI state; behavior-local values stay scoped inside their functions.
// Shared declarations used by admin page behavior.
var navLinks = document.querySelectorAll(
  ".navLink[data-view], .quietAction[data-view], .alertRow[data-view], .circleArrow[data-view]",
);
var sideNav = document.getElementById("sideNav");
var menuButton = document.getElementById("menuButton");
var navScrim = document.getElementById("navScrim");
var toastMessage = document.getElementById("toastMessage");
var notificationButton = document.getElementById("notificationButton");
var accountMenu = document.getElementById("accountMenu");
var accountDisplayName = document.getElementById("accountDisplayName");
var accountType = document.getElementById("accountType");
var signOutLink = document.getElementById("signOutLink");
var toastTimer;
var pageDate = document.getElementById("pageDate");
// Shared declarations used by login page behavior.
var mobileOption = document.getElementById("mobileOption");
var icOption = document.getElementById("icOption");
var identityLabel = document.getElementById("identityLabel");
var identityInput = document.getElementById("identityInput");
var loginCountryCode = document.getElementById("loginCountryCode");
var loginCountryCodeWrap = document.getElementById("loginCountryCodeWrap");
var loginCountryCodeButton = document.getElementById("loginCountryCodeButton");
var loginCountryCodeLabel = document.getElementById("loginCountryCodeLabel");
var loginCountryCodeMenu = document.getElementById("loginCountryCodeMenu");
var loginCountryCodeOptions = document.querySelectorAll("[data-country-code]");
var identityHint = document.getElementById("identityHint");
var passwordInput = document.getElementById("passwordInput");
var togglePassword = document.getElementById("togglePassword");
var loginForm = document.getElementById("loginForm");
var formFeedback = document.getElementById("formFeedback");
var forgotPassword = document.getElementById("forgotPassword");
// Shared native selects enhanced with the Saarathi dropdown treatment.
var customDropdownSelects = document.querySelectorAll("select:not([multiple])");
var nativeSelectValueDescriptor = Object.getOwnPropertyDescriptor(
  HTMLSelectElement.prototype,
  "value",
);
// Shared declarations used by registration page behavior.
var registrationForm = document.getElementById("registrationForm");
var registrationResult = document.getElementById("registrationResult");
var registrationReview = document.getElementById("registrationReview");
var registrationHeader = document.querySelector(".registrationHeader");
var registrationFeedback = document.getElementById("registrationFeedback");
var institutionCountry = document.getElementById("institutionCountry");
var adminMobilePrefixIcon = document.getElementById("adminMobilePrefixIcon");
var adminMobilePrefixText = document.getElementById("adminMobilePrefixText");
var adminMobile = document.getElementById("adminMobile");
var institutionRegion = document.getElementById("institutionRegion");
var regionLabel = document.getElementById("regionLabel");
var adminPassword = document.getElementById("adminPassword");
var confirmPassword = document.getElementById("confirmPassword");
var registrationPayload = null;
var registrationRegionsByCountry = {
  India: [
    "Andhra Pradesh",
    "Arunachal Pradesh",
    "Assam",
    "Bihar",
    "Chhattisgarh",
    "Goa",
    "Gujarat",
    "Haryana",
    "Himachal Pradesh",
    "Jharkhand",
    "Karnataka",
    "Kerala",
    "Madhya Pradesh",
    "Maharashtra",
    "Manipur",
    "Meghalaya",
    "Mizoram",
    "Nagaland",
    "Odisha",
    "Punjab",
    "Rajasthan",
    "Sikkim",
    "Tamil Nadu",
    "Telangana",
    "Tripura",
    "Uttar Pradesh",
    "Uttarakhand",
    "West Bengal",
    "Andaman and Nicobar Islands",
    "Chandigarh",
    "Dadra and Nagar Haveli and Daman and Diu",
    "Delhi",
    "Jammu and Kashmir",
    "Ladakh",
    "Lakshadweep",
    "Puducherry",
  ],
  "Sri Lanka": [
    "Central Province",
    "Eastern Province",
    "North Central Province",
    "Northern Province",
    "North Western Province",
    "Sabaragamuwa Province",
    "Southern Province",
    "Uva Province",
    "Western Province",
  ],
};
// Shared declarations used by students page behavior.
var studentSearch = document.getElementById("studentSearch");
var studentRows = document.getElementById("studentRows");
var studentSummaryMetrics = document.getElementById("studentSummaryMetrics");
var studentDialog = document.getElementById("studentDialog");
var studentForm = document.getElementById("studentForm");
var studentFormFeedback = document.getElementById("studentFormFeedback");
var studentInviteDialog = document.getElementById("studentInviteDialog");
var studentInviteQr = document.getElementById("studentInviteQr");
var studentInviteLink = document.getElementById("studentInviteLink");
var deleteConfirmDialog = document.getElementById("deleteConfirmDialog");
var studentPhotoInput = document.getElementById("studentPhotoInput");
var studentPhotoPreview = document.getElementById("studentPhotoPreview");
var studentPhotoPlaceholder = document.getElementById(
  "studentPhotoPlaceholder",
);
var statusFilters = document.querySelectorAll("[data-status-filter]");
var studentModules = ["Car", "Bike", "Auto", "Landmaster", "Lorry", "Bus"];
var studentDeleteHoldDuration =
  Number.parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue(
      "--durationStudentDeleteHold",
    ),
  ) || 1000;
var studentInstitutionCountry =
  document.body.dataset.institutionCountry === "India" ? "India" : "Sri Lanka";
var countryCallingCodeByCountry = { India: "+91", "Sri Lanka": "+94" };
var regionOptionsByCountry = {
  India: [
    "Andhra Pradesh",
    "Arunachal Pradesh",
    "Assam",
    "Bihar",
    "Chhattisgarh",
    "Goa",
    "Gujarat",
    "Haryana",
    "Himachal Pradesh",
    "Jharkhand",
    "Karnataka",
    "Kerala",
    "Madhya Pradesh",
    "Maharashtra",
    "Manipur",
    "Meghalaya",
    "Mizoram",
    "Nagaland",
    "Odisha",
    "Punjab",
    "Rajasthan",
    "Sikkim",
    "Tamil Nadu",
    "Telangana",
    "Tripura",
    "Uttar Pradesh",
    "Uttarakhand",
    "West Bengal",
    "Andaman and Nicobar Islands",
    "Chandigarh",
    "Dadra and Nagar Haveli and Daman and Diu",
    "Delhi",
    "Jammu and Kashmir",
    "Ladakh",
    "Lakshadweep",
    "Puducherry",
  ],
  "Sri Lanka": [
    "Central Province",
    "Eastern Province",
    "North Central Province",
    "North Western Province",
    "Northern Province",
    "Sabaragamuwa Province",
    "Southern Province",
    "Uva Province",
    "Western Province",
  ],
};
var licenceTypeOptionsByCountry = {
  India: [
    { value: "IN_LEARNER", label: "Learner’s Licence (LL)" },
    { value: "IN_PERMANENT", label: "Permanent Driving Licence (DL)" },
    { value: "IN_COMMERCIAL", label: "Commercial / Transport Licence" },
    { value: "IN_INTERNATIONAL", label: "International Driving Permit (IDP)" },
  ],
  "Sri Lanka": [
    { value: "LK_LEARNER", label: "Learner Licence" },
    { value: "LK_PERMANENT", label: "Permanent Licence" },
    { value: "LK_EXTENDED", label: "Extended Licence" },
    {
      value: "LK_TEMPORARY_TOURIST",
      label: "Temporary Driving Licence (Tourists)",
    },
  ],
};
var licenceClassOptionsByCountry = {
  India: [
    { value: "IN_MC_50CC", label: "MC 50CC — Motorcycles up to 50 cc" },
    {
      value: "IN_MCWOG_FVG",
      label:
        "MCWOG / FVG — Gearless two-wheelers (scooters and mopeds without gears)",
    },
    { value: "IN_MCWG", label: "MCWG / M/CYCL WG — Geared motorcycles" },
    { value: "IN_MC_EX50CC", label: "MC EX50CC — Motorcycles over 50 cc" },
    {
      value: "IN_LMV_NT",
      label: "LMV / LMV-NT — Light motor vehicles for personal use",
    },
    {
      value: "IN_LMV_TR",
      label: "LMV-TR — Light motor vehicles for commercial or transport use",
    },
    {
      value: "IN_LMV_INVCRG_NT",
      label: "LMV-INVCRG-NT — Invalid carriage for non-transport personal use",
    },
    {
      value: "IN_MGV_MPV",
      label: "MGV / MPV — Medium goods or passenger vehicles",
    },
    {
      value: "IN_HEAVY",
      label:
        "HMV / HGMV / HPMV / HTV — Heavy motor, goods, passenger or transport vehicles",
    },
    {
      value: "IN_TRAILER",
      label: "Trailer — Endorsement for towing heavy trailers",
    },
    {
      value: "IN_LDRXCV",
      label: "LDRXCV — Loaders, excavators and hydraulic heavy equipment",
    },
  ],
  "Sri Lanka": [
    { value: "LK_A1", label: "A1 — Light motorcycles up to 100 cc" },
    { value: "LK_A", label: "A — Motorcycles over 100 cc" },
    { value: "LK_B1", label: "B1 — Motor tricycles and tricycle vans" },
    {
      value: "LK_B",
      label: "B — Dual-purpose vehicles and cars up to 3,500 kg and 9 seats",
    },
    { value: "LK_C1", label: "C1 — Light motor lorries" },
    { value: "LK_C", label: "C — Heavy motor lorries" },
    {
      value: "LK_CE",
      label: "CE — Heavy lorry combinations and articulated vehicles",
    },
    { value: "LK_D1", label: "D1 — Light motor coaches with 9 to 33 seats" },
    { value: "LK_D", label: "D — Motor coaches with up to 33 seats" },
    {
      value: "LK_DE",
      label: "DE — Heavy motor coach combinations and articulated buses",
    },
    { value: "LK_G1", label: "G1 — Hand tractors with a trailer" },
    { value: "LK_G", label: "G — Agricultural land vehicles" },
    {
      value: "LK_J",
      label: "J — Special-purpose construction, loading and unloading vehicles",
    },
  ],
};
var selectedStatus = "all";
var editingStudentNumber = null;
var studentToConfirmDeletion = null;
var pendingStudentDeletion = null;
var deleteHoldTimer = null;
var pendingDeletionTimer = null;
var deletionCountdownTimer = null;
var activeDeleteButton = null;
var selectedStudentPhotoFile = null;
var selectedStudentPhotoUrl = "";
var studentRegionName = document.getElementById("studentRegionName");
var studentState = document.getElementById("studentState");
var studentCountry = document.getElementById("studentCountry");
var studentMobile = document.getElementById("studentMobile");
var studentMobilePrefix = document.getElementById("studentMobilePrefix");
// Sample student records used by the student directory preview.
var studentRecords = [
  {
    studentNumber: 1,
    admissionNumber: "STU-001",
    modules: ["Car"],
    instructors: ["Instructor 01"],
    status: "active",
    salutation: "Mr",
    firstName: "",
    middleName: "",
    lastName: "",
    dateOfBirth: "",
    gender: "",
    address: {
      line1: "",
      line2: "",
      city: "",
      state: "Northern Province",
      country: "Sri Lanka",
      postalCode: "",
    },
    nationalId: "",
    idType: "LK_NIC",
    learnerLicence: "",
    licenceType: "LK_LEARNER",
    licenceClass: "LK_B",
    mobile: "",
    photoFile: null,
    photoUrl: "",
  },
  {
    studentNumber: 2,
    admissionNumber: "STU-002",
    modules: ["Bike"],
    instructors: ["Instructor 02"],
    status: "active",
    salutation: "Ms",
    firstName: "",
    middleName: "",
    lastName: "",
    dateOfBirth: "",
    gender: "",
    address: {
      line1: "",
      line2: "",
      city: "",
      state: "Central Province",
      country: "Sri Lanka",
      postalCode: "",
    },
    nationalId: "",
    idType: "LK_NIC",
    learnerLicence: "",
    licenceType: "LK_LEARNER",
    licenceClass: "LK_A1",
    mobile: "",
  },
  {
    studentNumber: 3,
    admissionNumber: "STU-003",
    modules: ["Auto"],
    instructors: ["Instructor 01", "Instructor 03"],
    status: "failed",
    salutation: "Mr",
    firstName: "",
    middleName: "",
    lastName: "",
    dateOfBirth: "",
    gender: "",
    address: {
      line1: "",
      line2: "",
      city: "",
      state: "Western Province",
      country: "Sri Lanka",
      postalCode: "",
    },
    nationalId: "",
    idType: "LK_NIC",
    learnerLicence: "",
    licenceType: "LK_LEARNER",
    licenceClass: "LK_G1",
    mobile: "",
  },
  {
    studentNumber: 4,
    admissionNumber: "STU-004",
    modules: ["Lorry"],
    instructors: ["Instructor 03"],
    status: "passed",
    salutation: "Ms",
    firstName: "",
    middleName: "",
    lastName: "",
    dateOfBirth: "",
    gender: "",
    address: {
      line1: "",
      line2: "",
      city: "",
      state: "Southern Province",
      country: "Sri Lanka",
      postalCode: "",
    },
    nationalId: "",
    idType: "LK_NIC",
    learnerLicence: "",
    licenceType: "LK_LEARNER",
    licenceClass: "LK_C1",
    mobile: "",
  },
];
var requestedStudentNumber = Number(
  new URLSearchParams(window.location.search).get("student"),
);
// Shared declarations used by workspace page behavior.
// Sample page content used to populate routed Admin sections until backend data is connected.
var workspaceSections = {
  instructors: {
    eyebrow: "PEOPLE AND ALLOCATIONS",
    title: "Instructors",
    copy: "Review your school’s teaching team, student allocations, and availability.",
    listTitle: "Instructor directory",
    listCopy: "Sample instructor records for this institution.",
    metrics: [
      ["Instructors", "12", "Across 3 locations"],
      ["Available today", "9", "3 schedules need review"],
      ["Students allocated", "84", "Across active modules"],
    ],
    columns: [
      "INSTRUCTOR",
      "LOCATION",
      "STUDENTS",
      "AVAILABILITY",
      "NEXT CLASS",
    ],
    rows: [
      ["Instructor 01", "Jaffna", "12 students", "Available", "09:00 · Car"],
      ["Instructor 02", "Colombo", "9 students", "Available", "10:30 · Bike"],
      ["Instructor 03", "Kandy", "11 students", "Set hours", "11:00 · Car"],
      [
        "Instructor 04",
        "Jaffna",
        "8 students",
        "Unavailable",
        "Tomorrow · Auto",
      ],
    ],
  },
  schedule: {
    eyebrow: "LESSON PLANNING",
    title: "Class schedule",
    copy: "See upcoming driving lessons and instructor assignments at a glance.",
    listTitle: "This week’s lessons",
    listCopy: "Scheduled sessions across your institution.",
    metrics: [
      ["Today", "18", "6 completed · 12 remaining"],
      ["This week", "76", "Across 3 locations"],
      ["Trial lessons", "4", "Next trial on Dec 18"],
    ],
    columns: [
      "DATE AND TIME",
      "STUDENT",
      "MODULE",
      "INSTRUCTOR",
      "VEHICLE",
      "STATUS",
    ],
    rows: [
      [
        "Dec 17 · 09:00 AM",
        "Student 01",
        "Car · Lesson 08",
        "Instructor 01",
        "Training car 01",
        "In progress",
      ],
      [
        "Dec 17 · 10:30 AM",
        "Student 02",
        "Bike · Lesson 04",
        "Instructor 02",
        "Training bike 03",
        "Upcoming",
      ],
      [
        "Dec 17 · 11:00 AM",
        "Student 03",
        "Car · Trial",
        "Instructor 03",
        "Training car 02",
        "Upcoming",
      ],
      [
        "Dec 18 · 01:30 PM",
        "Student 04",
        "Auto · Lesson 06",
        "Instructor 01",
        "Training auto 01",
        "Upcoming",
      ],
    ],
  },
  exams: {
    eyebrow: "ASSESSMENTS",
    title: "Exams and trials",
    copy: "Plan exam dates, review learner readiness, and track results.",
    listTitle: "Upcoming assessments",
    listCopy: "Sample exam and trial bookings.",
    metrics: [
      ["Upcoming exams", "7", "Next date Dec 18"],
      ["Ready for assessment", "4", "Learners marked ready"],
      ["Results pending", "1", "Awaiting an update"],
    ],
    columns: [
      "STUDENT",
      "ASSESSMENT",
      "VEHICLE CLASS",
      "TEST CENTRE",
      "DATE",
      "STATUS",
    ],
    rows: [
      [
        "Student 01",
        "Practical driving test",
        "Car · Class B",
        "Jaffna Centre",
        "Dec 18, 2026",
        "Ready",
      ],
      [
        "Student 02",
        "Trial assessment",
        "Motorcycle · Class A",
        "Colombo Centre",
        "Dec 20, 2026",
        "Booked",
      ],
      [
        "Student 03",
        "Practical driving test",
        "Car · Class B",
        "Kandy Centre",
        "Dec 22, 2026",
        "Result pending",
      ],
      [
        "Student 04",
        "Trial assessment",
        "Light lorry · Class C1",
        "Jaffna Centre",
        "Dec 24, 2026",
        "Preparing",
      ],
    ],
  },
  courses: {
    eyebrow: "SCHOOL MANAGEMENT",
    title: "Courses and modules",
    copy: "Manage the training categories and learning plans offered by your school.",
    listTitle: "Driving modules",
    listCopy: "Sample modules and their current enrollment.",
    metrics: [
      ["Active modules", "6", "Across your institution"],
      ["Learners enrolled", "128", "Across all modules"],
      ["Modules to review", "1", "Review the lesson plan"],
    ],
    columns: [
      "MODULE",
      "VEHICLE TYPE",
      "ACTIVE LEARNERS",
      "LESSON PLAN",
      "STATUS",
    ],
    rows: [
      ["Car", "Car", "48", "12 lessons", "Active"],
      ["Bike", "Motorcycle", "32", "10 lessons", "Active"],
      ["Auto", "Three-wheeler", "16", "12 lessons", "Active"],
      ["Landmaster", "Agricultural vehicle", "8", "8 lessons", "Review"],
      ["Lorry", "Heavy vehicle", "14", "14 lessons", "Active"],
      ["Bus", "Passenger vehicle", "10", "14 lessons", "Active"],
    ],
  },
  vehicles: {
    eyebrow: "FLEET MANAGEMENT",
    title: "Vehicles",
    copy: "Keep track of training vehicles, their assignments, and service dates.",
    listTitle: "School vehicle fleet",
    listCopy: "Sample vehicle records for planning and maintenance.",
    metrics: [
      ["School vehicles", "18", "Across 3 locations"],
      ["In use today", "12", "6 available"],
      ["Service due", "2", "Schedule maintenance"],
    ],
    columns: [
      "VEHICLE",
      "REGISTRATION",
      "CATEGORY",
      "ASSIGNED INSTRUCTOR",
      "NEXT SERVICE",
      "STATUS",
    ],
    rows: [
      [
        "Training car 01",
        "WP CAA-1045",
        "Car",
        "Instructor 01",
        "Dec 22, 2026",
        "In use",
      ],
      [
        "Training bike 03",
        "WP BAA-2081",
        "Motorcycle",
        "Instructor 02",
        "Dec 20, 2026",
        "Available",
      ],
      [
        "Training car 02",
        "CP CBB-3710",
        "Car",
        "Instructor 03",
        "Dec 19, 2026",
        "Service due",
      ],
      [
        "Training auto 01",
        "NP QAA-6102",
        "Three-wheeler",
        "Instructor 01",
        "Jan 04, 2027",
        "Available",
      ],
    ],
  },
  messages: {
    eyebrow: "SCHOOL COMMUNICATION",
    title: "Messages",
    copy: "Keep student and instructor conversations together in one school inbox.",
    listTitle: "Recent conversations",
    listCopy: "Sample messages for the school workspace.",
    metrics: [
      ["Unread", "3", "Across student and instructor messages"],
      ["Open conversations", "8", "Needs a reply"],
      ["Sent today", "12", "School communication"],
    ],
    columns: ["CONTACT", "ROLE", "SUBJECT", "LAST UPDATED", "STATUS"],
    rows: [
      [
        "Student 01",
        "Student",
        "Confirming Friday lesson",
        "Today · 09:12 AM",
        "Unread",
      ],
      [
        "Instructor 02",
        "Instructor",
        "Availability for next week",
        "Today · 08:45 AM",
        "Unread",
      ],
      [
        "Student 03",
        "Student",
        "Trial assessment documents",
        "Yesterday · 04:30 PM",
        "Unread",
      ],
      [
        "Instructor 01",
        "Instructor",
        "Vehicle handover",
        "Yesterday · 02:10 PM",
        "Replied",
      ],
    ],
  },
  reports: {
    eyebrow: "SCHOOL INSIGHTS",
    title: "Reports",
    copy: "Review learning progress, attendance, and school activity summaries.",
    listTitle: "Available reports",
    listCopy: "Choose a report type to review or print.",
    metrics: [
      ["Report types", "6", "Student and school activity"],
      ["Ready to print", "4", "Current preview summaries"],
      ["Last updated", "Today", "Dec 17, 2026"],
    ],
    columns: ["REPORT", "INCLUDES", "PERIOD", "RECORDS", "UPDATED"],
    rows: [
      [
        "Student learning history",
        "Lessons, attendance, instructor notes",
        "All time",
        "128 students",
        "Today",
      ],
      [
        "Student directory",
        "Profile and enrollment details",
        "Current",
        "128 students",
        "Today",
      ],
      [
        "Instructor activity",
        "Allocations and lesson totals",
        "This month",
        "12 instructors",
        "Today",
      ],
      [
        "Exam outcomes",
        "Bookings and recorded results",
        "This term",
        "24 assessments",
        "Yesterday",
      ],
      [
        "Attendance summary",
        "Lesson attendance by module",
        "This month",
        "314 lessons",
        "Yesterday",
      ],
    ],
  },
};
// Read the requested workspace route and choose a safe default section.
var requestedView = new URLSearchParams(window.location.search).get("view");
var selectedView = workspaceSections[requestedView]
  ? requestedView
  : "instructors";
var section = workspaceSections[selectedView];
var workspaceTitle = document.getElementById("workspaceTitle");
var workspaceEyebrow = document.getElementById("workspaceEyebrow");
var workspaceCopy = document.getElementById("workspaceCopy");
var workspaceMetrics = document.getElementById("workspaceMetrics");
var workspaceTableHead = document.getElementById("workspaceTableHead");
var workspaceTableBody = document.getElementById("workspaceTableBody");
var workspaceTableCard = document.getElementById("workspaceTableCard");
var workspaceListTitle = document.getElementById("workspaceListTitle");
var workspaceListCopy = document.getElementById("workspaceListCopy");
var workspaceCountElement = document.getElementById("workspaceCount");
var currentYearElement = document.getElementById("currentYear");
var workspaceSearch = document.getElementById("workspaceSearch");
var workspaceEmpty = document.getElementById("workspaceEmpty");
var tableHeaderRow = document.createElement("tr");
// Instructor controls and data remain available to the Admin directory behavior without redeclaring shared state.
var instructorHeaderActions = document.getElementById(
  "instructorHeaderActions",
);
var instructorManagement = document.getElementById("instructorManagement");
var instructorDirectoryRows = document.getElementById(
  "instructorDirectoryRows",
);
var instructorEmpty = document.getElementById("instructorEmpty");
var instructorStatusFilters = document.querySelectorAll(
  "[data-instructor-filter]",
);
var addInstructorButton = document.getElementById("addInstructorButton");
var instructorDialog = document.getElementById("instructorDialog");
var closeInstructorDialogButton = document.getElementById(
  "closeInstructorDialog",
);
var cancelInstructorDialogButton = document.getElementById(
  "cancelInstructorDialog",
);
var instructorForm = document.getElementById("instructorForm");
var instructorDialogTitle = document.getElementById("instructorDialogTitle");
var instructorDialogCopy = document.getElementById("instructorDialogCopy");
var instructorFirstName = document.getElementById("instructorFirstName");
var instructorMiddleName = document.getElementById("instructorMiddleName");
var instructorLastName = document.getElementById("instructorLastName");
var instructorGender = document.getElementById("instructorGender");
var instructorMobile = document.getElementById("instructorMobile");
var instructorMobilePrefix = document.getElementById("instructorMobilePrefix");
var instructorEmail = document.getElementById("instructorEmail");
var instructorAddressLine1 = document.getElementById("instructorAddressLine1");
var instructorAddressLine2 = document.getElementById("instructorAddressLine2");
var instructorCity = document.getElementById("instructorCity");
var instructorRegionName = document.getElementById("instructorRegionName");
var instructorState = document.getElementById("instructorState");
var instructorCountry = document.getElementById("instructorCountry");
var instructorPostalCode = document.getElementById("instructorPostalCode");
var instructorPhotoInput = document.getElementById("instructorPhotoInput");
var instructorPhotoPreview = document.getElementById("instructorPhotoPreview");
var instructorPhotoPlaceholder = document.getElementById(
  "instructorPhotoPlaceholder",
);
var instructorDocumentInput = document.getElementById(
  "instructorDocumentInput",
);
var instructorDocumentList = document.getElementById("instructorDocumentList");
var instructorDocumentError = document.getElementById(
  "instructorDocumentError",
);
var instructorInviteDialog = document.getElementById("instructorInviteDialog");
var instructorInviteDescription = document.getElementById(
  "instructorInviteDescription",
);
var instructorInviteQr = document.getElementById("instructorInviteQr");
var instructorInviteLink = document.getElementById("instructorInviteLink");
var instructorInviteCopyFeedback = document.getElementById(
  "instructorInviteCopyFeedback",
);
var shareInstructorWhatsapp = document.getElementById(
  "shareInstructorWhatsapp",
);
var shareInstructorEmail = document.getElementById("shareInstructorEmail");
var shareInstructorMessage = document.getElementById("shareInstructorMessage");
var closeInstructorInviteButton = document.getElementById(
  "closeInstructorInvite",
);
var copyInstructorInviteButton = document.getElementById(
  "copyInstructorInvite",
);
var finishInstructorInviteButton = document.getElementById(
  "finishInstructorInvite",
);
var instructorSelectedPhotoFile = null;
var instructorSelectedPhotoUrl = "";
var instructorSelectedDocuments = [];
var instructorAllowedDocumentTypes = [
  "application/pdf",
  "image/jpeg",
  "image/png",
];
var instructorStatus = document.getElementById("instructorStatus");
var instructorStartTime = document.getElementById("instructorStartTime");
var instructorEndTime = document.getElementById("instructorEndTime");
var instructorModuleChoices = document.querySelectorAll(
  "[name='instructorModules']",
);
var instructorAvailabilityChoices = document.querySelectorAll(
  "[name='instructorDays']",
);
var instructorModuleError = document.getElementById("instructorModuleError");
var instructorAvailabilityError = document.getElementById(
  "instructorAvailabilityError",
);
var instructorDeleteConfirmDialog = document.getElementById(
  "instructorDeleteConfirmDialog",
);
var instructorDeleteName = document.getElementById("instructorDeleteName");
var instructorDeleteCode = document.getElementById("instructorDeleteCode");
var instructorDeleteContact = document.getElementById(
  "instructorDeleteContact",
);
var instructorDeleteModules = document.getElementById(
  "instructorDeleteModules",
);
var instructorDeleteStudents = document.getElementById(
  "instructorDeleteStudents",
);
var instructorDeleteStatus = document.getElementById("instructorDeleteStatus");
var instructorDeleteTitle = document.getElementById("instructorDeleteTitle");
var instructorDeleteConfirmButton = document.getElementById(
  "instructorDeleteConfirmButton",
);
var instructorDeleteCancelButton = document.getElementById(
  "instructorDeleteCancelButton",
);
var instructorDeleteCloseButton = document.getElementById(
  "instructorDeleteCloseButton",
);
var instructorDeleteUndoToast = document.getElementById(
  "instructorDeleteUndoToast",
);
var instructorDeleteUndoMessage = document.getElementById(
  "instructorDeleteUndoMessage",
);
var instructorDeleteUndoButton = document.getElementById(
  "instructorDeleteUndoButton",
);
var instructorDeleteHoldTimer = null;
var instructorDeleteHoldDuration = studentDeleteHoldDuration;
var instructorPendingDeletionTimer = null;
var instructorDeletionCountdownTimer = null;
var activeInstructorDeleteButton = null;
var instructorToConfirmDeletion = null;
var pendingInstructorDeletion = null;
var selectedInstructorStatus = "all";
var editingInstructorNumber = null;
// Numbered sample profiles provide realistic instructor management content until institution data is connected.
var instructorRecords = [
  {
    instructorNumber: 1,
    firstName: "Instructor",
    middleName: "",
    lastName: "01",
    mobile: "Not provided",
    email: "instructor01@example.test",
    modules: ["Car", "Bike"],
    availabilityDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    availabilityStart: "08:00",
    availabilityEnd: "17:00",
    status: "active",
  },
  {
    instructorNumber: 2,
    firstName: "Instructor",
    middleName: "",
    lastName: "02",
    mobile: "Not provided",
    email: "instructor02@example.test",
    modules: ["Bike", "Auto"],
    availabilityDays: [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ],
    availabilityStart: "09:00",
    availabilityEnd: "18:00",
    status: "active",
  },
  {
    instructorNumber: 3,
    firstName: "Instructor",
    middleName: "",
    lastName: "03",
    mobile: "Not provided",
    email: "instructor03@example.test",
    modules: ["Auto", "Lorry"],
    availabilityDays: [
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ],
    availabilityStart: "08:30",
    availabilityEnd: "16:30",
    status: "active",
  },
  {
    instructorNumber: 4,
    firstName: "Instructor",
    middleName: "",
    lastName: "04",
    mobile: "Not provided",
    email: "instructor04@example.test",
    modules: ["Car", "Bus"],
    availabilityDays: ["Monday", "Wednesday", "Friday"],
    availabilityStart: "10:00",
    availabilityEnd: "18:00",
    status: "inactive",
  },
];
